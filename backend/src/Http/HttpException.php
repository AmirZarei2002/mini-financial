<?php

declare(strict_types=1);

namespace MiniFinancial\Http;

use RuntimeException;

final class HttpException extends RuntimeException
{
    /** @param array<string, string> $fields */
    public function __construct(public readonly int $status, string $message, public readonly array $fields = [])
    {
        parent::__construct($message);
    }

    public static function notFound(string $what = 'مورد'): self
    {
        return new self(404, "{$what} پیدا نشد");
    }

    public static function unauthorized(): self
    {
        return new self(401, 'ابتدا وارد شوید');
    }

    public static function invalid(string $field, string $message): self
    {
        return new self(422, $message, [$field => $message]);
    }

    public static function conflict(string $message): self
    {
        return new self(409, $message);
    }
}
