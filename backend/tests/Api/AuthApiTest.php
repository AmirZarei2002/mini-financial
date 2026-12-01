<?php

declare(strict_types=1);

namespace MiniFinancial\Tests\Api;

use MiniFinancial\Tests\ApiTestCase;

/** FR1 + NFR1: AuthController. */
final class AuthApiTest extends ApiTestCase
{
    public function testRegisterReturnsTokenAndUser(): void
    {
        [$status, $body] = $this->call('POST', '/api/auth/register', ['full_name' => 'مریم کریمی', 'email' => 'maryam@example.com', 'password' => 'secret-pass']);

        $this->assertSame(201, $status);
        $this->assertSame('maryam@example.com', $body['data']['user']['email']);
        $this->assertFalse(isset($body['data']['user']['password_hash']), 'hash must never be returned');
        [$status] = $this->call('GET', '/api/me', [], $body['data']['token']);
        $this->assertSame(200, $status);
    }

    public function testRegisterRejectsDuplicateEmailAndShortPassword(): void
    {
        [$status, $body] = $this->call('POST', '/api/auth/register', ['full_name' => 'X', 'email' => 'ali@example.com', 'password' => 'secret-pass']);
        $this->assertSame(422, $status);
        $this->assertTrue(isset($body['error']['fields']['email']));

        [$status, $body] = $this->call('POST', '/api/auth/register', ['full_name' => 'X', 'email' => 'new@example.com', 'password' => '123']);
        $this->assertSame(422, $status);
        $this->assertTrue(isset($body['error']['fields']['password']));
    }

    public function testLoginWithSampleUserAndWrongPassword(): void
    {
        [$status, $body] = $this->call('POST', '/api/auth/login', ['email' => 'ali@example.com', 'password' => 'password123']);
        $this->assertSame(200, $status);
        $this->assertSame('علی رضایی', $body['data']['user']['full_name']);

        [$status] = $this->call('POST', '/api/auth/login', ['email' => 'ali@example.com', 'password' => 'wrong-pass']);
        $this->assertSame(422, $status);
    }

    public function testProtectedRoutesNeedToken(): void
    {
        [$status] = $this->call('GET', '/api/accounts');
        $this->assertSame(401, $status);
        [$status] = $this->call('GET', '/api/accounts', [], 'not-a-real-token');
        $this->assertSame(401, $status);
    }

    public function testLogoutInvalidatesToken(): void
    {
        $token = $this->ali();
        [$status] = $this->call('POST', '/api/auth/logout', [], $token);
        $this->assertSame(204, $status);
        [$status] = $this->call('GET', '/api/me', [], $token);
        $this->assertSame(401, $status);
    }

    public function testUpdateProfile(): void
    {
        [$status, $body] = $this->call('PUT', '/api/me', ['full_name' => 'علی رضایی‌نژاد'], $this->ali());
        $this->assertSame(200, $status);
        $this->assertSame('علی رضایی‌نژاد', $body['data']['full_name']);
    }
}
