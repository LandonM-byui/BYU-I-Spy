import type { CurrentProfileReader, UserProfile, UserProfileRepository } from '../domain/UserProfile';

export class ProfileService implements CurrentProfileReader {
  private readonly repository: UserProfileRepository;

  constructor(repository: UserProfileRepository) {
    this.repository = repository;
  }

  loadCurrentProfile(): Promise<UserProfile | null> {
    return this.repository.getCurrentProfile();
  }
}
