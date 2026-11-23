import { SupabaseAuthRepository } from '../src/data/SupabaseAuthRepository';

const account = {
  id: 'profile-1',
  email: 'ada@example.com',
  user_metadata: { username: 'ada', display_name: 'Ada Lovelace' },
};

describe('SupabaseAuthRepository', () => {
  it('loads the persisted account from the Supabase session', async () => {
    const getSession = jest.fn().mockResolvedValue({ data: { session: { user: account } }, error: null });
    const repository = new SupabaseAuthRepository({ auth: { getSession } } as never);

    await expect(repository.getCurrentAccount()).resolves.toEqual({
      id: 'profile-1',
      username: 'ada',
      displayName: 'Ada Lovelace',
    });
  });

  it('sends sign-up details and profile metadata to Supabase Auth', async () => {
    const signUp = jest.fn().mockResolvedValue({ data: { user: account, session: { user: account } }, error: null });
    const repository = new SupabaseAuthRepository({ auth: { signUp } } as never);

    await expect(repository.signUp({
      email: 'ada@example.com',
      password: 'secret',
      username: 'ada',
      displayName: 'Ada Lovelace',
    })).resolves.toEqual({
      account: { id: 'profile-1', username: 'ada', displayName: 'Ada Lovelace' },
      hasSession: true,
    });
    expect(signUp).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: 'secret',
      options: { data: { username: 'ada', display_name: 'Ada Lovelace' } },
    });
  });

  it('inserts a profile only when one does not already exist', async () => {
    const maybeSingle = jest.fn().mockResolvedValue({ data: null, error: null });
    const insert = jest.fn().mockResolvedValue({ error: null });
    const from = jest.fn(() => ({
      select: jest.fn(() => ({ eq: jest.fn(() => ({ maybeSingle })) })),
      insert,
    }));
    const repository = new SupabaseAuthRepository({ from } as never);

    await repository.ensureProfile({ id: 'profile-1', username: 'ada', displayName: 'Ada Lovelace' });
    expect(insert).toHaveBeenCalledWith({
      profile_id: 'profile-1',
      username: 'ada',
      display_name: 'Ada Lovelace',
    });
  });

  it('uses Supabase Auth to sign out', async () => {
    const signOut = jest.fn().mockResolvedValue({ error: null });
    const repository = new SupabaseAuthRepository({ auth: { signOut } } as never);

    await expect(repository.signOut()).resolves.toBeUndefined();
    expect(signOut).toHaveBeenCalledTimes(1);
  });
});
