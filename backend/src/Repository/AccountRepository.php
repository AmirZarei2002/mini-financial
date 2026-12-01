<?php

declare(strict_types=1);

namespace MiniFinancial\Repository;

use MiniFinancial\Domain\Account;
use PDO;

final class AccountRepository
{
    private const SELECT = <<<'SQL'
        SELECT a.*,
            COALESCE((SELECT SUM(amount) FROM transactions t WHERE t.account_id = a.id AND t.type = 'income'), 0)  AS total_income,
            COALESCE((SELECT SUM(amount) FROM transactions t WHERE t.account_id = a.id AND t.type = 'expense'), 0) AS total_expense,
            COALESCE((SELECT SUM(amount) FROM transfers f WHERE f.to_account_id = a.id), 0)   AS transfers_in,
            COALESCE((SELECT SUM(amount) FROM transfers f WHERE f.from_account_id = a.id), 0) AS transfers_out
        FROM accounts a
        SQL;

    public function __construct(private readonly PDO $pdo)
    {
    }

    /** R1: every lookup is scoped to the owner. */
    public function findForUser(int $id, int $userId): ?Account
    {
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE a.id = ? AND a.user_id = ?');
        $stmt->execute([$id, $userId]);
        $row = $stmt->fetch();

        return $row ? $this->hydrate($row) : null;
    }

    /** @return list<Account> */
    public function allForUser(int $userId): array
    {
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE a.user_id = ? ORDER BY a.id');
        $stmt->execute([$userId]);

        return array_map($this->hydrate(...), $stmt->fetchAll());
    }

    public function save(Account $account): Account
    {
        if ($account->id === null) {
            $this->pdo->prepare('INSERT INTO accounts (user_id, name, type, initial_balance, is_active) VALUES (?, ?, ?, ?, ?)')
                ->execute([$account->userId, $account->name, $account->type, $account->initialBalance, (int) $account->isActive]);

            return $this->findForUser((int) $this->pdo->lastInsertId(), $account->userId);
        }
        $this->pdo->prepare('UPDATE accounts SET name = ?, type = ?, initial_balance = ?, is_active = ? WHERE id = ? AND user_id = ?')
            ->execute([$account->name, $account->type, $account->initialBalance, (int) $account->isActive, $account->id, $account->userId]);

        return $this->findForUser($account->id, $account->userId);
    }

    public function delete(Account $account): void
    {
        $this->pdo->prepare('DELETE FROM accounts WHERE id = ? AND user_id = ?')->execute([$account->id, $account->userId]);
    }

    /** @param array<string, mixed> $row */
    private function hydrate(array $row): Account
    {
        $account = new Account((int) $row['id'], (int) $row['user_id'], $row['name'], $row['type'], (int) $row['initial_balance'], (bool) $row['is_active'], $row['created_at']);
        $account->totalIncome = (int) $row['total_income'];
        $account->totalExpense = (int) $row['total_expense'];
        $account->transfersIn = (int) $row['transfers_in'];
        $account->transfersOut = (int) $row['transfers_out'];

        return $account;
    }
}
