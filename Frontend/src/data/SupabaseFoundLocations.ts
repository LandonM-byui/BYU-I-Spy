import { SupabaseClient } from '@supabase/supabase-js';

export type FoundLocation = {
  id: number;
  name: string;
  description: string | null;
  photoUrl: string | null;
};

export class SupabaseFoundLocations {
  private pendingOrLoadedLocations?: Promise<FoundLocation[]>;

  constructor(private readonly client: Pick<SupabaseClient, 'functions'>) {}

  load(): Promise<FoundLocation[]> {
    if (!this.pendingOrLoadedLocations) {
      this.pendingOrLoadedLocations = this.fetchLocations().catch((error) => {
        this.pendingOrLoadedLocations = undefined;
        throw error;
      });
    }
    return this.pendingOrLoadedLocations;
  }

  invalidate(): void {
    this.pendingOrLoadedLocations = undefined;
  }

  private async fetchLocations(): Promise<FoundLocation[]> {
    const { data, error } = await this.client.functions.invoke('get-landmarks');
    if (error) throw error;
    return ((data?.landmarks ?? []) as Array<{ id: number; name: string; description: string | null; photo_url: string | null }>).map((landmark) => ({
      id: landmark.id,
      name: landmark.name,
      description: landmark.description,
      photoUrl: landmark.photo_url,
    }));
  }
}
