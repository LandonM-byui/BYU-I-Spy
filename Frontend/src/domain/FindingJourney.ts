export type FindingJourneyLandmark = {
  id: number;
  name: string;
  photoUrl: string | null;
  latitude: number;
  longitude: number;
};

export type FindingJourney = {
  finds: FindingJourneyLandmark[];
  startedAt: number;
  expiresAt: number;
  completedFindIds: number[];
  points: number;
  status: 'active' | 'completed' | 'timed-out';
};

export interface FindingJourneyRepository {
  load(): Promise<FindingJourney | null>;
  save(journey: FindingJourney): Promise<void>;
  clear(): Promise<void>;
}

export interface FindingJourneyLandmarkSource {
  loadAll(): Promise<FindingJourneyLandmark[]>;
}
