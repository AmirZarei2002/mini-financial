<?php

declare(strict_types=1);

namespace MiniFinancial\Tests;

use Throwable;

/** A very small assertion base class, so the project needs no Composer or PHPUnit. */
abstract class TestCase
{
    public int $assertions = 0;

    public function setUp(): void
    {
    }

    protected function assertSame(mixed $expected, mixed $actual, string $message = ''): void
    {
        $this->assertions++;
        if ($expected !== $actual) {
            throw new AssertionFailed(trim($message . "\n      expected: " . self::show($expected) . "\n      actual:   " . self::show($actual)));
        }
    }

    protected function assertTrue(bool $condition, string $message = 'expected true'): void
    {
        $this->assertSame(true, $condition, $message);
    }

    protected function assertFalse(bool $condition, string $message = 'expected false'): void
    {
        $this->assertSame(false, $condition, $message);
    }

    protected function assertCount(int $expected, array $items, string $message = ''): void
    {
        $this->assertSame($expected, count($items), $message ?: 'item count');
    }

    /** @param class-string<Throwable> $class */
    protected function assertThrows(string $class, callable $fn, ?string $messageContains = null): void
    {
        $this->assertions++;
        try {
            $fn();
        } catch (Throwable $e) {
            if (!$e instanceof $class) {
                throw new AssertionFailed("expected {$class}, got " . $e::class . ': ' . $e->getMessage());
            }
            if ($messageContains !== null && !str_contains($e->getMessage(), $messageContains)) {
                throw new AssertionFailed("exception message «{$e->getMessage()}» does not contain «{$messageContains}»");
            }

            return;
        }
        throw new AssertionFailed("expected {$class} to be thrown");
    }

    private static function show(mixed $value): string
    {
        return json_encode($value, JSON_UNESCAPED_UNICODE) ?: var_export($value, true);
    }
}
