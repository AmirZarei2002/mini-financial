<?php

declare(strict_types=1);

namespace MiniFinancial\Repository;

use MiniFinancial\Domain\Tag;
use PDO;

final class TagRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function findForUser(int $id, int $userId): ?Tag
    {
        $stmt = $this->pdo->prepare('SELECT * FROM tags WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);
        $row = $stmt->fetch();

        return $row ? new Tag((int) $row['id'], (int) $row['user_id'], $row['name']) : null;
    }

    /** @return list<Tag> */
    public function allForUser(int $userId): array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM tags WHERE user_id = ? ORDER BY name');
        $stmt->execute([$userId]);

        return array_map(static fn (array $r) => new Tag((int) $r['id'], (int) $r['user_id'], $r['name']), $stmt->fetchAll());
    }

    /**
     * @param list<int> $ids
     * @return list<int> the ids that do not belong to the user
     */
    public function missingIds(array $ids, int $userId): array
    {
        $owned = array_map(static fn (Tag $t) => $t->id, $this->allForUser($userId));

        return array_values(array_diff($ids, $owned));
    }

    public function save(Tag $tag): Tag
    {
        if ($tag->id === null) {
            $this->pdo->prepare('INSERT INTO tags (user_id, name) VALUES (?, ?)')->execute([$tag->userId, $tag->name]);
            $tag->id = (int) $this->pdo->lastInsertId();
        } else {
            $this->pdo->prepare('UPDATE tags SET name = ? WHERE id = ? AND user_id = ?')->execute([$tag->name, $tag->id, $tag->userId]);
        }

        return $tag;
    }

    public function delete(Tag $tag): void
    {
        $this->pdo->prepare('DELETE FROM tags WHERE id = ? AND user_id = ?')->execute([$tag->id, $tag->userId]);
    }
}
