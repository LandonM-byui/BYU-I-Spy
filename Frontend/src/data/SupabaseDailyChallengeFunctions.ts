import { SupabaseClient } from '@supabase/supabase-js';
import { DailyChallenge, DailyChallengeCheck } from '../domain/DailyChallenge';

export class SupabaseDailyChallengeFunctions {
  constructor(private readonly client: Pick<SupabaseClient, 'functions'>) {}

  async start(): Promise<DailyChallenge> {
    const { data, error } = await this.client.functions.invoke('start-daily-challenge');
    if (error) throw error;
    return data as DailyChallenge;
  }

  async check(coordinates: { latitude: number; longitude: number }): Promise<DailyChallengeCheck> {
    const { data, error } = await this.client.functions.invoke('check-daily-challenge', { body: coordinates });
    if (error) throw error;
    return data as DailyChallengeCheck;
  }
}
