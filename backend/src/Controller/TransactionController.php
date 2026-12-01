<?php

declare(strict_types=1);

namespace MiniFinancial\Controller;

use MiniFinancial\Domain\Account;
use MiniFinancial\Domain\Category;
use MiniFinancial\Domain\Transaction;
use MiniFinancial\Http\HttpException;
use MiniFinancial\Http\Request;
use MiniFinancial\Http\Response;
use MiniFinancial\Repository\AccountRepository;
use MiniFinancial\Repository\CategoryRepository;
use MiniFinancial\Repository\TagRepository;
use MiniFinancial\Repository\TransactionFilter;
use MiniFinancial\Repository\TransactionRepository;
use MiniFinancial\Service\BudgetMonitor;

/**
 * GRASP Controller for UC5 Add Expense/Income and UC11 Search (FR3, FR5, FR11).
 * It only coordinates: Account creates the Transaction, Category checks the type,
 * the repository saves, BudgetMonitor raises alerts.
 */
final class TransactionController
{
    public function __construct(
        private readonly TransactionRepository $transactions,
        private readonly AccountRepository $accounts,
        private readonly CategoryRepository $categories,
        private readonly TagRepository $tags,
        private readonly BudgetMonitor $budgetMonitor,
    ) {
    }

    public function index(Request $r): Response
    {
        $type = $r->string('type', false);
        if ($type !== null && !in_array($type, Transaction::TYPES, true)) {
            throw HttpException::invalid('type', 'type باید income یا expense باشد');
        }
        $filter = new TransactionFilter(
            type: $type,
            accountId: $r->int('account_id', false),
            categoryId: $r->int('category_id', false),
            tagId: $r->int('tag_id', false),
            from: $r->date('from', false),
            to: $r->date('to', false),
            minAmount: $r->int('min_amount', false),
            maxAmount: $r->int('max_amount', false),
            search: $r->string('q', false),
        );
        $list = $this->transactions->search($r->userId(), $filter);

        return Response::ok(array_map(static fn (Transaction $t) => $t->getDetails(), $list));
    }

    public function show(Request $r): Response
    {
        return Response::ok($this->find($r)->getDetails());
    }

    public function store(Request $r): Response
    {
        $account = $this->ownedAccount($r, $r->int('account_id'));
        $category = $this->visibleCategory($r, $r->int('category_id'));

        $transaction = $account->recordTransaction($category, $r->string('type'), $r->int('amount'), $r->date('date'), $r->string('description', false));
        $transaction->tagIds = $this->ownedTagIds($r) ?? [];
        $saved = $this->transactions->save($transaction);

        return Response::created($saved->getDetails() + ['budget_alerts' => $this->budgetMonitor->alertsFor($saved)]);
    }

    public function update(Request $r): Response
    {
        $transaction = $this->find($r);
        $account = $this->ownedAccount($r, $r->int('account_id', false) ?? $transaction->accountId);
        $category = $this->visibleCategory($r, $r->int('category_id', false) ?? $transaction->categoryId);
        $transaction->update(
            $account,
            $category,
            $r->string('type', false) ?? $transaction->type,
            $r->int('amount', false) ?? $transaction->amount,
            $r->date('date', false) ?? $transaction->date,
            $r->has('description') ? $r->string('description', false) : $transaction->description,
        );
        $transaction->tagIds = $this->ownedTagIds($r) ?? $transaction->tagIds;
        $saved = $this->transactions->save($transaction);

        return Response::ok($saved->getDetails() + ['budget_alerts' => $this->budgetMonitor->alertsFor($saved)]);
    }

    public function destroy(Request $r): Response
    {
        $this->transactions->delete($this->find($r));

        return Response::noContent();
    }

    private function find(Request $r): Transaction
    {
        return $this->transactions->findForUser($r->id(), $r->userId()) ?? throw HttpException::notFound('تراکنش');
    }

    private function ownedAccount(Request $r, int $id): Account
    {
        return $this->accounts->findForUser($id, $r->userId()) ?? throw HttpException::invalid('account_id', 'حساب پیدا نشد');
    }

    private function visibleCategory(Request $r, int $id): Category
    {
        return $this->categories->findVisible($id, $r->userId()) ?? throw HttpException::invalid('category_id', 'دسته پیدا نشد');
    }

    /** @return list<int>|null */
    private function ownedTagIds(Request $r): ?array
    {
        $ids = $r->intList('tag_ids');
        if ($ids !== null && $this->tags->missingIds($ids, $r->userId()) !== []) {
            throw HttpException::invalid('tag_ids', 'برخی برچسب‌ها پیدا نشدند');
        }

        return $ids;
    }
}
