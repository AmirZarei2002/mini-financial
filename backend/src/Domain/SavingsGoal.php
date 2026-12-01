<?php

declare(strict_types=1);

namespace MiniFinancial\Domain;

final class SavingsGoal
{
    public function __construct(
        public ?int $id,
        public int $userId,
        public string $name,
        public int $targetAmount,
        public int $savedAmount = 0,
        public ?string $deadline = null,
        public bool $isAchieved = false,
        public ?string $createdAt = null,
    ) {
        $this->name = Guard::notBlank('name', $name, 100);
        Guard::positiveAmount('target_amount', $targetAmount);
        if ($savedAmount < 0) {
            throw new DomainError('مبلغ پس‌انداز نمی‌تواند منفی باشد', 'saved_amount');
        }
        if ($deadline !== null) {
            Guard::date('deadline', $deadline);
        }
        $this->refreshAchieved();
    }

    // ---- GRASP Information Expert: the goal holds target and saved amount, so it tracks progress. ----

    public function addSaving(int $amount): void
    {
        $this->savedAmount += Guard::positiveAmount('amount', $amount);
        $this->refreshAchieved();
    }

    public function getProgress(): float
    {
        return min(100.0, round($this->savedAmount / $this->targetAmount * 100, 1));
    }

    public function getRemainingAmount(): int
    {
        return max(0, $this->targetAmount - $this->savedAmount);
    }

    public function update(?string $name, ?int $targetAmount, ?string $deadline, bool $clearDeadline = false): void
    {
        if ($name !== null) {
            $this->name = Guard::notBlank('name', $name, 100);
        }
        if ($targetAmount !== null) {
            $this->targetAmount = Guard::positiveAmount('target_amount', $targetAmount);
        }
        if ($clearDeadline) {
            $this->deadline = null;
        } elseif ($deadline !== null) {
            $this->deadline = Guard::date('deadline', $deadline);
        }
        $this->refreshAchieved();
    }

    private function refreshAchieved(): void
    {
        $this->isAchieved = $this->savedAmount >= $this->targetAmount;
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'target_amount' => $this->targetAmount,
            'saved_amount' => $this->savedAmount,
            'remaining_amount' => $this->getRemainingAmount(),
            'progress_percent' => $this->getProgress(),
            'deadline' => $this->deadline,
            'is_achieved' => $this->isAchieved,
        ];
    }
}
