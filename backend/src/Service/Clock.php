<?php

declare(strict_types=1);

namespace MiniFinancial\Service;

use DateTimeImmutable;

/** Where "now" comes from. Tests pass a fixed date (GRASP Protected Variations). */
final class Clock
{
    public function __construct(private readonly ?string $fixedNow = null)
    {
    }

    public function now(): DateTimeImmutable
    {
        return new DateTimeImmutable($this->fixedNow ?? 'now');
    }

    public function today(): string
    {
        return $this->now()->format('Y-m-d');
    }
}
