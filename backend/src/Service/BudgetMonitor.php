<?php

declare(strict_types=1);

namespace MiniFinancial\Service;

use MiniFinancial\Domain\Transaction;
use MiniFinancial\Repository\BudgetRepository;

/** GRASP High Cohesion: one job, budget alerts (FR7, R6). Each Budget decides for itself whether it is over. */
final class BudgetMonitor
{
    public function __construct(private readonly BudgetRepository $budgets)
    {
    }

    /** @return list<string> alert messages caused by this expense */
    public function alertsFor(Transaction $transaction): array
    {
        if (!$transaction->isExpense()) {
            return [];
        }
        $alerts = [];
        foreach ($this->budgets->forCategoryOn($transaction->userId, $transaction->categoryId, $transaction->date) as $budget) {
            if ($budget->isOverBudget()) {
                $alerts[] = $budget->alertMessage();
            }
        }

        return $alerts;
    }
}
