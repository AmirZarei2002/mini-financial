<?php

declare(strict_types=1);

namespace MiniFinancial\Tests\Api;

use MiniFinancial\App;
use MiniFinancial\Service\Clock;
use MiniFinancial\Tests\ApiTestCase;

/** FR10 / UC12: RecurringTransactionController. */
final class RecurringApiTest extends ApiTestCase
{
    public function testCreateAndRunOnce(): void
    {
        $token = $this->ali();
        [$status, $body] = $this->call('POST', '/api/recurring', [
            'account_id' => 2, 'category_id' => 12, 'type' => 'expense', 'amount' => 199_000, 'frequency' => 'monthly', 'start_on' => '2026-11-15', 'description' => 'اشتراک فیلیمو',
        ], $token);
        $this->assertSame(201, $status);
        $id = $body['data']['id'];

        [$status, $body] = $this->call('POST', "/api/recurring/{$id}/run", [], $token);
        $this->assertSame(201, $status);
        $this->assertSame(['2026-11-15', 199_000], [$body['data']['transaction']['date'], $body['data']['transaction']['amount']]);
        $this->assertSame('2026-12-15', $body['data']['recurring']['next_run_on']);
    }

    public function testRunDueCatchesUpMissedPeriods(): void
    {
        // jump to 2027-01-05: each of Ali's 3 monthly items is due twice
        $this->app = App::create($this->pdo, new Clock('2027-01-05 08:00:00'));
        $token = $this->ali();

        [$status, $body] = $this->call('POST', '/api/recurring/run-due', [], $token);
        $this->assertSame(200, $status);
        $this->assertCount(6, $body['data']['created']);

        [, $body] = $this->call('POST', '/api/recurring/run-due', [], $token);
        $this->assertCount(0, $body['data']['created'], 'nothing runs twice');
    }

    public function testPausedItemDoesNotRun(): void
    {
        $this->app = App::create($this->pdo, new Clock('2026-11-30 08:00:00'));
        $token = $this->ali();
        $this->call('POST', '/api/recurring/1/pause', [], $token);

        [, $body] = $this->call('POST', '/api/recurring/run-due', [], $token);
        $this->assertCount(1, $body['data']['created'], 'only the rent runs; salary is paused');

        [$status] = $this->call('POST', '/api/recurring/1/run', [], $token);
        $this->assertSame(422, $status);
    }

    public function testValidationAndOwnership(): void
    {
        $token = $this->ali();
        [$status] = $this->call('POST', '/api/recurring', ['account_id' => 2, 'category_id' => 9, 'type' => 'expense', 'amount' => 100, 'frequency' => 'hourly', 'start_on' => '2026-11-15'], $token);
        $this->assertSame(422, $status);
        [$status] = $this->call('DELETE', '/api/recurring/4', [], $token);
        $this->assertSame(404, $status, 'item 4 belongs to Sara');
    }
}
