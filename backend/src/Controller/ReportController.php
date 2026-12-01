<?php

declare(strict_types=1);

namespace MiniFinancial\Controller;

use MiniFinancial\Domain\Report;
use MiniFinancial\Http\HttpException;
use MiniFinancial\Http\Request;
use MiniFinancial\Http\Response;
use MiniFinancial\Repository\TransactionRepository;
use MiniFinancial\Service\Clock;
use MiniFinancial\Service\DashboardService;

/** GRASP Controller for UC10 View Monthly Report and the dashboard (FR9). */
final class ReportController
{
    public function __construct(
        private readonly TransactionRepository $transactions,
        private readonly DashboardService $dashboard,
        private readonly Clock $clock,
    ) {
    }

    /** GET /reports?from=YYYY-MM-DD&to=YYYY-MM-DD */
    public function period(Request $r): Response
    {
        $from = $r->date('from');
        $to = $r->date('to');
        $report = new Report($r->userId(), $from, $to, $this->transactions->forPeriod($r->userId(), $from, $to));

        return Response::ok($report->generate());
    }

    /** GET /reports/monthly?month=YYYY-MM (defaults to the current month) */
    public function monthly(Request $r): Response
    {
        $month = $r->string('month', false) ?? substr($this->clock->today(), 0, 7);
        if (!preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $month)) {
            throw HttpException::invalid('month', 'month باید به شکل YYYY-MM باشد');
        }

        return Response::ok(['month' => $month] + $this->dashboard->monthlyReport($r->userId(), $month)->generate());
    }

    public function dashboard(Request $r): Response
    {
        return Response::ok($this->dashboard->build($r->userId(), $this->clock->today()));
    }
}
