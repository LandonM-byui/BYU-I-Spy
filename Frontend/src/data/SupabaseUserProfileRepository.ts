import { SupabaseClient } from '@supabase/supabase-js';
import type { UserProfile, UserProfileRepository } from '../domain/UserProfile';

export class SupabaseUserProfileRepository implements UserProfileRepository {
  private readonly client: Pick<SupabaseClient, 'auth' | 'from'>;

  constructor(client: Pick<SupabaseClient, 'auth' | 'from'>) {
    this.client = client;
  }

  async getCurrentProfile(): Promise<UserProfile | null> {
    const { data: authData, error: authError } = await this.client.auth.getUser();
    if (authError) throw authError;
    if (!authData.user) return null;

    const { data, error } = await this.client
      .from('profile')
      .select('display_name, username, weekly_points, all_time_points')
      .eq('profile_id', authData.user.id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;

    return {
      displayName: String(data.display_name),
      username: String(data.username),
      weeklyPoints: Number(data.weekly_points),
      allTimePoints: Number(data.all_time_points),
    };
  }
}
