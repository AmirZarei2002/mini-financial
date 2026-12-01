<?php

declare(strict_types=1);

namespace MiniFinancial\Tests\Api;

use MiniFinancial\Tests\ApiTestCase;

/** FR6 + R4 + R5: TransferController. */
final class TransferApiTest extends ApiTestCase
{
    public function testTransferMovesMoneyBetweenAccounts(): void
    {
        $token = $this->ali();
        $bank = $this->balanceOf(2, $token);
        $cash = $this->balanceOf(1, $token);

        [$status, $body] = $this->call('POST', '/api/transfers', ['from_account_id' => 2, 'to_account_id' => 1, 'amount' => 1_000_000, 'date' => '2026-11-10'], $token);

        $this->assertSame(201, $status);
        $this->assertSame([$bank - 1_000_000, $cash + 1_000_000], [$this->balanceOf(2, $token), $this->balanceOf(1, $token)]);

        [$status] = $this->call('DELETE', "/api/transfers/{$body['data']['id']}", [], $token);
        $this->assertSame(204, $status);
        $this->assertSame($bank, $this->balanceOf(2, $token), 'deleting restores the balance');
    }

    public function testRuleR5SameAccountIsRejected(): void
    {
        [$status, $body] = $this->call('POST', '/api/transfers', ['from_account_id' => 2, 'to_account_id' => 2, 'amount' => 1000, 'date' => '2026-11-10'], $this->ali());
        $this->assertSame(422, $status);
        $this->assertTrue(isset($body['error']['fields']['to_account_id']));
    }

    public function testCannotTransferToAnotherUsersAccount(): void
    {
        [$status] = $this->call('POST', '/api/transfers', ['from_account_id' => 2, 'to_account_id' => 4, 'amount' => 1000, 'date' => '2026-11-10'], $this->ali());
        $this->assertSame(422, $status);
    }
}
