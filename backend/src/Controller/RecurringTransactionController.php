<?php

declare(strict_types=1);

namespace MiniFinancial\Controller;

use MiniFinancial\Domain\RecurringTransaction;
use MiniFinancial\Domain\Transaction;
use MiniFinancial\Http\HttpException;
use MiniFinancial\Http\Request;
use MiniFinancial\Http\Response;
use MiniFinancial\Repository\AccountRepository;
use MiniFinancial\Repository\CategoryRepository;
use MiniFinancial\Repository\RecurringTransactionRepository;
use MiniFinancial\Service\Clock;
use MiniFinancial\Service\RecurringScheduler;

/** GRASP Controller for FR10 / UC12 Run Recurring Transactions. */
final class RecurringTransactionController
{
    public function __construct(
        private readonly RecurringTransactionRepository $recurring,
        private readonly AccountRepository $accounts,
        private readonly CategoryRepository $categories,
        private readonly RecurringScheduler $scheduler,
        private readonly Clock $clock,
    ) {
    }

    public function index(Request $r): Response
    {
        return Response::ok(array_map(static fn (RecurringTransaction $x) => $x->toArray(), $this->recurring->allForUser($r->userId())));
    }

    public function show(Request $r): Response
    {
        return Response::ok($this->find($r)->toArray());
    }

    public function store(Request $r): Response
    {
        $type = $r->string('type');
        $this->checkAccountAndCategory($r, $r->int('account_id'), $r->int('category_id'), $type);
        $startOn = $r->date('start_on');
        $item = new RecurringTransaction(
            null,
            $r->userId(),
            $r->int('account_id'),
            $r->int('category_id'),
            $type,
            $r->int('amount'),
            $r->string('frequency'),
            $startOn,
            $r->date('end_on', false),
            $startOn,
            $r->string('description', false),
        );

        return Response::created($this->recurring->save($item)->toArray());
    }

    public function update(Request $r): Response
    {
        $item = $this->find($r);
        $item->type = $r->string('type', false) ?? $item->type;
        $item->accountId = $r->int('account_id', false) ?? $item->accountId;
        $item->categoryId = $r->int('category_id', false) ?? $item->categoryId;
        $this->checkAccountAndCategory($r, $item->accountId, $item->categoryId, $item->type);
        $item->amount = $r->int('amount', false) ?? $item->amount;
        $item->frequency = $r->string('frequency', false) ?? $item->frequency;
        $item->nextRunOn = $r->date('next_run_on', false) ?? $item->nextRunOn;
        if ($r->has('end_on')) {
            $item->endOn = $r->date('end_on', false);
        }
        if ($r->has('description')) {
            $item->description = $r->string('description', false);
        }
        $item->validate();

        return Response::ok($this->recurring->save($item)->toArray());
    }

    public function destroy(Request $r): Response
    {
        $this->recurring->delete($this->find($r));

        return Response::noContent();
    }

    public function pause(Request $r): Response
    {
        $item = $this->find($r);
        $item->pause();

        return Response::ok($this->recurring->save($item)->toArray());
    }

    public function resume(Request $r): Response
    {
        $item = $this->find($r);
        $item->resume();

        return Response::ok($this->recurring->save($item)->toArray());
    }

    /** Run the next occurrence now, even if it is not due yet. */
    public function run(Request $r): Response
    {
        $item = $this->find($r);
        $transaction = $this->scheduler->runOnce($item);

        return Response::created(['transaction' => $transaction->getDetails(), 'recurring' => $item->toArray()]);
    }

    /** UC12: create every transaction that is due up to today. */
    public function runDue(Request $r): Response
    {
        $created = $this->scheduler->runDue($r->userId(), $this->clock->today());

        return Response::ok(['created' => array_map(static fn (Transaction $t) => $t->getDetails(), $created)]);
    }

    private function find(Request $r): RecurringTransaction
    {
        return $this->recurring->findForUser($r->id(), $r->userId()) ?? throw HttpException::notFound('تراکنش تکراری');
    }

    private function checkAccountAndCategory(Request $r, int $accountId, int $categoryId, string $type): void
    {
        $this->accounts->findForUser($accountId, $r->userId()) ?? throw HttpException::invalid('account_id', 'حساب پیدا نشد');
        $category = $this->categories->findVisible($categoryId, $r->userId()) ?? throw HttpException::invalid('category_id', 'دسته پیدا نشد');
        $category->assertCanClassify($type);
    }
}
