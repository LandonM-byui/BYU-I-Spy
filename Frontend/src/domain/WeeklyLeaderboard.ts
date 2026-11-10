export type WeeklyLeaderboardEntry = {
  rank: number;
  display_name: string;
  weekly_points: number;
};

export interface WeeklyLeaderboardSource {
  load(): Promise<WeeklyLeaderboardEntry[]>;
}

export type WeeklyLeaderboardRow = {
  rank: string;
  displayName: string;
  weeklyPoints: string;
};

export interface WeeklyLeaderboardReader {
  loadRows(): Promise<WeeklyLeaderboardRow[]>;
}
