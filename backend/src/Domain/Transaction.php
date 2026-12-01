<?php

declare(strict_types=1);

namespace MiniFinancial\Domain;

final class Transaction
{
    public const TYPES = ['income', 'expense'];

    /** @var list<int> */
    public array $tagIds = [];
    public ?string $accountName = null;
    public ?string $categoryName = null;

    public function __construct(
        public ?int $id,
        public int $userId,
        public int $accountId,
        public int $categoryId,
        public string $type,
        public int $amount,
        public string $date,
        public ?string $description = null,
        public ?string $createdAt = null,
    ) {
        Guard::oneOf('type', $type, self::TYPES);   // R2
        Guard::positiveAmount('amount', $amount);   // R2
        Guard::date('date', $date);
    }

    public function isExpense(): bool
    {
        return $this->type === 'expense';
    }

    /** Information Expert: how much this transaction changes its account's balance. */
    public function signedAmount(): int
    {
        return $this->isExpense() ? -$this->amount : $this->amount;
    }

    /** Edit a transaction. The account and category passed in are already checked to belong to the user. */
    public function update(Account $account, Category $category, string $type, int $amount, string $date, ?string $description): void
    {
        Guard::oneOf('type', $type, self::TYPES);
        Guard::positiveAmount('amount', $amount);
        Guard::date('date', $date);
        $category->assertCanClassify($type);   // R3

        $this->accountId = (int) $account->id;
        $this->accountName = $account->name;
        $this->categoryId = (int) $category->id;
        $this->categoryName = $category->name;
        $this->type = $type;
        $this->amount = $amount;
        $this->date = $date;
        $this->description = $description;
    }

    /** @return array<string, mixed> */
    public function getDetails(): array
    {
        return [
            'id' => $this->id,
            'account_id' => $this->accountId,
            'account_name' => $this->accountName,
            'category_id' => $this->categoryId,
            'category_name' => $this->categoryName,
            'type' => $this->type,
            'amount' => $this->amount,
            'date' => $this->date,
            'description' => $this->description,
            'tag_ids' => $this->tagIds,
            'created_at' => $this->createdAt,
        ];
    }
}
