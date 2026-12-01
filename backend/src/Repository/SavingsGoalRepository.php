<?php

declare(strict_types=1);

namespace MiniFinancial\Repository;

use MiniFinancial\Domain\SavingsGoal;
use PDO;

final class SavingsGoalRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function findForUser(int $id, int $userId): ?SavingsGoal
    {
        return $this->many('WHERE id = ? AND user_id = ?', [$id, $userId])[0] ?? null;
    }

    /** @return list<SavingsGoal> */
    public function allForUser(int $userId): array
    {
        return $this->many('WHERE user_id = ? ORDER BY is_achieved, deadline IS NULL, deadline, id', [$userId]);
    }

    public function save(SavingsGoal $g): SavingsGoal
    {
        $values = [$g->name, $g->targetAmount, $g->savedAmount, $g->deadline, (int) $g->isAchieved];
        if ($g->id === null) {
            $this->pdo->prepare('INSERT INTO savings_goals (name, target_amount, saved_amount, deadline, is_achieved, user_id) VALUES (?, ?, ?, ?, ?, ?)')
                ->execute([...$values, $g->userId]);
            $g->id = (int) $this->pdo->lastInsertId();
        } else {
            $this->pdo->prepare('UPDATE savings_goals SET name = ?, target_amount = ?, saved_amount = ?, deadline = ?, is_achieved = ? WHERE id = ? AND user_id = ?')
                ->execute([...$values, $g->id, $g->userId]);
        }

        return $g;
    }

    public function delete(SavingsGoal $g): void
    {
        $this->pdo->prepare('DELETE FROM savings_goals WHERE id = ? AND user_id = ?')->execute([$g->id, $g->userId]);
    }

    /**
     * @param list<mixed> $params
     * @return list<SavingsGoal>
     */
    private function many(string $where, array $params): array
    {
        $stmt = $this->pdo->prepare("SELECT * FROM savings_goals {$where}");
        $stmt->execute($params);

        return array_map(static fn (array $r) => new SavingsGoal(
            (int) $r['id'],
            (int) $r['user_id'],
            $r['name'],
            (int) $r['target_amount'],
            (int) $r['saved_amount'],
            $r['deadline'],
            (bool) $r['is_achieved'],
            $r['created_at'],
        ), $stmt->fetchAll());
    }
}
