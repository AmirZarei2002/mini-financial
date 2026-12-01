<?php

declare(strict_types=1);

namespace MiniFinancial\Domain;

final class Budget
{
    /** Expenses of this category inside the period, loaded with the budget. */
    public int $spent = 0;
    public ?string $categoryName = null;

    public function __construct(
        public ?int $id,
        public int $userId,
        public int $categoryId,
        public int $amount,
        public string $periodStart,
        public string $periodEnd,
        public ?string $createdAt = null,
    ) {
        $this->setLimits($amount, $periodStart, $periodEnd);
    }

    public function setLimits(int $amount, string $periodStart, string $periodEnd): void
    {
        Guard::positiveAmount('amount', $amount);
        Guard::date('period_start', $periodStart);
        Guard::date('period_end', $periodEnd);
        if ($periodEnd < $periodStart) {
            throw new DomainError('پایان دوره باید بعد از شروع آن باشد', 'period_end');
        }
        $this->amount = $amount;
        $this->periodStart = $periodStart;
        $this->periodEnd = $periodEnd;
    }

    // ---- GRASP Information Expert: the budget owns its limit and spending, so it answers these. ----

    public function getSpent(): int
    {
        return $this->spent;
    }

    public function getRemaining(): int
    {
        return $this->amount - $this->spent;
    }

    /** R6: over budget when spending in the period passes the limit. */
    public function isOverBudget(): bool
    {
        return $this->spent > $this->amount;
    }

    public function usagePercent(): float
    {
        return round($this->spent / $this->amount * 100, 1);
    }

    public function covers(string $date): bool
    {
        return $date >= $this->periodStart && $date <= $this->periodEnd;
    }

    public function alertMessage(): ?string
    {
        if (!$this->isOverBudget()) {
            return null;
        }

        return sprintf(
            'هزینه دسته «%s» از سقف بودجه %s تومان عبور کرد (%s تومان بیشتر).',
            $this->categoryName ?? $this->categoryId,
            number_format($this->amount),
            number_format(-$this->getRemaining()),
        );
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->categoryId,
            'category_name' => $this->categoryName,
            'amount' => $this->amount,
            'period_start' => $this->periodStart,
            'period_end' => $this->periodEnd,
            'spent' => $this->getSpent(),
            'remaining' => $this->getRemaining(),
            'usage_percent' => $this->usagePercent(),
            'is_over_budget' => $this->isOverBudget(),
            'alert' => $this->alertMessage(),
        ];
    }
}
