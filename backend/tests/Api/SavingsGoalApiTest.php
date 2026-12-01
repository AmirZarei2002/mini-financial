<?php

declare(strict_types=1);

namespace MiniFinancial\Tests\Api;

use MiniFinancial\Tests\ApiTestCase;

/** FR8: SavingsGoalController. */
final class SavingsGoalApiTest extends ApiTestCase
{
    public function testGoalLifecycle(): void
    {
        $token = $this->sara();
        [$status, $body] = $this->call('POST', '/api/goals', ['name' => 'گوشی جدید', 'target_amount' => 20_000_000, 'deadline' => '2027-02-01'], $token);
        $this->assertSame(201, $status);
        $id = $body['data']['id'];

        [, $body] = $this->call('POST', "/api/goals/{$id}/deposit", ['amount' => 5_000_000], $token);
        $this->assertSame([25.0, 15_000_000, false], [$body['data']['progress_percent'], $body['data']['remaining_amount'], $body['data']['is_achieved']]);

        [, $body] = $this->call('PUT', "/api/goals/{$id}", ['target_amount' => 5_000_000], $token);
        $this->assertSame([100.0, true], [$body['data']['progress_percent'], $body['data']['is_achieved']]);

        [$status] = $this->call('DELETE', "/api/goals/{$id}", [], $token);
        $this->assertSame(204, $status);
    }

    public function testDepositMustBePositive(): void
    {
        [$status] = $this->call('POST', '/api/goals/1/deposit', ['amount' => 0], $this->ali());
        $this->assertSame(422, $status);
    }
}
