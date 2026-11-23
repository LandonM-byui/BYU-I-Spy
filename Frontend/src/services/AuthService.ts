import type { AuthAccount, AuthRepository, SignUpDetails, SignUpResult } from '../domain/AuthRepository';

export class AuthService {
  constructor(private readonly repository: AuthRepository) {}

  async restoreSession(): Promise<AuthAccount | null> {
    const account = await this.repository.getCurrentAccount();
    if (account) await this.repository.ensureProfile(account);
    return account;
  }

  async signIn(email: string, password: string): Promise<AuthAccount> {
    const account = await this.repository.signIn(email, password);
    await this.repository.ensureProfile(account);
    return account;
  }

  async signUp(details: SignUpDetails): Promise<SignUpResult> {
    const result = await this.repository.signUp(details);
    if (result.hasSession) await this.repository.ensureProfile(result.account);
    return result;
  }

  signOut(): Promise<void> {
    return this.repository.signOut();
  }
}
