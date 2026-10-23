import { SupabaseClient } from '@supabase/supabase-js';

export async function signInWithEmailAndPassword(
  client: Pick<SupabaseClient, 'auth'>,
  email: string,
  password: string,
) {
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}
