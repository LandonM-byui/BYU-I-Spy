import type {
  WeeklyLeaderboardProfile,
  WeeklyLeaderboardRepository,
} from './weeklyLeaderboard.ts';

type DatabaseError = { message: string };
type QueryResult<T> = { data: T | null; error: DatabaseError | null; count?: number | null };

interface QueryBuilder<T> extends PromiseLike<QueryResult<T>> {
  select(columns: string, options?: { count?: 'exact'; head?: boolean }): QueryBuilder<T>;
  order(column: string, options?: { ascending?: boolean }): QueryBuilder<T>;
  limit(count: number): QueryBuilder<T>;
  gte(column: string, value: number): QueryBuilder<T>;
  gt(column: string, value: number): QueryBuilder<T>;
  eq(column: string, value: string): QueryBuilder<T>;
  maybeSingle(): Promise<QueryResult<Record<string, unknown>>>;
}

export interface SupabaseWeeklyLeaderboardClient {
  from(table: 'profile'): QueryBuilder<Record<string, unknown>[]>;
}

function toProfile(row: Record<string, unknown>): WeeklyLeaderboardProfile {
  return {
    profile_id: String(row.profile_id),
    display_name: String(row.display_name),
    weekly_points: Number(row.weekly_points),
  };
}

export class SupabaseWeeklyLeaderboardRepository implements WeeklyLeaderboardRepository {
  private readonly supabase: SupabaseWeeklyLeaderboardClient;

  constructor(supabase: SupabaseWeeklyLeaderboardClient) {
    this.supabase = supabase;
  }

  async getTopProfiles(limit: number): Promise<WeeklyLeaderboardProfile[]> {
    const { data, error } = await this.supabase
      .from('profile')
      .select('profile_id, display_name, weekly_points')
      .order('weekly_points', { ascending: false })
      .order('profile_id', { ascending: true })
      .limit(limit);
    if (error) throw new Error(`Could not load top profiles: ${error.message}`);
    return (data ?? []).map(toProfile);
  }

  async getProfilesWithAtLeast(points: number): Promise<WeeklyLeaderboardProfile[]> {
    const { data, error } = await this.supabase
      .from('profile')
      .select('profile_id, display_name, weekly_points')
      .gte('weekly_points', points)
      .order('weekly_points', { ascending: false })
      .order('profile_id', { ascending: true });
    if (error) throw new Error(`Could not load profiles tied at the cutoff: ${error.message}`);
    return (data ?? []).map(toProfile);
  }

  async getProfileById(profileId: string): Promise<WeeklyLeaderboardProfile | null> {
    const { data, error } = await this.supabase
      .from('profile')
      .select('profile_id, display_name, weekly_points')
      .eq('profile_id', profileId)
      .maybeSingle();
    if (error) throw new Error(`Could not load the signed-in profile: ${error.message}`);
    return data ? toProfile(data) : null;
  }

  async countProfilesWithMorePoints(points: number): Promise<number> {
    const { count, error } = await this.supabase
      .from('profile')
      .select('profile_id', { count: 'exact', head: true })
      .gt('weekly_points', points);
    if (error) throw new Error(`Could not calculate leaderboard rank: ${error.message}`);
    return count ?? 0;
  }
}
