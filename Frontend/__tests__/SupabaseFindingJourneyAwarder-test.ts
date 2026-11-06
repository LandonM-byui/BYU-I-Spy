import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseFindingJourneyAwarder } from '../src/data/SupabaseFindingJourneyAwarder';

describe('SupabaseFindingJourneyAwarder', () => {
  it('sends the journey find and location to the authenticated edge function', async () => {
    const invoke = jest.fn().mockResolvedValue({ data: { awarded: true, points: 100 }, error: null });
    const client = { functions: { invoke } } as unknown as SupabaseClient;
    const awarder = new SupabaseFindingJourneyAwarder(client);

    await expect(awarder.award({
      journeyId: 'journey-1',
      landmarkLocationId: 42,
      coordinates: { latitude: 43, longitude: -111 },
    })).resolves.toEqual({ awarded: true, points: 100 });

    expect(invoke).toHaveBeenCalledWith('award-finding-journey', {
      body: {
        journey_id: 'journey-1',
        landmark_location_id: 42,
        latitude: 43,
        longitude: -111,
      },
    });
  });

  it('propagates edge function errors', async () => {
    const error = new Error('Award failed.');
    const client = {
      functions: { invoke: jest.fn().mockResolvedValue({ data: null, error }) },
    } as unknown as SupabaseClient;

    await expect(new SupabaseFindingJourneyAwarder(client).award({
      journeyId: 'journey-1',
      landmarkLocationId: 42,
      coordinates: { latitude: 43, longitude: -111 },
    })).rejects.toBe(error);
  });
});
