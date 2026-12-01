<?php

declare(strict_types=1);

namespace MiniFinancial\Database;

use PDO;
use Throwable;

/** Runs several repository writes as one atomic database transaction. */
final class TransactionRunner
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /**
     * @template T
     * @param callable(): T $work
     * @return T
     */
    public function run(callable $work): mixed
    {
        $this->pdo->beginTransaction();
        try {
            $result = $work();
            $this->pdo->commit();

            return $result;
        } catch (Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    }
}
