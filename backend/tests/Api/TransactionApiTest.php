<?php

declare(strict_types=1);

namespace MiniFinancial\Tests\Api;

use MiniFinancial\Tests\ApiTestCase;

/** FR3, FR5, FR7, FR11 + R2, R3: TransactionController. */
final class TransactionApiTest extends ApiTestCase
{
    public function testAddExpenseLowersAccountBalance(): void
    {
        $token = $this->ali();
        $before = $this->balanceOf(1, $token);

        [$status, $body] = $this->call('POST', '/api/transactions', [
            'account_id' => 1, 'category_id' => 8, 'type' => 'expense', 'amount' => 120_000, 'date' => '2026-11-09', 'description' => 'تاکسی', 'tag_ids' => [1],
        ], $token);

        $this->assertSame(201, $status);
        $this->assertSame(['حمل و نقل', [1]], [$body['data']['category_name'], $body['data']['tag_ids']]);
        $this->assertSame($before - 120_000, $this->balanceOf(1, $token));
    }

    public function testRuleR2AndR3AreEnforced(): void
    {
        $token = $this->ali();
        $base = ['account_id' => 1, 'category_id' => 8, 'type' => 'expense', 'amount' => 1000, 'date' => '2026-11-09'];

        [$status] = $this->call('POST', '/api/transactions', ['amount' => -5] + $base, $token);
        $this->assertSame(422, $status, 'negative amount');
        [$status] = $this->call('POST', '/api/transactions', ['category_id' => 1] + $base, $token);
        $this->assertSame(422, $status, 'income category on an expense');
        [$status] = $this->call('POST', '/api/transactions', array_diff_key($base, ['category_id' => 0]), $token);
        $this->assertSame(422, $status, 'category is required');
        [$status] = $this->call('POST', '/api/transactions', ['date' => '2026-13-40'] + $base, $token);
        $this->assertSame(422, $status, 'bad date');
    }

    public function testCannotUseAnotherUsersAccountOrTags(): void
    {
        $token = $this->sara();
        [$status, $body] = $this->call('POST', '/api/transactions', ['account_id' => 1, 'category_id' => 8, 'type' => 'expense', 'amount' => 1000, 'date' => '2026-11-09'], $token);
        $this->assertSame(422, $status);
        $this->assertTrue(isset($body['error']['fields']['account_id']));

        [$status] = $this->call('POST', '/api/transactions', ['account_id' => 4, 'category_id' => 8, 'type' => 'expense', 'amount' => 1000, 'date' => '2026-11-09', 'tag_ids' => [1]], $token);
        $this->assertSame(422, $status, 'tag 1 belongs to Ali');
    }

    public function testFilterByCategoryDateAndAmount(): void
    {
        $token = $this->ali();
        [, $body] = $this->call('GET', '/api/transactions?category_id=9', [], $token);
        $this->assertCount(3, $body['data'], 'three rent payments');

        [, $body] = $this->call('GET', '/api/transactions?from=2026-10-01&to=2026-10-31&type=expense', [], $token);
        $this->assertCount(7, $body['data']);

        [, $body] = $this->call('GET', '/api/transactions?min_amount=20000000', [], $token);
        $this->assertCount(3, $body['data'], 'three salaries');

        [, $body] = $this->call('GET', '/api/transactions?tag_id=1', [], $token);
        $this->assertCount(4, $body['data']);

        [, $body] = $this->call('GET', '/api/transactions?q=' . urlencode('اجاره'), [], $token);
        $this->assertCount(3, $body['data']);
    }

    public function testUpdateAndDelete(): void
    {
        $token = $this->ali();
        [$status, $body] = $this->call('PUT', '/api/transactions/3', ['amount' => 700_000, 'description' => 'خرید هفتگی + میوه'], $token);
        $this->assertSame(200, $status);
        $this->assertSame([700_000, 'خرید هفتگی + میوه', 'expense'], [$body['data']['amount'], $body['data']['description'], $body['data']['type']]);

        [$status] = $this->call('DELETE', '/api/transactions/3', [], $token);
        $this->assertSame(204, $status);
        [$status] = $this->call('GET', '/api/transactions/3', [], $token);
        $this->assertSame(404, $status);
    }

    public function testOtherUserCannotReadTransaction(): void
    {
        [$status] = $this->call('GET', '/api/transactions/1', [], $this->sara());
        $this->assertSame(404, $status);
    }

    public function testRuleR6ExpenseOverBudgetReturnsAlert(): void
    {
        // Ali's restaurant budget: 1,500,000, already spent 950,000 in the period
        [$status, $body] = $this->call('POST', '/api/transactions', [
            'account_id' => 1, 'category_id' => 7, 'type' => 'expense', 'amount' => 600_000, 'date' => '2026-11-10',
        ], $this->ali());

        $this->assertSame(201, $status);
        $this->assertCount(1, $body['data']['budget_alerts']);
        $this->assertTrue(str_contains($body['data']['budget_alerts'][0], 'رستوران'));
    }
}
