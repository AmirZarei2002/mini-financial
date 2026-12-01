<?php

declare(strict_types=1);

namespace MiniFinancial\Tests\Api;

use MiniFinancial\Tests\ApiTestCase;

/** FR9: ReportController (monthly report + dashboard). */
final class ReportApiTest extends ApiTestCase
{
    public function testMonthlyReportTotals(): void
    {
        [$status, $body] = $this->call('GET', '/api/reports/monthly?month=2026-10', [], $this->ali());
        $r = $body['data'];

        $this->assertSame(200, $status);
        $this->assertSame([25_350_000, 15_480_000, 9_870_000, 9], [$r['total_income'], $r['total_expense'], $r['balance'], $r['transaction_count']]);
        $this->assertSame(['اجاره', 8_000_000], [$r['expense_by_category'][0]['category_name'], $r['expense_by_category'][0]['total']]);
    }

    public function testPeriodReportAndBadInput(): void
    {
        [$status, $body] = $this->call('GET', '/api/reports?from=2026-09-01&to=2026-09-30', [], $this->sara());
        $this->assertSame([200, 18_000_000], [$status, $body['data']['total_income']]);

        [$status] = $this->call('GET', '/api/reports/monthly?month=2026-13', [], $this->ali());
        $this->assertSame(422, $status);
        [$status] = $this->call('GET', '/api/reports?from=2026-10-01', [], $this->ali());
        $this->assertSame(422, $status);
    }

    public function testDashboard(): void
    {
        [$status, $body] = $this->call('GET', '/api/dashboard', [], $this->ali());
        $d = $body['data'];

        $this->assertSame(200, $status);
        $this->assertSame('2026-11', $d['month']);
        $this->assertCount(3, $d['accounts']);
        $this->assertSame(array_sum(array_column($d['accounts'], 'current_balance')), $d['total_balance']);
        $this->assertCount(4, $d['budgets']);
        $this->assertCount(2, $d['savings_goals']);
    }

    public function testUnknownRouteAndMethod(): void
    {
        [$status] = $this->call('GET', '/api/nothing-here', [], $this->ali());
        $this->assertSame(404, $status);
        [$status] = $this->call('PATCH', '/api/accounts', [], $this->ali());
        $this->assertSame(405, $status);
    }
}
