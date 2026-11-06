import { SupabaseClient } from '@supabase/supabase-js';
import {
  FindingJourneyAwardRequest,
  FindingJourneyAwardResult,
  FindingJourneyAwarder,
} from '../domain/FindingJourney';

export class SupabaseFindingJourneyAwarder implements FindingJourneyAwarder {
  constructor(private readonly client: Pick<SupabaseClient, 'functions'>) {}

  async award(request: FindingJourneyAwardRequest): Promise<FindingJourneyAwardResult> {
    const { data, error } = await this.client.functions.invoke('award-finding-journey', {
      body: {
        journey_id: request.journeyId,
        landmark_location_id: request.landmarkLocationId,
        latitude: request.coordinates.latitude,
        longitude: request.coordinates.longitude,
      },
    });
    if (error) throw error;
    return data as FindingJourneyAwardResult;
  }
}
