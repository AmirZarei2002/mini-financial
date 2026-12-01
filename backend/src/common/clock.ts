/** Where "now" comes from. Tests provide a fixed date (GRASP Protected Variations). */
export class Clock {
  constructor(private readonly fixedNow?: string) {}

  now(): Date {
    return this.fixedNow ? new Date(this.fixedNow) : new Date();
  }

  today(): string {
    return this.now().toISOString().slice(0, 10);
  }

  /** SQLite-friendly UTC timestamp, e.g. 2026-11-10 12:00:00 */
  timestamp(offsetMs = 0): string {
    return new Date(this.now().getTime() + offsetMs).toISOString().slice(0, 19).replace('T', ' ');
  }
}
