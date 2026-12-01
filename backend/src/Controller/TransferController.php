<?php

declare(strict_types=1);

namespace MiniFinancial\Controller;

use MiniFinancial\Domain\Transfer;
use MiniFinancial\Http\HttpException;
use MiniFinancial\Http\Request;
use MiniFinancial\Http\Response;
use MiniFinancial\Repository\AccountRepository;
use MiniFinancial\Repository\TransferRepository;

/** GRASP Controller for UC7 Transfer Between Accounts (FR6, R5). */
final class TransferController
{
    public function __construct(private readonly TransferRepository $transfers, private readonly AccountRepository $accounts)
    {
    }

    public function index(Request $r): Response
    {
        return Response::ok(array_map(static fn (Transfer $t) => $t->toArray(), $this->transfers->allForUser($r->userId())));
    }

    public function show(Request $r): Response
    {
        return Response::ok($this->find($r)->toArray());
    }

    public function store(Request $r): Response
    {
        $from = $this->accounts->findForUser($r->int('from_account_id'), $r->userId())
            ?? throw HttpException::invalid('from_account_id', 'حساب مبدأ پیدا نشد');
        $to = $this->accounts->findForUser($r->int('to_account_id'), $r->userId())
            ?? throw HttpException::invalid('to_account_id', 'حساب مقصد پیدا نشد');

        $transfer = $from->transferTo($to, $r->int('amount'), $r->date('date'), $r->string('description', false));

        return Response::created($this->transfers->save($transfer)->toArray());
    }

    public function destroy(Request $r): Response
    {
        $this->transfers->delete($this->find($r));

        return Response::noContent();
    }

    private function find(Request $r): Transfer
    {
        return $this->transfers->findForUser($r->id(), $r->userId()) ?? throw HttpException::notFound('انتقال');
    }
}
