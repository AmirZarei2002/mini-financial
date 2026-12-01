<?php

declare(strict_types=1);

namespace MiniFinancial\Domain;

use DateTimeImmutable;

/** Small shared checks used by the domain classes to protect their own data. */
final class Guard
{
    public static function notBlank(string $field, string $value, int $maxLength): string
    {
        $value = trim($value);
        if ($value === '') {
            throw new DomainError("{$field} نباید خالی باشد", $field);
        }
        if (mb_strlen($value) > $maxLength) {
            throw new DomainError("{$field} حداکثر {$maxLength} کاراکتر است", $field);
        }

        return $value;
    }

    /** R2: amounts are whole tomans and greater than zero. */
    public static function positiveAmount(string $field, int $amount): int
    {
        if ($amount <= 0) {
            throw new DomainError('مبلغ باید بزرگ‌تر از صفر باشد', $field);
        }

        return $amount;
    }

    /** @param list<string> $allowed */
    public static function oneOf(string $field, string $value, array $allowed): string
    {
        if (!in_array($value, $allowed, true)) {
            throw new DomainError("{$field} باید یکی از این‌ها باشد: " . implode(', ', $allowed), $field);
        }

        return $value;
    }

    public static function date(string $field, string $value): string
    {
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value);
        if (!$date || $date->format('Y-m-d') !== $value) {
            throw new DomainError("{$field} باید تاریخ به شکل YYYY-MM-DD باشد", $field);
        }

        return $value;
    }
}
