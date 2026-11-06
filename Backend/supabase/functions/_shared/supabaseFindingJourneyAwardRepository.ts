import type {
  FindingJourneyAwardRepository,
  LandmarkCoordinates,
} from './findingJourneyAward.ts';

type SupabaseError = { code?: string; message: string };
type QueryResult<T> = { data: T | null; error: SupabaseError | null };

interface QueryBuilder extends PromiseLike<QueryResult<Record<string, unknown>>> {
  select(columns: string): QueryBuilder;
  eq(column: string, value: string | number): QueryBuilder;
  insert(values: Record<string, unknown>): QueryBuilder;
  maybeSingle(): Promise<QueryResult<Record<string, unknown>>>;
}

export interface SupabaseFindingJourneyAwardClient {
  from(table: 'landmark_location' | 'finding_journey_award'): QueryBuilder;
}

export class SupabaseFindingJourneyAwardRepository implements FindingJourneyAwardRepository {
  private readonly supabase: SupabaseFindingJourneyAwardClient;

  constructor(supabase: SupabaseFindingJourneyAwardClient) {
    this.supabase = supabase;
  }

  async getLandmarkCoordinates(landmarkLocationId: number): Promise<LandmarkCoordinates | null> {
    const { data, error } = await this.supabase
      .from('landmark_location')
      .select('landmark_location_id, latitude, longitude')
      .eq('landmark_location_id', landmarkLocationId)
      .maybeSingle();
    if (error) throw new Error(`Could not load the landmark: ${error.message}`);
    if (!data) return null;

    return {
      id: Number(data.landmark_location_id),
      latitude: Number(data.latitude),
      longitude: Number(data.longitude),
    };
  }

  async awardOnce(
    profileId: string,
    journeyId: string,
    landmarkLocationId: number,
    points: number,
  ): Promise<{ awarded: boolean; points: number }> {
    const { data, error } = await this.supabase
      .from('finding_journey_award')
      .insert({
        profile_id: profileId,
        journey_id: journeyId,
        landmark_location_id: landmarkLocationId,
        points_earned: points,
      })
      .select('points_earned')
      .maybeSingle();

    if (error?.code === '23505') {
      const existing = await this.supabase
        .from('finding_journey_award')
        .select('points_earned')
        .eq('profile_id', profileId)
        .eq('journey_id', journeyId)
        .eq('landmark_location_id', landmarkLocationId)
        .maybeSingle();
      if (existing.error) throw new Error(`Could not load the existing journey award: ${existing.error.message}`);
      if (!existing.data) throw new Error('The previous Finding Journey award could not be found.');
      return { awarded: false, points: Number(existing.data.points_earned) };
    }

    if (error) throw new Error(`Could not save Finding Journey points: ${error.message}`);
    if (!data) throw new Error('The Finding Journey award was not saved.');
    return { awarded: true, points: Number(data.points_earned) };
  }
}
