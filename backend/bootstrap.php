<?php

declare(strict_types=1);

// Simple PSR-4 autoloader: MiniFinancial\Foo\Bar => src/Foo/Bar.php
spl_autoload_register(static function (string $class): void {
    $prefix = 'MiniFinancial\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $file = __DIR__ . '/src/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
    if (is_file($file)) {
        require $file;
    }
});

const SCHEMA_FILE = __DIR__ . '/../database/schema.sql';

function databasePath(): string
{
    return getenv('DB_PATH') ?: __DIR__ . '/storage/mini_financial.db';
}
