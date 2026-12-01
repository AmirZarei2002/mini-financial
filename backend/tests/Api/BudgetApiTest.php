<?php

declare(strict_types=1);

namespace MiniFinancial\Tests\Api;

use MiniFinancial\Tests\ApiTestCase;

/** FR7 + R6: BudgetController CRUD. */
final class BudgetApiTest extends ApiTestCase
{
    public function testListShowsSpendingStatus(): void
    {
        [, $body] = $this->call('GET', '/api/budgets?active_on=2026-11-10', [], $this->ali());
        $food = $body['data'][0];

        $this->assertCount(4, $body['data']);
        $this->assertSame(['خوراک', 480_000, 2_520_000, false], [$food['category_name'], $food['spent'], $food['remaining'], $food['is_over_budget']]);
    }

    public function testCreateUpdateDelete(): void
    {
        $token = $this->ali();
        [$status, $body] = $this->call('POST', '/api/budgets', ['category_id' => 8, 'amount' => 100_000, 'period_start' => '2026-08-23', 'period_end' => '2026-09-22'], $token);
        $this->assertSame(201, $status);
        // transport in that period: 150,000 → over budget
        $this->assertSame([150_000, true], [$body['data']['spent'], $body['data']['is_over_budget']]);
        $this->assertTrue($body['data']['alert'] !== null);
        $id = $body['data']['id'];

        [, $body] = $this->call('PUT', "/api/budgets/{$id}", ['amount' => 200_000], $token);
        $this->assertSame([false, null], [$body['data']['is_over_budget'], $body['data']['alert']]);

        [$status] = $this->call('DELETE', "/api/budgets/{$id}", [], $token);
        $this->assertSame(204, $status);
    }

    public function testBudgetNeedsExpenseCategoryAndValidPeriod(): void
    {
        $token = $this->ali();
        [$status] = $this->call('POST', '/api/budgets', ['category_id' => 1, 'amount' => 1000, 'period_start' => '2026-11-01', 'period_end' => '2026-11-30'], $token);
        $this->assertSame(422, $status, 'income category');

        [$status] = $this->call('POST', '/api/budgets', ['category_id' => 8, 'amount' => 1000, 'period_start' => '2026-11-30', 'period_end' => '2026-11-01'], $token);
        $this->assertSame(422, $status, 'end before start');
    }
}
