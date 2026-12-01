<?php

declare(strict_types=1);

namespace MiniFinancial\Repository;

use MiniFinancial\Domain\Transaction;
use PDO;

final class TransactionRepository
{
    private const SELECT = <<<'SQL'
        SELECT t.*, a.name AS account_name, c.name AS category_name,
               (SELECT GROUP_CONCAT(tag_id) FROM transaction_tags tt WHERE tt.transaction_id = t.id) AS tag_ids
        FROM transactions t
        JOIN accounts a ON a.id = t.account_id
        LEFT JOIN categories c ON c.id = t.category_id
        SQL;

    public function __construct(private readonly PDO $pdo)
    {
    }

    public function findForUser(int $id, int $userId): ?Transaction
    {
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE t.id = ? AND t.user_id = ?');
        $stmt->execute([$id, $userId]);
        $row = $stmt->fetch();

        return $row ? $this->hydrate($row) : null;
    }

    /** @return list<Transaction> */
    public function search(int $userId, TransactionFilter $filter): array
    {
        $where = ['t.user_id = :user'];
        $params = ['user' => $userId];
        $conditions = [
            'type' => ['t.type = :type', $filter->type],
            'account' => ['t.account_id = :account', $filter->accountId],
            'category' => ['t.category_id = :category', $filter->categoryId],
            'tag' => ['EXISTS (SELECT 1 FROM transaction_tags x WHERE x.transaction_id = t.id AND x.tag_id = :tag)', $filter->tagId],
            'from' => ['t.occurred_on >= :from', $filter->from],
            'to' => ['t.occurred_on <= :to', $filter->to],
            'min' => ['t.amount >= :min', $filter->minAmount],
            'max' => ['t.amount <= :max', $filter->maxAmount],
            'q' => ['t.description LIKE :q', $filter->search === null ? null : '%' . $filter->search . '%'],
        ];
        foreach ($conditions as $name => [$sql, $value]) {
            if ($value !== null) {
                $where[] = $sql;
                $params[$name] = $value;
            }
        }
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE ' . implode(' AND ', $where) . ' ORDER BY t.occurred_on DESC, t.id DESC');
        $stmt->execute($params);

        return array_map($this->hydrate(...), $stmt->fetchAll());
    }

    /** @return list<Transaction> */
    public function forPeriod(int $userId, string $from, string $to): array
    {
        return $this->search($userId, new TransactionFilter(from: $from, to: $to));
    }

    public function save(Transaction $t): Transaction
    {
        if ($t->id === null) {
            $this->pdo->prepare(
                'INSERT INTO transactions (user_id, account_id, category_id, type, amount, occurred_on, description) VALUES (?, ?, ?, ?, ?, ?, ?)'
            )->execute([$t->userId, $t->accountId, $t->categoryId, $t->type, $t->amount, $t->date, $t->description]);
            $t->id = (int) $this->pdo->lastInsertId();
        } else {
            $this->pdo->prepare(
                'UPDATE transactions SET account_id = ?, category_id = ?, type = ?, amount = ?, occurred_on = ?, description = ? WHERE id = ? AND user_id = ?'
            )->execute([$t->accountId, $t->categoryId, $t->type, $t->amount, $t->date, $t->description, $t->id, $t->userId]);
        }
        $this->syncTags($t);

        return $this->findForUser($t->id, $t->userId);
    }

    public function delete(Transaction $t): void
    {
        $this->pdo->prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?')->execute([$t->id, $t->userId]);
    }

    private function syncTags(Transaction $t): void
    {
        $this->pdo->prepare('DELETE FROM transaction_tags WHERE transaction_id = ?')->execute([$t->id]);
        $insert = $this->pdo->prepare('INSERT INTO transaction_tags (transaction_id, tag_id) VALUES (?, ?)');
        foreach ($t->tagIds as $tagId) {
            $insert->execute([$t->id, $tagId]);
        }
    }

    /** @param array<string, mixed> $row */
    private function hydrate(array $row): Transaction
    {
        $t = new Transaction(
            (int) $row['id'],
            (int) $row['user_id'],
            (int) $row['account_id'],
            (int) $row['category_id'],
            $row['type'],
            (int) $row['amount'],
            $row['occurred_on'],
            $row['description'],
            $row['created_at'],
        );
        $t->accountName = $row['account_name'];
        $t->categoryName = $row['category_name'];
        $t->tagIds = $row['tag_ids'] === null ? [] : array_map('intval', explode(',', $row['tag_ids']));
        sort($t->tagIds);

        return $t;
    }
}
