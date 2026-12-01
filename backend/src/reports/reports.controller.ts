import { Controller, Get, Query } from '@nestjs/common';
import { UserId } from '../common/auth.decorators';
import { Clock } from '../common/clock';
import { TransactionsRepository } from '../transactions/transactions.repository';
import { DashboardService } from './dashboard.service';
import { Report } from './report';
import { MonthQueryDto, PeriodQueryDto } from './reports.dto';

/** GRASP Controller for UC10 View Monthly Report and the dashboard (FR9). */
@Controller('api')
export class ReportsController {
  constructor(
    private readonly transactions: TransactionsRepository,
    private readonly dashboard: DashboardService,
    private readonly clock: Clock,
  ) {}

  /** GET /api/reports?from=YYYY-MM-DD&to=YYYY-MM-DD */
  @Get('reports')
  period(@UserId() userId: number, @Query() q: PeriodQueryDto) {
    return new Report(userId, q.from, q.to, this.transactions.forPeriod(userId, q.from, q.to)).generate();
  }

  /** GET /api/reports/monthly?month=YYYY-MM (defaults to the current month) */
  @Get('reports/monthly')
  monthly(@UserId() userId: number, @Query() q: MonthQueryDto) {
    const month = q.month ?? this.clock.today().slice(0, 7);
    return { month, ...this.dashboard.monthlyReport(userId, month).generate() };
  }

  @Get('dashboard')
  show(@UserId() userId: number) {
    return this.dashboard.build(userId, this.clock.today());
  }
}
