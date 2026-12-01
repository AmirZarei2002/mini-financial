<?php

declare(strict_types=1);

namespace MiniFinancial\Repository;

use MiniFinancial\Domain\Budget;
use PDO;

final class BudgetRepository
{
    private const SELECT = <<<'SQL'
        SELECT b.*, c.name AS category_name,
            COALESCE((SELECT SUM(t.amount) FROM transactions t
                      WHERE t.user_id = b.user_id AND t.category_id = b.category_id AND t.type = 'expense'
                        AND t.occurred_on BETWEEN b.period_start AND b.period_end), 0) AS spent
        FROM budgets b
        JOIN categories c ON c.id = b.category_id
        SQL;

    public function __construct(private readonly PDO $pdo)
    {
    }

    public function findForUser(int $id, int $userId): ?Budget
    {
        return $this->many(' WHERE b.id = ? AND b.user_id = ?', [$id, $userId])[0] ?? null;
    }

    /** @return list<Budget> */
    public function allForUser(int $userId, ?string $activeOn = null): array
    {
        if ($activeOn === null) {
            return $this->many(' WHERE b.user_id = ? ORDER BY b.period_start DESC, b.id', [$userId]);
        }

        return $this->many(' WHERE b.user_id = ? AND ? BETWEEN b.period_start AND b.period_end ORDER BY b.id', [$userId, $activeOn]);
    }

    /** @return list<Budget> budgets of one category whose period contains the date */
    public function forCategoryOn(int $userId, int $categoryId, string $date): array
    {
        return $this->many(' WHERE b.user_id = ? AND b.category_id = ? AND ? BETWEEN b.period_start AND b.period_end', [$userId, $categoryId, $date]);
    }

    public function save(Budget $b): Budget
    {
        if ($b->id === null) {
            $this->pdo->prepare('INSERT INTO budgets (user_id, category_id, amount, period_start, period_end) VALUES (?, ?, ?, ?, ?)')
                ->execute([$b->userId, $b->categoryId, $b->amount, $b->periodStart, $b->periodEnd]);
            $b->id = (int) $this->pdo->lastInsertId();
        } else {
            $this->pdo->prepare('UPDATE budgets SET amount = ?, period_start = ?, period_end = ? WHERE id = ? AND user_id = ?')
                ->execute([$b->amount, $b->periodStart, $b->periodEnd, $b->id, $b->userId]);
        }

        return $this->findForUser($b->id, $b->userId);
    }

    public function delete(Budget $b): void
    {
        $this->pdo->prepare('DELETE FROM budgets WHERE id = ? AND user_id = ?')->execute([$b->id, $b->userId]);
    }

    /**
     * @param list<mixed> $params
     * @return list<Budget>
     */
    private function many(string $where, array $params): array
    {
        $stmt = $this->pdo->prepare(self::SELECT . $where);
        $stmt->execute($params);

        return array_map(static function (array $row): Budget {
            $b = new Budget((int) $row['id'], (int) $row['user_id'], (int) $row['category_id'], (int) $row['amount'], $row['period_start'], $row['period_end'], $row['created_at']);
            $b->spent = (int) $row['spent'];
            $b->categoryName = $row['category_name'];

            return $b;
        }, $stmt->fetchAll());
    }
}
