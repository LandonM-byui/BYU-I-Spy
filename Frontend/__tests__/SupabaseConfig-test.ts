import { getSupabaseConfig } from '../src/data/supabaseConfig';

require('@expo/env').loadProjectEnv(process.cwd(), { silent: true });

describe('getSupabaseConfig', () => {
  it('requires the public project URL and publishable key', () => {
    expect(() => getSupabaseConfig({})).toThrow(
      'Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in Frontend/.env.',
    );
  });

  it('returns the configured public project URL and publishable key', () => {
    expect(
      getSupabaseConfig({
        EXPO_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
        EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'test-publishable-key',
      }),
    ).toEqual({
      url: 'https://example.supabase.co',
      publishableKey: 'test-publishable-key',
    });
  });

  it('has the app Supabase credentials configured', () => {
    expect(getSupabaseConfig(process.env)).toEqual({
      url: process.env.EXPO_PUBLIC_SUPABASE_URL,
      publishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    });
  });
});
