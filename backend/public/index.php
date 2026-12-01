<?php

declare(strict_types=1);

use MiniFinancial\App;
use MiniFinancial\Database\Database;
use MiniFinancial\Http\HttpException;
use MiniFinancial\Http\Request;
use MiniFinancial\Http\Response;

require __DIR__ . '/../bootstrap.php';

$pdo = Database::connect(databasePath());
Database::migrate($pdo, SCHEMA_FILE);

try {
    $request = Request::fromGlobals();
} catch (HttpException $e) {
    Response::error($e->status, $e->getMessage())->send();
    return;
}

App::create($pdo)->dispatch($request)->send();
