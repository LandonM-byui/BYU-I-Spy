import type {
  ChallengeLandmark,
  DailyChallengeCreationRepository,
  NewDailyChallenge,
} from './challengeCreation.ts';

type DatabaseError = { code?: string; message: string };
type QueryResult<T> = {
  data: T | null;
  error: DatabaseError | null;
  count?: number | null;
};

interface QueryBuilder<T> extends PromiseLike<QueryResult<T>> {
  select(columns: string, options?: { count?: 'exact'; head?: boolean }): QueryBuilder<T>;
  eq(column: string, value: string): QueryBuilder<T>;
  order(column: string, options?: { ascending?: boolean }): QueryBuilder<T>;
  range(from: number, to: number): QueryBuilder<T>;
  maybeSingle(): Promise<QueryResult<T>>;
  insert(values: NewDailyChallenge): QueryBuilder<T>;
}

export interface SupabaseChallengeClient {
  from(table: 'challenge' | 'landmark_location'): QueryBuilder<Record<string, unknown>>;
}

export class SupabaseChallengeCreationRepository implements DailyChallengeCreationRepository {
  private readonly supabase: SupabaseChallengeClient;
  private readonly random: () => number;

  constructor(
    supabase: SupabaseChallengeClient,
    random: () => number = Math.random,
  ) {
    this.supabase = supabase;
    this.random = random;
  }

  async hasChallengeForDate(challengeDate: string): Promise<boolean> {
    const { data, error } = await this.supabase
      .from('challenge')
      .select('challenge_id')
      .eq('challenge_date', challengeDate)
      .maybeSingle();
    if (error) throw new Error(`Could not check for an existing challenge: ${error.message}`);
    return data !== null;
  }

  async getRandomLandmark(): Promise<ChallengeLandmark | null> {
    const { count, error: countError } = await this.supabase
      .from('landmark_location')
      .select('landmark_location_id', { count: 'exact', head: true });
    if (countError) throw new Error(`Could not count landmarks: ${countError.message}`);
    if (!count) return null;

    const offset = Math.floor(this.random() * count);
    const { data, error } = await this.supabase
      .from('landmark_location')
      .select('landmark_location_id, name')
      .order('landmark_location_id', { ascending: true })
      .range(offset, offset)
      .maybeSingle();
    if (error) throw new Error(`Could not select a random landmark: ${error.message}`);
    if (!data) return null;

    return {
      landmark_location_id: Number(data.landmark_location_id),
      name: String(data.name),
    };
  }

  async insertChallengeIfAbsent(challenge: NewDailyChallenge): Promise<boolean> {
    const { error } = await this.supabase.from('challenge').insert(challenge);
    if (error?.code === '23505') return false;
    if (error) throw new Error(`Could not create today's challenge: ${error.message}`);
    return true;
  }
}
