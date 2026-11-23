import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { AuthAccount, AuthRepository, SignUpDetails, SignUpResult } from '../domain/AuthRepository';

function toAuthAccount(user: User): AuthAccount {
  const username = typeof user.user_metadata.username === 'string' ? user.user_metadata.username : undefined;
  const displayName = typeof user.user_metadata.display_name === 'string' ? user.user_metadata.display_name : undefined;
  return { id: user.id, username, displayName };
}

export class SupabaseAuthRepository implements AuthRepository {
  constructor(private readonly client: Pick<SupabaseClient, 'auth' | 'from'>) {}

  async getCurrentAccount(): Promise<AuthAccount | null> {
    const { data, error } = await this.client.auth.getSession();
    if (error) throw error;
    return data.session ? toAuthAccount(data.session.user) : null;
  }

  async signIn(email: string, password: string): Promise<AuthAccount> {
    const { data, error } = await this.client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (!data.user) throw new Error('Supabase did not return a signed-in user.');
    return toAuthAccount(data.user);
  }

  async signUp(details: SignUpDetails): Promise<SignUpResult> {
    const { data, error } = await this.client.auth.signUp({
      email: details.email,
      password: details.password,
      options: {
        data: {
          username: details.username,
          display_name: details.displayName,
        },
      },
    });
    if (error) throw error;
    if (!data.user) throw new Error('Supabase did not return the new user.');

    return {
      account: toAuthAccount(data.user),
      hasSession: data.session !== null,
    };
  }

  async ensureProfile(account: AuthAccount): Promise<void> {
    const { data, error } = await this.client
      .from('profile')
      .select('profile_id')
      .eq('profile_id', account.id)
      .maybeSingle();
    if (error) throw error;
    if (data) return;

    if (!account.username || !account.displayName) {
      throw new Error('This account is missing the username or display name needed to create a profile.');
    }

    const { error: insertError } = await this.client.from('profile').insert({
      profile_id: account.id,
      username: account.username,
      display_name: account.displayName,
    });
    if (insertError) throw insertError;
  }

  async signOut(): Promise<void> {
    const { error } = await this.client.auth.signOut();
    if (error) throw error;
  }
}
