export type AuthAccount = {
  id: string;
  username?: string;
  displayName?: string;
};

export type SignUpDetails = {
  email: string;
  password: string;
  username: string;
  displayName: string;
};

export type SignUpResult = {
  account: AuthAccount;
  hasSession: boolean;
};

export interface AuthRepository {
  getCurrentAccount(): Promise<AuthAccount | null>;
  signIn(email: string, password: string): Promise<AuthAccount>;
  signUp(details: SignUpDetails): Promise<SignUpResult>;
  ensureProfile(account: AuthAccount): Promise<void>;
  signOut(): Promise<void>;
}
