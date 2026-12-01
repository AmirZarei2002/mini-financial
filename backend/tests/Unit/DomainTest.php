<?php

declare(strict_types=1);

namespace MiniFinancial\Tests\Unit;

use MiniFinancial\Domain\Account;
use MiniFinancial\Domain\Budget;
use MiniFinancial\Domain\Category;
use MiniFinancial\Domain\DomainError;
use MiniFinancial\Domain\RecurringTransaction;
use MiniFinancial\Domain\Report;
use MiniFinancial\Domain\SavingsGoal;
use MiniFinancial\Domain\Transaction;
use MiniFinancial\Domain\User;
use MiniFinancial\Tests\TestCase;

/** Unit tests for the GRASP Information Experts and Creators (no database). */
final class DomainTest extends TestCase
{
    public function testExpertAccountComputesBalanceWithRuleR4(): void
    {
        $account = new Account(1, 7, 'بانک', 'bank', 1_000_000);
        $account->totalIncome = 500_000;
        $account->totalExpense = 200_000;
        $account->transfersIn = 50_000;
        $account->transfersOut = 150_000;

        $this->assertSame(1_200_000, $account->getCurrentBalance());
    }

    public function testCreatorAccountCreatesTransaction(): void
    {
        $account = new Account(3, 7, 'نقدی', 'cash');
        $food = new Category(6, null, 'خوراک', 'expense');

        $t = $account->recordTransaction($food, 'expense', 250_000, '2026-11-01', 'نان');

        $this->assertSame([7, 3, 6, -250_000], [$t->userId, $t->accountId, $t->categoryId, $t->signedAmount()]);
    }

    public function testCreatorRejectsCategoryOfWrongType(): void
    {
        $account = new Account(3, 7, 'نقدی', 'cash');
        $salary = new Category(1, null, 'حقوق', 'income');

        $this->assertThrows(DomainError::class, fn () => $account->recordTransaction($salary, 'expense', 1000, '2026-11-01', null));
    }

    public function testInactiveAccountCannotRecordTransactions(): void
    {
        $account = new Account(3, 7, 'قدیمی', 'cash', 0, false);

        $this->assertThrows(DomainError::class, fn () => $account->recordTransaction(new Category(6, null, 'خوراک', 'expense'), 'expense', 1000, '2026-11-01', null), 'غیرفعال');
    }

    public function testRuleR2AmountMustBePositive(): void
    {
        $this->assertThrows(DomainError::class, fn () => new Transaction(null, 1, 1, 6, 'expense', 0, '2026-11-01'), 'بزرگ‌تر از صفر');
        $this->assertThrows(DomainError::class, fn () => new Transaction(null, 1, 1, 6, 'gift', 100, '2026-11-01'));
    }

    public function testRuleR5TransferNeedsTwoDifferentAccounts(): void
    {
        $bank = new Account(2, 7, 'بانک', 'bank');

        $this->assertThrows(DomainError::class, fn () => $bank->transferTo($bank, 1000, '2026-11-01', null), 'نباید یکی باشند');
    }

    public function testTransferToAnotherUsersAccountIsRejected(): void
    {
        $mine = new Account(2, 7, 'بانک', 'bank');
        $theirs = new Account(9, 8, 'بانک', 'bank');

        $this->assertThrows(DomainError::class, fn () => $mine->transferTo($theirs, 1000, '2026-11-01', null));
    }

    public function testExpertBudgetKnowsWhenItIsOver(): void
    {
        $budget = new Budget(1, 7, 6, 1_000_000, '2026-11-01', '2026-11-30');
        $budget->spent = 1_200_000;

        $this->assertTrue($budget->isOverBudget());
        $this->assertSame(-200_000, $budget->getRemaining());
        $this->assertSame(120.0, $budget->usagePercent());
        $this->assertTrue($budget->alertMessage() !== null);
    }

    public function testCreatorCategoryCreatesBudgetOnlyForExpenses(): void
    {
        $food = new Category(6, null, 'خوراک', 'expense');
        $salary = new Category(1, null, 'حقوق', 'income');

        $this->assertSame(6, $food->createBudget(7, 500_000, '2026-11-01', '2026-11-30')->categoryId);
        $this->assertThrows(DomainError::class, fn () => $salary->createBudget(7, 500_000, '2026-11-01', '2026-11-30'));
    }

    public function testExpertSavingsGoalTracksProgress(): void
    {
        $goal = new SavingsGoal(1, 7, 'لپ‌تاپ', 1_000_000, 250_000);
        $this->assertSame(25.0, $goal->getProgress());

        $goal->addSaving(750_000);
        $this->assertSame(100.0, $goal->getProgress());
        $this->assertTrue($goal->isAchieved);
        $this->assertSame(0, $goal->getRemainingAmount());
    }

    public function testCreatorRecurringRunCreatesTransactionAndMovesSchedule(): void
    {
        $rent = new RecurringTransaction(1, 7, 2, 9, 'expense', 8_000_000, 'monthly', '2026-01-31', null, '2026-01-31');

        $first = $rent->run();
        $this->assertSame(['2026-01-31', 8_000_000], [$first->date, $first->amount]);
        $this->assertSame('2026-02-28', $rent->nextRunOn);
        $rent->run();
        $this->assertSame('2026-03-31', $rent->nextRunOn, 'keeps the original day after a short month');
    }

    public function testRecurringStopsAfterEndDate(): void
    {
        $item = new RecurringTransaction(1, 7, 2, 9, 'expense', 100, 'weekly', '2026-11-01', '2026-11-10', '2026-11-08');
        $item->run();

        $this->assertFalse($item->isActive);
        $this->assertFalse($item->isDue('2026-12-01'));
    }

    public function testExpertReportComputesTotalsAndCategories(): void
    {
        $t = static function (string $type, int $amount, int $cat, string $name): Transaction {
            $x = new Transaction(null, 7, 1, $cat, $type, $amount, '2026-11-05');
            $x->categoryName = $name;

            return $x;
        };
        $report = new Report(7, '2026-11-01', '2026-11-30', [
            $t('income', 10_000_000, 1, 'حقوق'),
            $t('expense', 3_000_000, 9, 'اجاره'),
            $t('expense', 1_000_000, 6, 'خوراک'),
        ]);

        $this->assertSame([10_000_000, 4_000_000, 6_000_000], [$report->getTotalIncome(), $report->getTotalExpense(), $report->getBalance()]);
        $this->assertSame(['اجاره', 75.0], [$report->getByCategory()[0]['category_name'], $report->getByCategory()[0]['percent']]);
    }

    public function testUserRegisterHashesPasswordAndValidates(): void
    {
        $user = User::register('مریم', 'Maryam@Example.com', 'secret-pass');

        $this->assertSame('maryam@example.com', $user->email);
        $this->assertFalse($user->passwordHash() === 'secret-pass', 'password must not be stored in plain text');
        $this->assertTrue($user->verifyPassword('secret-pass'));
        $this->assertThrows(DomainError::class, fn () => User::register('مریم', 'not-an-email', 'secret-pass'));
        $this->assertThrows(DomainError::class, fn () => User::register('مریم', 'm@example.com', 'short'));
    }
}
