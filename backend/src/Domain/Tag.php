<?php

declare(strict_types=1);

namespace MiniFinancial\Domain;

final class Tag
{
    public function __construct(public ?int $id, public int $userId, public string $name)
    {
        $this->name = Guard::notBlank('name', $name, 30);
    }

    public function rename(string $name): void
    {
        $this->name = Guard::notBlank('name', $name, 30);
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return ['id' => $this->id, 'name' => $this->name];
    }
}
