<?php

declare(strict_types=1);

namespace MiniFinancial\Repository;

use MiniFinancial\Domain\Category;
use PDO;

final class CategoryRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /** A default category or one of the user's own. */
    public function findVisible(int $id, int $userId): ?Category
    {
        $stmt = $this->pdo->prepare('SELECT * FROM categories WHERE id = ? AND (user_id IS NULL OR user_id = ?)');
        $stmt->execute([$id, $userId]);
        $row = $stmt->fetch();

        return $row ? $this->hydrate($row) : null;
    }

    /** @return list<Category> */
    public function allVisibleTo(int $userId, ?string $type = null): array
    {
        $sql = 'SELECT * FROM categories WHERE (user_id IS NULL OR user_id = ?)';
        $params = [$userId];
        if ($type !== null) {
            $sql .= ' AND type = ?';
            $params[] = $type;
        }
        $stmt = $this->pdo->prepare($sql . ' ORDER BY type, user_id IS NOT NULL, id');
        $stmt->execute($params);

        return array_map($this->hydrate(...), $stmt->fetchAll());
    }

    /** R3: a category name may appear only once among the categories a user sees. */
    public function nameTaken(int $userId, string $name, ?int $exceptId = null): bool
    {
        $stmt = $this->pdo->prepare('SELECT 1 FROM categories WHERE (user_id IS NULL OR user_id = ?) AND name = ? AND id IS NOT ?');
        $stmt->execute([$userId, trim($name), $exceptId]);

        return (bool) $stmt->fetchColumn();
    }

    /** True when transactions, budgets or recurring transactions still point at this category. */
    public function isInUse(int $id): bool
    {
        $stmt = $this->pdo->prepare(
            'SELECT EXISTS (SELECT 1 FROM transactions WHERE category_id = :id)
                 OR EXISTS (SELECT 1 FROM budgets WHERE category_id = :id)
                 OR EXISTS (SELECT 1 FROM recurring_transactions WHERE category_id = :id)'
        );
        $stmt->execute(['id' => $id]);

        return (bool) $stmt->fetchColumn();
    }

    public function save(Category $category): Category
    {
        if ($category->id === null) {
            $this->pdo->prepare('INSERT INTO categories (user_id, name, type, color) VALUES (?, ?, ?, ?)')
                ->execute([$category->userId, $category->name, $category->type, $category->color]);
            $category->id = (int) $this->pdo->lastInsertId();

            return $category;
        }
        $this->pdo->prepare('UPDATE categories SET name = ?, color = ? WHERE id = ? AND user_id = ?')
            ->execute([$category->name, $category->color, $category->id, $category->userId]);

        return $category;
    }

    public function delete(Category $category): void
    {
        $this->pdo->prepare('DELETE FROM categories WHERE id = ? AND user_id = ?')->execute([$category->id, $category->userId]);
    }

    /** @param array<string, mixed> $row */
    private function hydrate(array $row): Category
    {
        return new Category((int) $row['id'], $row['user_id'] === null ? null : (int) $row['user_id'], $row['name'], $row['type'], $row['color'], $row['created_at']);
    }
}
