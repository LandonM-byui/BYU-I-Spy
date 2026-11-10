import { SupabaseClient } from '@supabase/supabase-js';
import type { WeeklyLeaderboardEntry, WeeklyLeaderboardSource } from '../domain/WeeklyLeaderboard';

type WeeklyLeaderboardResponse = { entries: WeeklyLeaderboardEntry[] };

export class SupabaseWeeklyLeaderboardFunctions implements WeeklyLeaderboardSource {
  private readonly client: Pick<SupabaseClient, 'functions'>;

  constructor(client: Pick<SupabaseClient, 'functions'>) {
    this.client = client;
  }

  async load(): Promise<WeeklyLeaderboardEntry[]> {
    const { data, error } = await this.client.functions.invoke<WeeklyLeaderboardResponse>(
      'get-weekly-leaderboard',
      { method: 'GET' },
    );
    if (error) throw error;
    if (!data || !Array.isArray(data.entries)) {
      throw new Error('The weekly leaderboard response was invalid.');
    }
    return data.entries;
  }
}
