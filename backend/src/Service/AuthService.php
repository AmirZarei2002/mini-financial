<?php

declare(strict_types=1);

namespace MiniFinancial\Service;

use MiniFinancial\Domain\DomainError;
use MiniFinancial\Domain\User;
use MiniFinancial\Repository\TokenRepository;
use MiniFinancial\Repository\UserRepository;

/** GRASP High Cohesion: only sign-up, sign-in, sign-out and token checks (FR1, NFR1). */
final class AuthService
{
    private const TOKEN_LIFETIME = '+30 days';

    public function __construct(
        private readonly UserRepository $users,
        private readonly TokenRepository $tokens,
        private readonly Clock $clock,
    ) {
    }

    public function register(string $fullName, string $email, string $password): User
    {
        if ($this->users->findByEmail($email) !== null) {
            throw new DomainError('این ایمیل قبلا ثبت شده است', 'email');
        }

        return $this->users->save(User::register($fullName, $email, $password));
    }

    /** @return array{token: string, user: User} */
    public function login(string $email, string $password): array
    {
        $user = $this->users->findByEmail($email);
        if ($user === null || !$user->verifyPassword($password)) {
            throw new DomainError('ایمیل یا رمز عبور اشتباه است', 'email');
        }

        return ['token' => $this->issueToken($user), 'user' => $user];
    }

    public function issueToken(User $user): string
    {
        $token = bin2hex(random_bytes(32));
        $expires = $this->clock->now()->modify(self::TOKEN_LIFETIME)->format('Y-m-d H:i:s');
        $this->tokens->create((int) $user->id, $token, $expires);

        return $token;
    }

    public function logout(string $token): void
    {
        $this->tokens->delete($token);
    }

    public function resolveUserId(?string $token): ?int
    {
        return $token === null ? null : $this->tokens->findUserId($token, $this->clock->now()->format('Y-m-d H:i:s'));
    }
}
