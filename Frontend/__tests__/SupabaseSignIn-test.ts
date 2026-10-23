import { signInWithEmailAndPassword } from '../src/data/SupabaseSignIn';

describe('signInWithEmailAndPassword', () => {
  it('uses Supabase email/password sign in', async () => {
    const signInWithPassword = jest.fn().mockResolvedValue({ data: { session: {} }, error: null });
    await expect(signInWithEmailAndPassword({ auth: { signInWithPassword } } as never, 'user@example.com', 'secret')).resolves.toEqual({ session: {} });
    expect(signInWithPassword).toHaveBeenCalledWith({ email: 'user@example.com', password: 'secret' });
  });

  it('surfaces authentication errors', async () => {
    const error = new Error('Invalid login credentials');
    const signInWithPassword = jest.fn().mockResolvedValue({ data: { session: null }, error });
    await expect(signInWithEmailAndPassword({ auth: { signInWithPassword } } as never, 'user@example.com', 'bad')).rejects.toBe(error);
  });
});
