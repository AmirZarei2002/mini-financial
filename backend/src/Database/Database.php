<?php

declare(strict_types=1);

namespace MiniFinancial\Database;

use PDO;

final class Database
{
    public static function connect(string $path): PDO
    {
        $pdo = new PDO('sqlite:' . $path);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $pdo->exec('PRAGMA foreign_keys = ON');

        return $pdo;
    }

    /** Runs schema.sql once, when the database is still empty. */
    public static function migrate(PDO $pdo, string $schemaFile): bool
    {
        $exists = $pdo->query("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'users'")->fetchColumn();
        if ($exists) {
            return false;
        }
        $pdo->exec((string) file_get_contents($schemaFile));

        return true;
    }
}
