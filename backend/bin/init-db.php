<?php

declare(strict_types=1);

// Usage: php bin/init-db.php [--fresh]
use MiniFinancial\Database\Database;

require __DIR__ . '/../bootstrap.php';

$path = databasePath();
if (in_array('--fresh', $argv, true) && is_file($path)) {
    unlink($path);
}

$pdo = Database::connect($path);
echo Database::migrate($pdo, SCHEMA_FILE)
    ? "Database created: {$path}\n"
    : "Database already exists: {$path} (use --fresh to rebuild)\n";
