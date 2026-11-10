import type {
  WeeklyLeaderboardReader,
  WeeklyLeaderboardRow,
  WeeklyLeaderboardSource,
} from '../domain/WeeklyLeaderboard';

const DISPLAYED_ROW_COUNT = 10;

export class WeeklyLeaderboardService implements WeeklyLeaderboardReader {
  private readonly source: WeeklyLeaderboardSource;

  constructor(source: WeeklyLeaderboardSource) {
    this.source = source;
  }

  async loadRows(): Promise<WeeklyLeaderboardRow[]> {
    const entries = await this.source.load();
    const rows = entries.map((entry) => ({
      rank: String(entry.rank),
      displayName: entry.display_name,
      weeklyPoints: String(entry.weekly_points),
    }));

    while (rows.length < DISPLAYED_ROW_COUNT) {
      rows.push({ rank: '_', displayName: '_', weeklyPoints: '_' });
    }

    return rows;
  }
}
