<?php

declare(strict_types=1);

namespace MiniFinancial\Domain;

/**
 * GRASP Information Expert: the report holds the transactions of a period,
 * so it computes the totals and the per-category breakdown itself.
 */
final class Report
{
    /** @param list<Transaction> $transactions */
    public function __construct(
        public readonly int $userId,
        public readonly string $startDate,
        public readonly string $endDate,
        private readonly array $transactions,
    ) {
        Guard::date('from', $startDate);
        Guard::date('to', $endDate);
        if ($endDate < $startDate) {
            throw new DomainError('پایان بازه باید بعد از شروع آن باشد', 'to');
        }
    }

    public function getTotalIncome(): int
    {
        return $this->sum('income');
    }

    public function getTotalExpense(): int
    {
        return $this->sum('expense');
    }

    public function getBalance(): int
    {
        return $this->getTotalIncome() - $this->getTotalExpense();
    }

    /** @return list<array{category_id: int, category_name: ?string, total: int, percent: float}> */
    public function getByCategory(string $type = 'expense'): array
    {
        $groups = [];
        foreach ($this->transactions as $t) {
            if ($t->type !== $type) {
                continue;
            }
            $groups[$t->categoryId] ??= ['category_id' => $t->categoryId, 'category_name' => $t->categoryName, 'total' => 0];
            $groups[$t->categoryId]['total'] += $t->amount;
        }
        $grandTotal = $this->sum($type);
        $rows = array_map(
            static fn (array $g) => $g + ['percent' => $grandTotal > 0 ? round($g['total'] / $grandTotal * 100, 1) : 0.0],
            array_values($groups),
        );
        usort($rows, static fn (array $a, array $b) => $b['total'] <=> $a['total']);

        return $rows;
    }

    /** @return array<string, mixed> */
    public function generate(): array
    {
        return [
            'from' => $this->startDate,
            'to' => $this->endDate,
            'total_income' => $this->getTotalIncome(),
            'total_expense' => $this->getTotalExpense(),
            'balance' => $this->getBalance(),
            'transaction_count' => count($this->transactions),
            'expense_by_category' => $this->getByCategory('expense'),
            'income_by_category' => $this->getByCategory('income'),
        ];
    }

    private function sum(string $type): int
    {
        $total = 0;
        foreach ($this->transactions as $t) {
            if ($t->type === $type) {
                $total += $t->amount;
            }
        }

        return $total;
    }
}
