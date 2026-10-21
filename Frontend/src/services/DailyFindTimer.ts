export class DailyFindTimer {
  private startedAt: number | null = null;
  private stoppedAt: number | null = null;

  constructor(private readonly now: () => number = Date.now) {}

  start(): void {
    this.startedAt = this.now();
    this.stoppedAt = null;
  }

  getElapsedSeconds(): number {
    if (this.startedAt === null) {
      return 0;
    }

    const end = this.stoppedAt ?? this.now();
    return Math.floor((end - this.startedAt) / 1000);
  }

  stop(): number {
    if (this.startedAt !== null && this.stoppedAt === null) {
      this.stoppedAt = this.now();
    }

    return this.getElapsedSeconds();
  }

  static format(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
  }
}
