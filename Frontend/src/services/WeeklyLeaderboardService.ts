import type {
  WeeklyLeaderboardReader,
  WeeklyLeaderboardRow,
  WeeklyLeaderboardSource,
} from '../domain/WeeklyLeaderboard';

export class WeeklyLeaderboardService implements WeeklyLeaderboardReader {
  private readonly source: WeeklyLeaderboardSource;

  constructor(source: WeeklyLeaderboardSource) {
    this.source = source;
  }

  async loadRows(): Promise<WeeklyLeaderboardRow[]> {
    const entries = await this.source.load();
    return entries.map((entry) => ({
      rank: String(entry.rank),
      displayName: entry.display_name,
      weeklyPoints: String(entry.weekly_points),
    }));
  }
}
