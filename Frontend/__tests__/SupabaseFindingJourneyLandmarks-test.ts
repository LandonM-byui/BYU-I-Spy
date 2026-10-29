import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseFindingJourneyLandmarks } from '../src/data/SupabaseFindingJourneyLandmarks';

describe('SupabaseFindingJourneyLandmarks', () => {
  it('loads landmarks with signed photo URLs and their verification coordinates', async () => {
    const landmarks = [
      { landmark_location_id: 1, name: 'Library', photo_path: 'library.jpg', latitude: 43, longitude: -111 },
      { landmark_location_id: 2, name: 'Garden', photo_path: 'garden.jpg', latitude: 44, longitude: -112 },
      { landmark_location_id: 3, name: 'Museum', photo_path: 'museum.jpg', latitude: 45, longitude: -113 },
    ];
    const select = jest.fn().mockResolvedValue({ data: landmarks, error: null });
    const createSignedUrl = jest.fn(async (path: string) => ({ data: { signedUrl: `signed:${path}` }, error: null }));
    const client = {
      from: jest.fn(() => ({ select })),
      storage: { from: jest.fn(() => ({ createSignedUrl })) },
    } as unknown as SupabaseClient;
    const repository = new SupabaseFindingJourneyLandmarks(client);

    const result = await repository.loadAll();

    expect(result).toEqual([
      { id: 1, name: 'Library', photoUrl: 'signed:library.jpg', latitude: 43, longitude: -111 },
      { id: 2, name: 'Garden', photoUrl: 'signed:garden.jpg', latitude: 44, longitude: -112 },
      { id: 3, name: 'Museum', photoUrl: 'signed:museum.jpg', latitude: 45, longitude: -113 },
    ]);
    expect(client.storage.from).toHaveBeenCalledWith('landmark-photos');
    expect(createSignedUrl).toHaveBeenCalledWith('library.jpg', 14_400);
  });

  it('throws landmark query errors', async () => {
    const error = new Error('query failed');
    const select = jest.fn().mockResolvedValue({ data: null, error });
    const client = {
      from: jest.fn(() => ({ select })),
      storage: { from: jest.fn(() => ({ createSignedUrl: jest.fn() })) },
    } as unknown as SupabaseClient;

    await expect(new SupabaseFindingJourneyLandmarks(client).loadAll()).rejects.toBe(error);
  });
});
