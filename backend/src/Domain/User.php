<?php

declare(strict_types=1);

namespace MiniFinancial\Domain;

final class User
{
    public const MIN_PASSWORD_LENGTH = 8;

    public function __construct(
        public ?int $id,
        public string $fullName,
        public string $email,
        private string $passwordHash,
        public string $currency = 'IRT',
        public ?string $createdAt = null,
    ) {
    }

    /** UC1 Register. The password is stored only as a hash (NFR1). */
    public static function register(string $fullName, string $email, string $plainPassword): self
    {
        $email = strtolower(trim($email));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new DomainError('ایمیل معتبر نیست', 'email');
        }
        if (mb_strlen($plainPassword) < self::MIN_PASSWORD_LENGTH) {
            throw new DomainError('رمز عبور باید حداقل ' . self::MIN_PASSWORD_LENGTH . ' کاراکتر باشد', 'password');
        }

        return new self(null, Guard::notBlank('full_name', $fullName, 100), $email, password_hash($plainPassword, PASSWORD_DEFAULT));
    }

    /** Information Expert: only User knows its password hash, so it checks the password. */
    public function verifyPassword(string $plainPassword): bool
    {
        return password_verify($plainPassword, $this->passwordHash);
    }

    public function passwordHash(): string
    {
        return $this->passwordHash;
    }

    public function updateProfile(?string $fullName, ?string $currency): void
    {
        if ($fullName !== null) {
            $this->fullName = Guard::notBlank('full_name', $fullName, 100);
        }
        if ($currency !== null) {
            $this->currency = Guard::oneOf('currency', strtoupper($currency), ['IRT', 'IRR', 'USD', 'EUR']);
        }
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'full_name' => $this->fullName,
            'email' => $this->email,
            'currency' => $this->currency,
            'created_at' => $this->createdAt,
        ];
    }
}
