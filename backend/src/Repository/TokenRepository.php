<?php

declare(strict_types=1);

namespace MiniFinancial\Repository;

use PDO;

/** Login tokens. Only a SHA-256 of each token is stored, never the token itself. */
final class TokenRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function create(int $userId, string $token, string $expiresAt): void
    {
        $this->pdo->prepare('INSERT INTO api_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)')
            ->execute([$userId, hash('sha256', $token), $expiresAt]);
    }

    public function findUserId(string $token, string $now): ?int
    {
        $stmt = $this->pdo->prepare('SELECT user_id FROM api_tokens WHERE token_hash = ? AND expires_at > ?');
        $stmt->execute([hash('sha256', $token), $now]);
        $id = $stmt->fetchColumn();

        return $id === false ? null : (int) $id;
    }

    public function delete(string $token): void
    {
        $this->pdo->prepare('DELETE FROM api_tokens WHERE token_hash = ?')->execute([hash('sha256', $token)]);
    }
}
