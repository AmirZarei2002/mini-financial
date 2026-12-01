<?php

declare(strict_types=1);

namespace MiniFinancial\Repository;

use MiniFinancial\Domain\Transfer;
use PDO;

final class TransferRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function findForUser(int $id, int $userId): ?Transfer
    {
        $stmt = $this->pdo->prepare('SELECT * FROM transfers WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);
        $row = $stmt->fetch();

        return $row ? $this->hydrate($row) : null;
    }

    /** @return list<Transfer> */
    public function allForUser(int $userId): array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM transfers WHERE user_id = ? ORDER BY occurred_on DESC, id DESC');
        $stmt->execute([$userId]);

        return array_map($this->hydrate(...), $stmt->fetchAll());
    }

    public function save(Transfer $t): Transfer
    {
        $this->pdo->prepare(
            'INSERT INTO transfers (user_id, from_account_id, to_account_id, amount, occurred_on, description) VALUES (?, ?, ?, ?, ?, ?)'
        )->execute([$t->userId, $t->fromAccountId, $t->toAccountId, $t->amount, $t->date, $t->description]);

        return $this->findForUser((int) $this->pdo->lastInsertId(), $t->userId);
    }

    public function delete(Transfer $t): void
    {
        $this->pdo->prepare('DELETE FROM transfers WHERE id = ? AND user_id = ?')->execute([$t->id, $t->userId]);
    }

    /** @param array<string, mixed> $row */
    private function hydrate(array $row): Transfer
    {
        return new Transfer((int) $row['id'], (int) $row['user_id'], (int) $row['from_account_id'], (int) $row['to_account_id'], (int) $row['amount'], $row['occurred_on'], $row['description'], $row['created_at']);
    }
}
