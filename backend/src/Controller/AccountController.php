<?php

declare(strict_types=1);

namespace MiniFinancial\Controller;

use MiniFinancial\Domain\Account;
use MiniFinancial\Http\HttpException;
use MiniFinancial\Http\Request;
use MiniFinancial\Http\Response;
use MiniFinancial\Repository\AccountRepository;

/** GRASP Controller for UC3 Manage Accounts and UC6 View Balance (FR2). */
final class AccountController
{
    public function __construct(private readonly AccountRepository $accounts)
    {
    }

    public function index(Request $r): Response
    {
        return Response::ok(array_map(static fn (Account $a) => $a->toArray(), $this->accounts->allForUser($r->userId())));
    }

    public function show(Request $r): Response
    {
        return Response::ok($this->find($r)->toArray());
    }

    public function store(Request $r): Response
    {
        $account = new Account(null, $r->userId(), $r->string('name'), $r->string('type'), $r->int('initial_balance', false) ?? 0);

        return Response::created($this->accounts->save($account)->toArray());
    }

    public function update(Request $r): Response
    {
        $account = $this->find($r);
        $account->update($r->string('name', false), $r->string('type', false), $r->int('initial_balance', false), $r->bool('is_active'));

        return Response::ok($this->accounts->save($account)->toArray());
    }

    public function destroy(Request $r): Response
    {
        $this->accounts->delete($this->find($r));

        return Response::noContent();
    }

    private function find(Request $r): Account
    {
        return $this->accounts->findForUser($r->id(), $r->userId()) ?? throw HttpException::notFound('حساب');
    }
}
