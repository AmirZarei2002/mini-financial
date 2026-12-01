<?php

declare(strict_types=1);

namespace MiniFinancial\Domain;

use DateTimeImmutable;

final class RecurringTransaction
{
    public const FREQUENCIES = ['daily', 'weekly', 'monthly', 'yearly'];

    public function __construct(
        public ?int $id,
        public int $userId,
        public int $accountId,
        public int $categoryId,
        public string $type,
        public int $amount,
        public string $frequency,
        public string $startOn,
        public ?string $endOn,
        public string $nextRunOn,
        public ?string $description = null,
        public bool $isActive = true,
        public ?string $createdAt = null,
    ) {
        $this->validate();
    }

    public function validate(): void
    {
        Guard::oneOf('type', $this->type, Transaction::TYPES);
        Guard::positiveAmount('amount', $this->amount);
        Guard::oneOf('frequency', $this->frequency, self::FREQUENCIES);
        Guard::date('start_on', $this->startOn);
        Guard::date('next_run_on', $this->nextRunOn);
        if ($this->endOn !== null) {
            Guard::date('end_on', $this->endOn);
            if ($this->endOn < $this->startOn) {
                throw new DomainError('تاریخ پایان باید بعد از تاریخ شروع باشد', 'end_on');
            }
        }
    }

    /** Information Expert: it knows its schedule, so it knows when it is due. */
    public function isDue(string $today): bool
    {
        return $this->isActive
            && $this->nextRunOn <= $today
            && ($this->endOn === null || $this->nextRunOn <= $this->endOn);
    }

    /**
     * GRASP Creator: RecurringTransaction "creates" Transaction in the class diagram and
     * has every value the new transaction needs, so it builds it, then moves its schedule forward.
     */
    public function run(): Transaction
    {
        if (!$this->isActive) {
            throw new DomainError('این تراکنش تکراری متوقف شده است', 'is_active');
        }
        $transaction = new Transaction(
            null,
            $this->userId,
            $this->accountId,
            $this->categoryId,
            $this->type,
            $this->amount,
            $this->nextRunOn,
            $this->description,
        );
        $this->advance();

        return $transaction;
    }

    public function pause(): void
    {
        $this->isActive = false;
    }

    public function resume(): void
    {
        $this->isActive = true;
    }

    private function advance(): void
    {
        $current = new DateTimeImmutable($this->nextRunOn);
        $next = match ($this->frequency) {
            'daily' => $current->modify('+1 day'),
            'weekly' => $current->modify('+1 week'),
            'monthly' => $this->addMonths($current, 1),
            'yearly' => $this->addMonths($current, 12),
        };
        $this->nextRunOn = $next->format('Y-m-d');
        if ($this->endOn !== null && $this->nextRunOn > $this->endOn) {
            $this->isActive = false;
        }
    }

    /**
     * Moves forward by whole months and keeps the day of start_on where the month allows it:
     * a schedule starting Jan 31 runs Feb 28, Mar 31, Apr 30, ...
     */
    private function addMonths(DateTimeImmutable $date, int $months): DateTimeImmutable
    {
        $target = (new DateTimeImmutable($date->format('Y-m-01')))->modify("+{$months} month");
        $day = min((int) substr($this->startOn, 8, 2), (int) $target->format('t'));

        return $target->setDate((int) $target->format('Y'), (int) $target->format('m'), $day);
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'account_id' => $this->accountId,
            'category_id' => $this->categoryId,
            'type' => $this->type,
            'amount' => $this->amount,
            'frequency' => $this->frequency,
            'start_on' => $this->startOn,
            'end_on' => $this->endOn,
            'next_run_on' => $this->nextRunOn,
            'description' => $this->description,
            'is_active' => $this->isActive,
        ];
    }
}
