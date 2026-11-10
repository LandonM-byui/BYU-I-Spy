export type UserProfile = {
  displayName: string;
  username: string;
  weeklyPoints: number;
  allTimePoints: number;
};

export interface UserProfileRepository {
  getCurrentProfile(): Promise<UserProfile | null>;
}

export interface CurrentProfileReader {
  loadCurrentProfile(): Promise<UserProfile | null>;
}
