<?php

declare(strict_types=1);

namespace MiniFinancial\Tests\Api;

use MiniFinancial\Tests\ApiTestCase;

/** FR4 + R3: CategoryController CRUD. */
final class CategoryApiTest extends ApiTestCase
{
    public function testListIncludesDefaultsAndOwnCategories(): void
    {
        [, $body] = $this->call('GET', '/api/categories?type=expense', [], $this->ali());
        $names = array_column($body['data'], 'name');

        $this->assertCount(12, $body['data'], '11 default expense categories + Ali\'s own «باشگاه»');
        $this->assertTrue(in_array('باشگاه', $names, true));
        $this->assertFalse(in_array('تدریس خصوصی', $names, true), 'Sara\'s category is hidden');
    }

    public function testCreateRenameDelete(): void
    {
        $token = $this->ali();
        [$status, $body] = $this->call('POST', '/api/categories', ['name' => 'کافه', 'type' => 'expense', 'color' => '#795548'], $token);
        $this->assertSame(201, $status);
        $id = $body['data']['id'];

        [$status, $body] = $this->call('PUT', "/api/categories/{$id}", ['name' => 'کافه و قهوه'], $token);
        $this->assertSame([200, 'کافه و قهوه'], [$status, $body['data']['name']]);

        [$status] = $this->call('DELETE', "/api/categories/{$id}", [], $token);
        $this->assertSame(204, $status);
    }

    public function testRuleR3DuplicateNameIsRejected(): void
    {
        [$status] = $this->call('POST', '/api/categories', ['name' => 'خوراک', 'type' => 'expense'], $this->ali());
        $this->assertSame(409, $status);
    }

    public function testDefaultCategoriesAreReadOnly(): void
    {
        [$status] = $this->call('PUT', '/api/categories/6', ['name' => 'غذا'], $this->ali());
        $this->assertSame(403, $status);
    }

    public function testCategoryInUseCannotBeDeleted(): void
    {
        // category 17 «باشگاه» is used by one of Ali's transactions
        [$status] = $this->call('DELETE', '/api/categories/17', [], $this->ali());
        $this->assertSame(409, $status);
    }
}
