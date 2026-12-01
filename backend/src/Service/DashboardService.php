<?php

declare(strict_types=1);

namespace MiniFinancial\Service;

use MiniFinancial\Domain\Account;
use MiniFinancial\Domain\Budget;
use MiniFinancial\Domain\RecurringTransaction;
use MiniFinancial\Domain\Report;
use MiniFinancial\Domain\SavingsGoal;
use MiniFinancial\Repository\AccountRepository;
use MiniFinancial\Repository\BudgetRepository;
use MiniFinancial\Repository\RecurringTransactionRepository;
use MiniFinancial\Repository\SavingsGoalRepository;
use MiniFinancial\Repository\TransactionRepository;

/** GRASP High Cohesion: gathers the dashboard (FR9). It asks each expert, and does no math itself. */
final class DashboardService
{
    public function __construct(
        private readonly AccountRepository $accounts,
        private readonly TransactionRepository $transactions,
        private readonly BudgetRepository $budgets,
        private readonly SavingsGoalRepository $goals,
        private readonly RecurringTransactionRepository $recurring,
    ) {
    }

    public function monthlyReport(int $userId, string $month): Report
    {
        $from = $month . '-01';
        $to = date('Y-m-t', (int) strtotime($from));

        return new Report($userId, $from, $to, $this->transactions->forPeriod($userId, $from, $to));
    }

    /** @return array<string, mixed> */
    public function build(int $userId, string $today): array
    {
        $accounts = $this->accounts->allForUser($userId);
        $budgets = $this->budgets->allForUser($userId, activeOn: $today);
        $upcomingLimit = date('Y-m-d', (int) strtotime($today . ' +7 days'));
        $upcoming = array_filter(
            $this->recurring->allForUser($userId),
            static fn (RecurringTransaction $r) => $r->isActive && $r->nextRunOn <= $upcomingLimit,
        );

        return [
            'month' => substr($today, 0, 7),
            'total_balance' => array_sum(array_map(static fn (Account $a) => $a->getCurrentBalance(), $accounts)),
            'accounts' => array_map(static fn (Account $a) => $a->toArray(), $accounts),
            'this_month' => $this->monthlyReport($userId, substr($today, 0, 7))->generate(),
            'budgets' => array_map(static fn (Budget $b) => $b->toArray(), $budgets),
            'budget_alerts' => array_values(array_filter(array_map(static fn (Budget $b) => $b->alertMessage(), $budgets))),
            'savings_goals' => array_map(static fn (SavingsGoal $g) => $g->toArray(), $this->goals->allForUser($userId)),
            'upcoming_recurring' => array_values(array_map(static fn (RecurringTransaction $r) => $r->toArray(), $upcoming)),
        ];
    }
}
