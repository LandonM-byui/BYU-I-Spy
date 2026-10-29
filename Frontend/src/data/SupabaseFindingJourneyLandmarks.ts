import { SupabaseClient } from '@supabase/supabase-js';
import { FindingJourneyLandmark } from '../domain/FindingJourney';

type LandmarkRow = {
  landmark_location_id: number;
  name: string;
  photo_path: string | null;
  latitude: number;
  longitude: number;
};

export class SupabaseFindingJourneyLandmarks {
  constructor(private readonly client: Pick<SupabaseClient, 'from' | 'storage'>) {}

  async loadAll(): Promise<FindingJourneyLandmark[]> {
    const { data, error } = await this.client
      .from('landmark_location')
      .select('landmark_location_id, name, photo_path, latitude, longitude');
    if (error) throw error;

    const landmarks = (data ?? []) as unknown as LandmarkRow[];
    return Promise.all(landmarks.map(async (landmark) => {
      let photoUrl: string | null = null;
      if (landmark.photo_path) {
        const { data: photo, error: photoError } = await this.client.storage
          .from('landmark-photos')
          .createSignedUrl(landmark.photo_path, 14_400);
        if (photoError) throw photoError;
        photoUrl = photo.signedUrl;
      }
      return {
        id: landmark.landmark_location_id,
        name: landmark.name,
        photoUrl,
        latitude: Number(landmark.latitude),
        longitude: Number(landmark.longitude),
      };
    }));
  }
}
