<?php

declare(strict_types=1);

namespace MiniFinancial\Tests\Api;

use MiniFinancial\Tests\ApiTestCase;

/** FR2 + R1 + R4: AccountController CRUD. */
final class AccountApiTest extends ApiTestCase
{
    public function testListShowsOnlyOwnAccountsWithBalance(): void
    {
        [$status, $body] = $this->call('GET', '/api/accounts', [], $this->ali());

        $this->assertSame(200, $status);
        $this->assertCount(3, $body['data']);
        // cash: 2,000,000 initial − 4,950,000 expenses + 3,500,000 transfers in
        $this->assertSame(550_000, $body['data'][0]['current_balance']);
    }

    public function testCreateUpdateDelete(): void
    {
        $token = $this->ali();
        [$status, $body] = $this->call('POST', '/api/accounts', ['name' => 'کیف پول دیجیتال', 'type' => 'wallet', 'initial_balance' => 300_000], $token);
        $this->assertSame(201, $status);
        $id = $body['data']['id'];
        $this->assertSame(300_000, $body['data']['current_balance']);

        [$status, $body] = $this->call('PUT', "/api/accounts/{$id}", ['name' => 'پی‌پینگ', 'is_active' => false], $token);
        $this->assertSame(200, $status);
        $this->assertSame(['پی‌پینگ', false], [$body['data']['name'], $body['data']['is_active']]);

        [$status] = $this->call('DELETE', "/api/accounts/{$id}", [], $token);
        $this->assertSame(204, $status);
        [$status] = $this->call('GET', "/api/accounts/{$id}", [], $token);
        $this->assertSame(404, $status);
    }

    public function testValidationErrors(): void
    {
        [$status, $body] = $this->call('POST', '/api/accounts', ['name' => 'X', 'type' => 'crypto'], $this->ali());
        $this->assertSame(422, $status);
        $this->assertTrue(isset($body['error']['fields']['type']));

        [$status] = $this->call('POST', '/api/accounts', ['type' => 'cash'], $this->ali());
        $this->assertSame(422, $status);
    }

    public function testDuplicateNameIsConflict(): void
    {
        [$status] = $this->call('POST', '/api/accounts', ['name' => 'کیف پول نقدی', 'type' => 'cash'], $this->ali());
        $this->assertSame(409, $status);
    }

    public function testRuleR1UserCannotSeeOrChangeAnotherUsersAccount(): void
    {
        // account 1 belongs to Ali
        [$status] = $this->call('GET', '/api/accounts/1', [], $this->sara());
        $this->assertSame(404, $status);
        [$status] = $this->call('DELETE', '/api/accounts/1', [], $this->sara());
        $this->assertSame(404, $status);
    }
}
