<?php

declare(strict_types=1);

namespace MiniFinancial\Domain;

final class Category
{
    public const TYPES = ['income', 'expense'];

    public function __construct(
        public ?int $id,
        public ?int $userId,
        public string $name,
        public string $type,
        public ?string $color = null,
        public ?string $createdAt = null,
    ) {
        $this->name = Guard::notBlank('name', $name, 50);
        Guard::oneOf('type', $type, self::TYPES);
        $this->setColor($color);
    }

    /** Default categories (user_id = NULL) are shared by every user and are read-only. */
    public function isDefault(): bool
    {
        return $this->userId === null;
    }

    public function isVisibleTo(int $userId): bool
    {
        return $this->isDefault() || $this->userId === $userId;
    }

    public function isEditableBy(int $userId): bool
    {
        return $this->userId === $userId;
    }

    /** Information Expert: the category knows whether it fits an income or an expense. */
    public function canClassify(string $transactionType): bool
    {
        return $this->type === $transactionType;
    }

    public function assertCanClassify(string $transactionType): void
    {
        if (!$this->canClassify($transactionType)) {
            throw new DomainError("دسته «{$this->name}» برای تراکنش {$transactionType} نیست", 'category_id');
        }
    }

    /**
     * GRASP Creator: Category "limits" Budget in the class diagram and holds the data
     * a budget needs (owner, id, type), so it creates the Budget.
     */
    public function createBudget(int $userId, int $amount, string $periodStart, string $periodEnd): Budget
    {
        if (!$this->isVisibleTo($userId)) {
            throw new DomainError('دسته پیدا نشد', 'category_id');
        }
        if (!$this->canClassify('expense')) {
            throw new DomainError('بودجه فقط برای دسته‌های هزینه تعریف می‌شود', 'category_id');
        }
        $budget = new Budget(null, $userId, (int) $this->id, $amount, $periodStart, $periodEnd);
        $budget->categoryName = $this->name;

        return $budget;
    }

    public function rename(string $name): void
    {
        $this->name = Guard::notBlank('name', $name, 50);
    }

    public function setColor(?string $color): void
    {
        if ($color !== null && !preg_match('/^#[0-9a-fA-F]{6}$/', $color)) {
            throw new DomainError('رنگ باید به شکل #RRGGBB باشد', 'color');
        }
        $this->color = $color;
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'type' => $this->type,
            'color' => $this->color,
            'is_default' => $this->isDefault(),
        ];
    }
}
