import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseUserProfileRepository } from '../src/data/SupabaseUserProfileRepository';

describe('SupabaseUserProfileRepository', () => {
  it('loads and maps the authenticated user profile and point totals', async () => {
    const maybeSingle = jest.fn().mockResolvedValue({
      data: {
        display_name: 'Ada Lovelace',
        username: 'ada',
        weekly_points: 250,
        all_time_points: 1_250,
      },
      error: null,
    });
    const eq = jest.fn().mockReturnValue({ maybeSingle });
    const select = jest.fn().mockReturnValue({ eq });
    const from = jest.fn().mockReturnValue({ select });
    const getUser = jest.fn().mockResolvedValue({ data: { user: { id: 'profile-1' } }, error: null });
    const client = { auth: { getUser }, from } as unknown as SupabaseClient;

    await expect(new SupabaseUserProfileRepository(client).getCurrentProfile()).resolves.toEqual({
      displayName: 'Ada Lovelace',
      username: 'ada',
      weeklyPoints: 250,
      allTimePoints: 1_250,
    });
    expect(getUser).toHaveBeenCalledTimes(1);
    expect(from).toHaveBeenCalledWith('profile');
    expect(select).toHaveBeenCalledWith('display_name, username, weekly_points, all_time_points');
    expect(eq).toHaveBeenCalledWith('profile_id', 'profile-1');
  });

  it('does not query a profile when there is no signed-in user', async () => {
    const from = jest.fn();
    const client = {
      auth: { getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }) },
      from,
    } as unknown as SupabaseClient;

    await expect(new SupabaseUserProfileRepository(client).getCurrentProfile()).resolves.toBeNull();
    expect(from).not.toHaveBeenCalled();
  });

  it('propagates authentication lookup errors', async () => {
    const error = new Error('Session unavailable.');
    const client = {
      auth: { getUser: jest.fn().mockResolvedValue({ data: { user: null }, error }) },
      from: jest.fn(),
    } as unknown as SupabaseClient;

    await expect(new SupabaseUserProfileRepository(client).getCurrentProfile()).rejects.toBe(error);
  });
});
