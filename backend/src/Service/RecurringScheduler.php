<?php

declare(strict_types=1);

namespace MiniFinancial\Service;

use MiniFinancial\Database\TransactionRunner;
use MiniFinancial\Domain\RecurringTransaction;
use MiniFinancial\Domain\Transaction;
use MiniFinancial\Repository\RecurringTransactionRepository;
use MiniFinancial\Repository\TransactionRepository;

/** GRASP High Cohesion: only turns due recurring transactions into real ones (FR10, UC12). */
final class RecurringScheduler
{
    public function __construct(
        private readonly RecurringTransactionRepository $recurring,
        private readonly TransactionRepository $transactions,
        private readonly TransactionRunner $db,
    ) {
    }

    /** Runs one occurrence and saves the new transaction and the moved schedule together. */
    public function runOnce(RecurringTransaction $recurring): Transaction
    {
        return $this->db->run(function () use ($recurring): Transaction {
            $transaction = $recurring->run();   // Creator: the recurring item builds the Transaction
            $this->recurring->save($recurring);

            return $this->transactions->save($transaction);
        });
    }

    /**
     * Catches up every due item, including missed periods (e.g. two months of rent).
     *
     * @return list<Transaction>
     */
    public function runDue(int $userId, string $today): array
    {
        $created = [];
        foreach ($this->recurring->dueForUser($userId, $today) as $recurring) {
            while ($recurring->isDue($today)) {
                $created[] = $this->runOnce($recurring);
            }
        }

        return $created;
    }
}
