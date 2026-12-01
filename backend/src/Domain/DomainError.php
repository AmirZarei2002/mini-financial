<?php

declare(strict_types=1);

namespace MiniFinancial\Domain;

/** A broken business rule (SRS R1..R6). The router turns it into HTTP 422. */
final class DomainError extends \DomainException
{
    public function __construct(string $message, public readonly ?string $field = null)
    {
        parent::__construct($message);
    }
}
