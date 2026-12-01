<?php

declare(strict_types=1);

namespace MiniFinancial\Tests;

use MiniFinancial\App;
use MiniFinancial\Database\Database;
use MiniFinancial\Http\Request;
use MiniFinancial\Http\Router;
use MiniFinancial\Repository\TokenRepository;
use MiniFinancial\Service\Clock;
use PDO;

/**
 * Each test gets a fresh in-memory SQLite database built from database/schema.sql
 * (with its sample data: Ali = user 1, Sara = user 2) and calls the real router.
 */
abstract class ApiTestCase extends TestCase
{
    public const TODAY = '2026-11-10 12:00:00';

    protected PDO $pdo;
    protected Router $app;

    public function setUp(): void
    {
        $this->pdo = Database::connect(':memory:');
        Database::migrate($this->pdo, SCHEMA_FILE);
        $this->app = App::create($this->pdo, new Clock(self::TODAY));
    }

    /** @return array{0: int, 1: mixed} [status, decoded JSON body] */
    protected function call(string $method, string $uri, array $body = [], ?string $token = null): array
    {
        $path = (string) parse_url($uri, PHP_URL_PATH);
        parse_str((string) parse_url($uri, PHP_URL_QUERY), $query);
        $headers = $token === null ? [] : ['authorization' => "Bearer {$token}"];
        $response = $this->app->dispatch(new Request($method, $path, $query, $body, $headers));

        return [$response->status, json_decode((string) json_encode($response->body, JSON_PRESERVE_ZERO_FRACTION), true)];
    }

    /** Signs a sample user in quickly (skips bcrypt; the real login flow is covered in AuthApiTest). */
    protected function tokenFor(int $userId): string
    {
        $token = bin2hex(random_bytes(16));
        (new TokenRepository($this->pdo))->create($userId, $token, '2099-01-01 00:00:00');

        return $token;
    }

    protected function ali(): string
    {
        return $this->tokenFor(1);
    }

    protected function sara(): string
    {
        return $this->tokenFor(2);
    }

    protected function balanceOf(int $accountId, string $token): int
    {
        [, $body] = $this->call('GET', "/api/accounts/{$accountId}", [], $token);

        return $body['data']['current_balance'];
    }
}
