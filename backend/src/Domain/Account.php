<?php

declare(strict_types=1);

namespace MiniFinancial\Domain;

final class Account
{
    public const TYPES = ['cash', 'bank', 'card', 'wallet'];

    // Totals loaded with the account, so it can work out its own balance.
    public int $totalIncome = 0;
    public int $totalExpense = 0;
    public int $transfersIn = 0;
    public int $transfersOut = 0;

    public function __construct(
        public ?int $id,
        public int $userId,
        public string $name,
        public string $type,
        public int $initialBalance = 0,
        public bool $isActive = true,
        public ?string $createdAt = null,
    ) {
        $this->name = Guard::notBlank('name', $name, 50);
        Guard::oneOf('type', $type, self::TYPES);
    }

    /**
     * GRASP Information Expert + rule R4:
     * balance = initial balance + income - expenses + transfers in - transfers out.
     */
    public function getCurrentBalance(): int
    {
        return $this->initialBalance
            + $this->totalIncome
            - $this->totalExpense
            + $this->transfersIn
            - $this->transfersOut;
    }

    /**
     * GRASP Creator: an Account "contains" Transactions (class diagram) and has the
     * owner and account id a new Transaction needs, so it creates it.
     */
    public function recordTransaction(Category $category, string $type, int $amount, string $date, ?string $description): Transaction
    {
        $this->assertActive('account_id');
        if (!$category->isVisibleTo($this->userId)) {
            throw new DomainError('دسته پیدا نشد', 'category_id');
        }
        $category->assertCanClassify($type);

        $transaction = new Transaction(null, $this->userId, (int) $this->id, (int) $category->id, $type, $amount, $date, $description);
        $transaction->accountName = $this->name;
        $transaction->categoryName = $category->name;

        return $transaction;
    }

    /** GRASP Creator: the source account creates the Transfer. Enforces R1 and R5. */
    public function transferTo(Account $destination, int $amount, string $date, ?string $description): Transfer
    {
        if ($destination->id === $this->id) {
            throw new DomainError('حساب مبدأ و مقصد نباید یکی باشند', 'to_account_id');
        }
        if ($destination->userId !== $this->userId) {
            throw new DomainError('حساب مقصد پیدا نشد', 'to_account_id');
        }
        $this->assertActive('from_account_id');
        $destination->assertActive('to_account_id');

        return new Transfer(null, $this->userId, (int) $this->id, (int) $destination->id, $amount, $date, $description);
    }

    public function update(?string $name, ?string $type, ?int $initialBalance, ?bool $isActive): void
    {
        if ($name !== null) {
            $this->name = Guard::notBlank('name', $name, 50);
        }
        if ($type !== null) {
            $this->type = Guard::oneOf('type', $type, self::TYPES);
        }
        if ($initialBalance !== null) {
            $this->initialBalance = $initialBalance;
        }
        if ($isActive !== null) {
            $this->isActive = $isActive;
        }
    }

    private function assertActive(string $field): void
    {
        if (!$this->isActive) {
            throw new DomainError("حساب «{$this->name}» غیرفعال است", $field);
        }
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'type' => $this->type,
            'initial_balance' => $this->initialBalance,
            'current_balance' => $this->getCurrentBalance(),
            'is_active' => $this->isActive,
            'created_at' => $this->createdAt,
        ];
    }
}
