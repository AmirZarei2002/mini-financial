<?php

declare(strict_types=1);

namespace MiniFinancial\Controller;

use MiniFinancial\Domain\SavingsGoal;
use MiniFinancial\Http\HttpException;
use MiniFinancial\Http\Request;
use MiniFinancial\Http\Response;
use MiniFinancial\Repository\SavingsGoalRepository;

/** GRASP Controller for UC9 Define Savings Goal (FR8). */
final class SavingsGoalController
{
    public function __construct(private readonly SavingsGoalRepository $goals)
    {
    }

    public function index(Request $r): Response
    {
        return Response::ok(array_map(static fn (SavingsGoal $g) => $g->toArray(), $this->goals->allForUser($r->userId())));
    }

    public function show(Request $r): Response
    {
        return Response::ok($this->find($r)->toArray());
    }

    public function store(Request $r): Response
    {
        $goal = new SavingsGoal(null, $r->userId(), $r->string('name'), $r->int('target_amount'), $r->int('saved_amount', false) ?? 0, $r->date('deadline', false));

        return Response::created($this->goals->save($goal)->toArray());
    }

    public function update(Request $r): Response
    {
        $goal = $this->find($r);
        $clearDeadline = $r->has('deadline') && $r->input('deadline') === null;
        $goal->update($r->string('name', false), $r->int('target_amount', false), $r->date('deadline', false), $clearDeadline);

        return Response::ok($this->goals->save($goal)->toArray());
    }

    /** Put money toward the goal. */
    public function deposit(Request $r): Response
    {
        $goal = $this->find($r);
        $goal->addSaving($r->int('amount'));

        return Response::ok($this->goals->save($goal)->toArray());
    }

    public function destroy(Request $r): Response
    {
        $this->goals->delete($this->find($r));

        return Response::noContent();
    }

    private function find(Request $r): SavingsGoal
    {
        return $this->goals->findForUser($r->id(), $r->userId()) ?? throw HttpException::notFound('هدف پس‌انداز');
    }
}
