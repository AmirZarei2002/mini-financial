<?php

declare(strict_types=1);

namespace MiniFinancial\Controller;

use MiniFinancial\Domain\Budget;
use MiniFinancial\Http\HttpException;
use MiniFinancial\Http\Request;
use MiniFinancial\Http\Response;
use MiniFinancial\Repository\BudgetRepository;
use MiniFinancial\Repository\CategoryRepository;

/** GRASP Controller for UC8 Set Budget (FR7, R6). */
final class BudgetController
{
    public function __construct(private readonly BudgetRepository $budgets, private readonly CategoryRepository $categories)
    {
    }

    public function index(Request $r): Response
    {
        $list = $this->budgets->allForUser($r->userId(), $r->date('active_on', false));

        return Response::ok(array_map(static fn (Budget $b) => $b->toArray(), $list));
    }

    public function show(Request $r): Response
    {
        return Response::ok($this->find($r)->toArray());
    }

    public function store(Request $r): Response
    {
        $category = $this->categories->findVisible($r->int('category_id'), $r->userId())
            ?? throw HttpException::invalid('category_id', 'دسته پیدا نشد');
        $budget = $category->createBudget($r->userId(), $r->int('amount'), $r->date('period_start'), $r->date('period_end'));

        return Response::created($this->budgets->save($budget)->toArray());
    }

    public function update(Request $r): Response
    {
        $budget = $this->find($r);
        $budget->setLimits(
            $r->int('amount', false) ?? $budget->amount,
            $r->date('period_start', false) ?? $budget->periodStart,
            $r->date('period_end', false) ?? $budget->periodEnd,
        );

        return Response::ok($this->budgets->save($budget)->toArray());
    }

    public function destroy(Request $r): Response
    {
        $this->budgets->delete($this->find($r));

        return Response::noContent();
    }

    private function find(Request $r): Budget
    {
        return $this->budgets->findForUser($r->id(), $r->userId()) ?? throw HttpException::notFound('بودجه');
    }
}
