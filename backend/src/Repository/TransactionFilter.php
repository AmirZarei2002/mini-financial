<?php

declare(strict_types=1);

namespace MiniFinancial\Repository;

/** FR5: search criteria for the transaction list. Every field is optional. */
final class TransactionFilter
{
    public function __construct(
        public readonly ?string $type = null,
        public readonly ?int $accountId = null,
        public readonly ?int $categoryId = null,
        public readonly ?int $tagId = null,
        public readonly ?string $from = null,
        public readonly ?string $to = null,
        public readonly ?int $minAmount = null,
        public readonly ?int $maxAmount = null,
        public readonly ?string $search = null,
    ) {
    }
}
