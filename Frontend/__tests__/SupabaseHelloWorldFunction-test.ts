import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseHelloWorldFunction } from '../src/data/SupabaseHelloWorldFunction';

describe('SupabaseHelloWorldFunction', () => {
  it('invokes the helloworld Edge Function and returns its data', async () => {
    const invoke = jest.fn().mockResolvedValue({ data: { message: 'Hello world' }, error: null });
    const client = { functions: { invoke } } as unknown as SupabaseClient;

    await expect(new SupabaseHelloWorldFunction(client).invoke()).resolves.toEqual({
      message: 'Hello world',
    });
    expect(invoke).toHaveBeenCalledWith('new-hello-world', {
      body: { name: 'Landon' },
    });
  });

  it('throws the Supabase error when the Edge Function request fails', async () => {
    const error = new Error('Edge Function request failed');
    const invoke = jest.fn().mockResolvedValue({ data: null, error });
    const client = { functions: { invoke } } as unknown as SupabaseClient;

    await expect(new SupabaseHelloWorldFunction(client).invoke()).rejects.toBe(error);
  });
});
