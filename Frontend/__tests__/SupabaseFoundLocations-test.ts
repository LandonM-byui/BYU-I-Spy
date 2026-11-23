import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseFoundLocations } from '../src/data/SupabaseFoundLocations';

describe('SupabaseFoundLocations', () => {
  it('loads the signed-in user’s found locations from get-landmarks', async () => {
    const landmarks = [{ id: 7, name: 'Library', description: null, photo_url: 'https://example.com/library.jpg' }];
    const invoke = jest.fn().mockResolvedValue({ data: { landmarks }, error: null });
    const repository = new SupabaseFoundLocations({ functions: { invoke } } as unknown as SupabaseClient);

    await expect(repository.load()).resolves.toEqual([
      { id: 7, name: 'Library', description: null, photoUrl: 'https://example.com/library.jpg' },
    ]);
    expect(invoke).toHaveBeenCalledWith('get-landmarks');
  });

  it('throws function errors', async () => {
    const error = new Error('function failed');
    const invoke = jest.fn().mockResolvedValue({ data: null, error });
    const repository = new SupabaseFoundLocations({ functions: { invoke } } as unknown as SupabaseClient);

    await expect(repository.load()).rejects.toBe(error);
  });
});
