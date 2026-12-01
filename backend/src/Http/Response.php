<?php

declare(strict_types=1);

namespace MiniFinancial\Http;

final class Response
{
    public function __construct(public readonly int $status, public readonly mixed $body)
    {
    }

    public static function ok(mixed $data): self
    {
        return new self(200, ['data' => $data]);
    }

    public static function created(mixed $data): self
    {
        return new self(201, ['data' => $data]);
    }

    public static function noContent(): self
    {
        return new self(204, null);
    }

    /** @param array<string, string> $fields */
    public static function error(int $status, string $message, array $fields = []): self
    {
        $error = ['message' => $message];
        if ($fields !== []) {
            $error['fields'] = $fields;
        }

        return new self($status, ['error' => $error]);
    }

    public function send(): void
    {
        http_response_code($this->status);
        if ($this->body === null) {
            return;
        }
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($this->body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION | JSON_PRETTY_PRINT);
    }
}
