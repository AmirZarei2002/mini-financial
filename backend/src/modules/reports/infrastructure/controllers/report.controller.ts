import { Controller, Get, Query } from '@nestjs/common';
import { UserId } from '@common/decorators/current-user.decorator';
import {
  GetDashboardUseCase,
  GetMonthlyReportUseCase,
  GetPeriodReportUseCase,
  MonthQueryDto,
  PeriodQueryDto,
} from '@modules/reports/application';

@Controller()
export class ReportController {
  constructor(
    private readonly getPeriodReportUseCase: GetPeriodReportUseCase,
    private readonly getMonthlyReportUseCase: GetMonthlyReportUseCase,
    private readonly getDashboardUseCase: GetDashboardUseCase,
  ) {}

  @Get('reports')
  async period(@UserId() userId: number, @Query() q: PeriodQueryDto) {
    const report = await this.getPeriodReportUseCase.execute(
      userId,
      q.from,
      q.to,
    );
    return report.generate();
  }

  @Get('reports/monthly')
  monthly(@UserId() userId: number, @Query() q: MonthQueryDto) {
    return this.getMonthlyReportUseCase.execute(userId, q.month);
  }

  @Get('dashboard')
  dashboard(@UserId() userId: number) {
    return this.getDashboardUseCase.execute(userId);
  }
}
