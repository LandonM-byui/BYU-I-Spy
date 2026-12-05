import { FindingJourney, FindingJourneyRepository } from '../domain/FindingJourney';

export interface StringStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const JOURNEY_STORAGE_KEY_PREFIX = 'byu-i-spy.finding-journey:';
const fallbackValues = new Map<string, string>();
const fallbackStorage: StringStorage = {
  getItem: (key) => fallbackValues.get(key) ?? null,
  setItem: (key, value) => { fallbackValues.set(key, value); },
  removeItem: (key) => { fallbackValues.delete(key); },
};

export class LocalFindingJourneyRepository implements FindingJourneyRepository {
  private readonly key: string;

  constructor(
    userId: string,
    private readonly storage: StringStorage = typeof globalThis.localStorage === 'undefined' ? fallbackStorage : globalThis.localStorage,
  ) {
    if (!userId) throw new Error('A signed-in user ID is required to access Finding Journey progress.');
    this.key = `${JOURNEY_STORAGE_KEY_PREFIX}${userId}`;
  }

  async load(): Promise<FindingJourney | null> {
    const serialized = this.storage.getItem(this.key);
    return serialized === null ? null : JSON.parse(serialized) as FindingJourney;
  }

  async save(journey: FindingJourney): Promise<void> {
    this.storage.setItem(this.key, JSON.stringify(journey));
  }

  async clear(): Promise<void> {
    this.storage.removeItem(this.key);
  }
}
