<?php

declare(strict_types=1);

namespace MiniFinancial\Http;

use DateTimeImmutable;

/** An HTTP request plus typed, validated access to its input (query string merged with JSON body). */
final class Request
{
    /** @var array<string, string> */
    private array $params = [];
    private ?int $userId = null;

    /**
     * @param array<string, mixed> $query
     * @param array<string, mixed> $body
     * @param array<string, string> $headers lower-case header names
     */
    public function __construct(
        public readonly string $method,
        public readonly string $path,
        public readonly array $query = [],
        public readonly array $body = [],
        public readonly array $headers = [],
    ) {
    }

    public static function fromGlobals(): self
    {
        $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
        $raw = (string) file_get_contents('php://input');
        $body = $raw === '' ? [] : json_decode($raw, true);
        if (!is_array($body)) {
            throw new HttpException(400, 'بدنه درخواست باید JSON معتبر باشد');
        }
        $headers = [];
        foreach ($_SERVER as $key => $value) {
            if (str_starts_with($key, 'HTTP_')) {
                $headers[strtolower(str_replace('_', '-', substr($key, 5)))] = (string) $value;
            }
        }

        return new self(strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET'), rtrim($path, '/') ?: '/', $_GET, $body, $headers);
    }

    /** @param array<string, string> $params */
    public function withParams(array $params): self
    {
        $clone = clone $this;
        $clone->params = $params;

        return $clone;
    }

    public function withUser(int $userId): self
    {
        $clone = clone $this;
        $clone->userId = $userId;

        return $clone;
    }

    public function id(string $name = 'id'): int
    {
        return (int) ($this->params[$name] ?? 0);
    }

    public function userId(): int
    {
        if ($this->userId === null) {
            throw HttpException::unauthorized();
        }

        return $this->userId;
    }

    public function bearerToken(): ?string
    {
        $header = $this->headers['authorization'] ?? '';

        return preg_match('/^Bearer\s+(\S+)$/i', $header, $m) ? $m[1] : null;
    }

    public function has(string $key): bool
    {
        return array_key_exists($key, $this->body) || array_key_exists($key, $this->query);
    }

    public function input(string $key, mixed $default = null): mixed
    {
        return $this->body[$key] ?? $this->query[$key] ?? $default;
    }

    public function string(string $key, bool $required = true): ?string
    {
        $value = $this->input($key);
        if ($value === null || (is_string($value) && trim($value) === '')) {
            return $this->missing($key, $required);
        }
        if (!is_string($value) && !is_int($value)) {
            throw HttpException::invalid($key, "{$key} باید متن باشد");
        }

        return trim((string) $value);
    }

    public function int(string $key, bool $required = true): ?int
    {
        $value = $this->input($key);
        if ($value === null || $value === '') {
            return $this->missing($key, $required);
        }
        if (is_int($value)) {
            return $value;
        }
        if (is_string($value) && preg_match('/^-?\d+$/', $value)) {
            return (int) $value;
        }
        throw HttpException::invalid($key, "{$key} باید عدد صحیح باشد");
    }

    public function date(string $key, bool $required = true): ?string
    {
        $value = $this->string($key, $required);
        if ($value === null) {
            return null;
        }
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value);
        if (!$date || $date->format('Y-m-d') !== $value) {
            throw HttpException::invalid($key, "{$key} باید تاریخ به شکل YYYY-MM-DD باشد");
        }

        return $value;
    }

    public function bool(string $key): ?bool
    {
        $value = $this->input($key);
        if ($value === null) {
            return null;
        }
        $bool = filter_var($value, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        if ($bool === null) {
            throw HttpException::invalid($key, "{$key} باید true یا false باشد");
        }

        return $bool;
    }

    /** @return list<int>|null */
    public function intList(string $key): ?array
    {
        $value = $this->input($key);
        if ($value === null) {
            return null;
        }
        if (!is_array($value)) {
            throw HttpException::invalid($key, "{$key} باید آرایه‌ای از شناسه‌ها باشد");
        }
        $ids = [];
        foreach ($value as $item) {
            if (!is_int($item) && !(is_string($item) && ctype_digit($item))) {
                throw HttpException::invalid($key, "{$key} باید آرایه‌ای از شناسه‌ها باشد");
            }
            $ids[] = (int) $item;
        }

        return array_values(array_unique($ids));
    }

    private function missing(string $key, bool $required): null
    {
        if ($required) {
            throw HttpException::invalid($key, "{$key} الزامی است");
        }

        return null;
    }
}
