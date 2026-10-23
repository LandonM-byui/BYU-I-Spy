import { SupabaseDailyChallengeFunctions } from '../src/data/SupabaseDailyChallengeFunctions';
import { SupabaseClient } from '@supabase/supabase-js';

describe('SupabaseDailyChallengeFunctions', () => {
  const startedChallenge = {
    challenge: { challenge_id: 'challenge-1', title: 'Find the library', instructions: 'Stand by the entrance', photo_url: 'https://example.com/library.jpg' },
    attempt: { started_at: '2026-10-23T12:00:00Z', completed_at: null, verification_status: 'pending', points_earned: 0, seconds_remaining: 5_200 },
  };

  it('starts a daily challenge and returns the prompt', async () => {
    const invoke = jest.fn().mockResolvedValue({ data: startedChallenge, error: null });
    const client = { functions: { invoke } } as unknown as SupabaseClient;
    await expect(new SupabaseDailyChallengeFunctions(client).start()).resolves.toEqual(startedChallenge);
    expect(invoke).toHaveBeenCalledWith('start-daily-challenge');
  });

  it('checks coordinates and returns the result', async () => {
    const response = { points: 5, success: true, distance_meters: 12 };
    const invoke = jest.fn().mockResolvedValue({ data: response, error: null });
    const client = { functions: { invoke } } as unknown as SupabaseClient;
    await expect(new SupabaseDailyChallengeFunctions(client).check({ latitude: 43, longitude: -111 })).resolves.toEqual(response);
    expect(invoke).toHaveBeenCalledWith('check-daily-challenge', { body: { latitude: 43, longitude: -111 } });
  });

  it('throws edge function errors', async () => {
    const error = new Error('failed');
    const client = { functions: { invoke: jest.fn().mockResolvedValue({ data: null, error }) } } as unknown as SupabaseClient;
    await expect(new SupabaseDailyChallengeFunctions(client).start()).rejects.toBe(error);
  });
});
