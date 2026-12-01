<?php

declare(strict_types=1);

namespace MiniFinancial\Domain;

final class Transfer
{
    public function __construct(
        public ?int $id,
        public int $userId,
        public int $fromAccountId,
        public int $toAccountId,
        public int $amount,
        public string $date,
        public ?string $description = null,
        public ?string $createdAt = null,
    ) {
        if ($fromAccountId === $toAccountId) {
            throw new DomainError('حساب مبدأ و مقصد نباید یکی باشند', 'to_account_id');   // R5
        }
        Guard::positiveAmount('amount', $amount);
        Guard::date('date', $date);
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'from_account_id' => $this->fromAccountId,
            'to_account_id' => $this->toAccountId,
            'amount' => $this->amount,
            'date' => $this->date,
            'description' => $this->description,
            'created_at' => $this->createdAt,
        ];
    }
}
