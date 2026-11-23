import { AuthService } from '../src/services/AuthService';

describe('AuthService', () => {
  const account = {
    id: 'profile-1',
    username: 'ada',
    displayName: 'Ada Lovelace',
  };

  it('restores an existing session and ensures its profile exists', async () => {
    const repository = {
      getCurrentAccount: jest.fn().mockResolvedValue(account),
      ensureProfile: jest.fn().mockResolvedValue(undefined),
    };

    await expect(new AuthService(repository as never).restoreSession()).resolves.toEqual(account);
    expect(repository.ensureProfile).toHaveBeenCalledWith(account);
  });

  it('signs in and ensures the signed-in account has a profile', async () => {
    const repository = {
      signIn: jest.fn().mockResolvedValue(account),
      ensureProfile: jest.fn().mockResolvedValue(undefined),
    };

    await expect(new AuthService(repository as never).signIn('ada@example.com', 'secret')).resolves.toEqual(account);
    expect(repository.signIn).toHaveBeenCalledWith('ada@example.com', 'secret');
    expect(repository.ensureProfile).toHaveBeenCalledWith(account);
  });

  it('creates an account with the requested profile information', async () => {
    const repository = {
      signUp: jest.fn().mockResolvedValue({ account, hasSession: true }),
      ensureProfile: jest.fn().mockResolvedValue(undefined),
    };

    await expect(new AuthService(repository as never).signUp({
      email: 'ada@example.com',
      password: 'secret',
      username: 'ada',
      displayName: 'Ada Lovelace',
    })).resolves.toEqual({ account, hasSession: true });
    expect(repository.ensureProfile).toHaveBeenCalledWith(account);
  });

  it('does not try to create a profile until an email-confirmation account has a session', async () => {
    const repository = {
      signUp: jest.fn().mockResolvedValue({ account, hasSession: false }),
      ensureProfile: jest.fn(),
    };

    await expect(new AuthService(repository as never).signUp({
      email: 'ada@example.com',
      password: 'secret',
      username: 'ada',
      displayName: 'Ada Lovelace',
    })).resolves.toEqual({ account, hasSession: false });
    expect(repository.ensureProfile).not.toHaveBeenCalled();
  });

  it('signs out through the repository', async () => {
    const repository = { signOut: jest.fn().mockResolvedValue(undefined) };

    await expect(new AuthService(repository as never).signOut()).resolves.toBeUndefined();
    expect(repository.signOut).toHaveBeenCalledTimes(1);
  });
});
