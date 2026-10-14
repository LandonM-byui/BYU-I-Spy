export type SupabaseEnvironment = Record<string, string | undefined>;

export type SupabaseConfig = {
  url: string;
  publishableKey: string;
};

export function getSupabaseConfig(environment: SupabaseEnvironment): SupabaseConfig {
  const url = environment.EXPO_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = environment.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !publishableKey) {
    throw new Error(
      'Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in Frontend/.env.',
    );
  }

  return { url, publishableKey };
}
