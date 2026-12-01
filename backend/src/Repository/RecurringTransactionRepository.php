<?php

declare(strict_types=1);

namespace MiniFinancial\Repository;

use MiniFinancial\Domain\RecurringTransaction;
use PDO;

final class RecurringTransactionRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function findForUser(int $id, int $userId): ?RecurringTransaction
    {
        return $this->many('WHERE id = ? AND user_id = ?', [$id, $userId])[0] ?? null;
    }

    /** @return list<RecurringTransaction> */
    public function allForUser(int $userId): array
    {
        return $this->many('WHERE user_id = ? ORDER BY next_run_on, id', [$userId]);
    }

    /** @return list<RecurringTransaction> */
    public function dueForUser(int $userId, string $today): array
    {
        return $this->many('WHERE user_id = ? AND is_active = 1 AND next_run_on <= ? ORDER BY next_run_on, id', [$userId, $today]);
    }

    public function save(RecurringTransaction $r): RecurringTransaction
    {
        $values = [$r->accountId, $r->categoryId, $r->type, $r->amount, $r->frequency, $r->startOn, $r->endOn, $r->nextRunOn, $r->description, (int) $r->isActive];
        if ($r->id === null) {
            $this->pdo->prepare(
                'INSERT INTO recurring_transactions (account_id, category_id, type, amount, frequency, start_on, end_on, next_run_on, description, is_active, user_id)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            )->execute([...$values, $r->userId]);
            $r->id = (int) $this->pdo->lastInsertId();
        } else {
            $this->pdo->prepare(
                'UPDATE recurring_transactions SET account_id = ?, category_id = ?, type = ?, amount = ?, frequency = ?, start_on = ?, end_on = ?,
                 next_run_on = ?, description = ?, is_active = ? WHERE id = ? AND user_id = ?'
            )->execute([...$values, $r->id, $r->userId]);
        }

        return $r;
    }

    public function delete(RecurringTransaction $r): void
    {
        $this->pdo->prepare('DELETE FROM recurring_transactions WHERE id = ? AND user_id = ?')->execute([$r->id, $r->userId]);
    }

    /**
     * @param list<mixed> $params
     * @return list<RecurringTransaction>
     */
    private function many(string $where, array $params): array
    {
        $stmt = $this->pdo->prepare("SELECT * FROM recurring_transactions {$where}");
        $stmt->execute($params);

        return array_map(static fn (array $r) => new RecurringTransaction(
            (int) $r['id'],
            (int) $r['user_id'],
            (int) $r['account_id'],
            (int) $r['category_id'],
            $r['type'],
            (int) $r['amount'],
            $r['frequency'],
            $r['start_on'],
            $r['end_on'],
            $r['next_run_on'],
            $r['description'],
            (bool) $r['is_active'],
            $r['created_at'],
        ), $stmt->fetchAll());
    }
}
