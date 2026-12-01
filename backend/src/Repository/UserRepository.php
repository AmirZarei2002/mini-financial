<?php

declare(strict_types=1);

namespace MiniFinancial\Repository;

use MiniFinancial\Domain\User;
use PDO;

/** GRASP Pure Fabrication: keeps SQL out of the User class. */
final class UserRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function find(int $id): ?User
    {
        return $this->one('SELECT * FROM users WHERE id = ?', [$id]);
    }

    public function findByEmail(string $email): ?User
    {
        return $this->one('SELECT * FROM users WHERE email = ?', [strtolower(trim($email))]);
    }

    public function save(User $user): User
    {
        if ($user->id === null) {
            $this->pdo->prepare('INSERT INTO users (full_name, email, password_hash, currency) VALUES (?, ?, ?, ?)')
                ->execute([$user->fullName, $user->email, $user->passwordHash(), $user->currency]);

            return $this->find((int) $this->pdo->lastInsertId());
        }
        $this->pdo->prepare('UPDATE users SET full_name = ?, currency = ? WHERE id = ?')
            ->execute([$user->fullName, $user->currency, $user->id]);

        return $user;
    }

    /** @param list<mixed> $params */
    private function one(string $sql, array $params): ?User
    {
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        $row = $stmt->fetch();

        return $row ? new User((int) $row['id'], $row['full_name'], $row['email'], $row['password_hash'], $row['currency'], $row['created_at']) : null;
    }
}
