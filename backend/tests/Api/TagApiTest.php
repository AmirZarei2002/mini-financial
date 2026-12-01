<?php

declare(strict_types=1);

namespace MiniFinancial\Tests\Api;

use MiniFinancial\Tests\ApiTestCase;

/** FR11: TagController CRUD. */
final class TagApiTest extends ApiTestCase
{
    public function testTagCrud(): void
    {
        $token = $this->ali();
        [, $body] = $this->call('GET', '/api/tags', [], $token);
        $this->assertCount(3, $body['data']);

        [$status, $body] = $this->call('POST', '/api/tags', ['name' => 'سفر'], $token);
        $this->assertSame(201, $status);
        $id = $body['data']['id'];

        [$status, $body] = $this->call('PUT', "/api/tags/{$id}", ['name' => 'سفر کاری'], $token);
        $this->assertSame([200, 'سفر کاری'], [$status, $body['data']['name']]);

        [$status] = $this->call('DELETE', "/api/tags/{$id}", [], $token);
        $this->assertSame(204, $status);
    }

    public function testDeletingTagRemovesItFromTransactions(): void
    {
        $token = $this->ali();
        $this->call('DELETE', '/api/tags/1', [], $token);

        [, $body] = $this->call('GET', '/api/transactions/2', [], $token);
        $this->assertSame([], $body['data']['tag_ids']);
    }
}
