import { WeeklyLeaderboardService } from '../src/services/WeeklyLeaderboardService';

describe('WeeklyLeaderboardService', () => {
  it('formats only real returned entries without placeholder rows', async () => {
    const source = {
      load: jest.fn().mockResolvedValue([
        { rank: 1, display_name: 'Ada', weekly_points: 500 },
        { rank: 2, display_name: 'Lin', weekly_points: 400 },
      ]),
    };

    const rows = await new WeeklyLeaderboardService(source).loadRows();

    expect(rows).toEqual([
      { rank: '1', displayName: 'Ada', weeklyPoints: '500' },
      { rank: '2', displayName: 'Lin', weeklyPoints: '400' },
    ]);
    expect(source.load).toHaveBeenCalledTimes(1);
  });

  it('keeps additional entries when a tie at the tenth place expands the result', async () => {
    const entries = Array.from({ length: 12 }, (_, index) => ({
      rank: index < 9 ? index + 1 : 10,
      display_name: `Player ${index + 1}`,
      weekly_points: 100 - index,
    }));
    const service = new WeeklyLeaderboardService({ load: async () => entries });

    await expect(service.loadRows()).resolves.toHaveLength(12);
  });

  it('propagates load errors so the screen can show retry feedback', async () => {
    const error = new Error('Leaderboard unavailable.');
    const service = new WeeklyLeaderboardService({ load: async () => { throw error; } });

    await expect(service.loadRows()).rejects.toBe(error);
  });
});
