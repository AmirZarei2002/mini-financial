import { Injectable } from '@nestjs/common';
import { monthRange } from '@common/utils/date.util';
import { ClockService } from '@shared/services/clock.service';
import { GetPeriodReportUseCase } from './get-period-report.usecase';

/** UC10 View Monthly Report (FR9). `month` is YYYY-MM, default the current month. */
@Injectable()
export class GetMonthlyReportUseCase {
  constructor(
    private readonly getPeriodReport: GetPeriodReportUseCase,
    private readonly clock: ClockService,
  ) {}

  async execute(userId: number, month?: string) {
    const selected = month ?? this.clock.today().slice(0, 7);
    const { from, to } = monthRange(selected);
    const report = await this.getPeriodReport.execute(userId, from, to);
    return { month: selected, ...report.generate() };
  }
}
