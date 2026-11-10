import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseWeeklyLeaderboardFunctions } from '../src/data/SupabaseWeeklyLeaderboardFunctions';

describe('SupabaseWeeklyLeaderboardFunctions', () => {
  it('invokes the weekly leaderboard Edge Function and returns its entries', async () => {
    const entries = [{ rank: 1, display_name: 'Ada', weekly_points: 500 }];
    const invoke = jest.fn().mockResolvedValue({ data: { entries }, error: null });
    const client = { functions: { invoke } } as unknown as SupabaseClient;

    await expect(new SupabaseWeeklyLeaderboardFunctions(client).load()).resolves.toEqual(entries);
    expect(invoke).toHaveBeenCalledWith('get-weekly-leaderboard', { method: 'GET' });
  });

  it('throws Edge Function errors', async () => {
    const error = new Error('Leaderboard failed.');
    const client = {
      functions: { invoke: jest.fn().mockResolvedValue({ data: null, error }) },
    } as unknown as SupabaseClient;

    await expect(new SupabaseWeeklyLeaderboardFunctions(client).load()).rejects.toBe(error);
  });
});
