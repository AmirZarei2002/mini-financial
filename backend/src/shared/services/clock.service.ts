import { Injectable } from '@nestjs/common';

/** Where "now" comes from. Tests replace it with a fixed date (GRASP Protected Variations). */
@Injectable()
export class ClockService {
  private fixedNow?: string;

  /** Freeze time, e.g. `clock.setNow('2026-11-10T12:00:00Z')` in tests. */
  setNow(isoDate?: string): void {
    this.fixedNow = isoDate;
  }

  now(): Date {
    return this.fixedNow ? new Date(this.fixedNow) : new Date();
  }

  today(): string {
    return this.now().toISOString().slice(0, 10);
  }

  /** SQLite-friendly UTC timestamp, e.g. 2026-11-10 12:00:00 */
  timestamp(offsetMs = 0): string {
    return new Date(this.now().getTime() + offsetMs)
      .toISOString()
      .slice(0, 19)
      .replace('T', ' ');
  }
}
