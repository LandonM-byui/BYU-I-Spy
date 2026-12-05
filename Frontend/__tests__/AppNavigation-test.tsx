import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { supabase } from '../src/data/supabase';
import App from '../App';

jest.mock('expo-navigation-bar', () => ({
  setVisibilityAsync: jest.fn(),
}));

jest.mock('../src/data/supabase', () => ({
  ...(() => {
    if (typeof globalThis.localStorage === 'undefined') {
      const values = new Map<string, string>();
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: {
          getItem: (key: string) => values.get(key) ?? null,
          setItem: (key: string, value: string) => values.set(key, value),
          removeItem: (key: string) => values.delete(key),
        },
      });
    }
    return {};
  })(),
  supabase: {
    functions: { invoke: jest.fn() },
    auth: { signInWithPassword: jest.fn(), signUp: jest.fn(), signOut: jest.fn(), getSession: jest.fn(), getUser: jest.fn() },
    from: jest.fn((table: string) => ({
      select: jest.fn((columns: string) => table === 'profile'
        ? {
          eq: jest.fn(() => ({
            maybeSingle: jest.fn().mockResolvedValue({
              data: { display_name: 'Ada Lovelace', username: 'ada', weekly_points: 250, all_time_points: 1_250 },
              error: null,
            }),
          })),
        }
        : Promise.resolve({
          data: [
            { landmark_location_id: 1, name: 'Library', photo_path: 'library.jpg', latitude: 43, longitude: -111 },
            { landmark_location_id: 2, name: 'Garden', photo_path: 'garden.jpg', latitude: 43, longitude: -111 },
            { landmark_location_id: 3, name: 'Museum', photo_path: 'museum.jpg', latitude: 43, longitude: -111 },
          ],
          error: null,
        })),
    })),
    storage: { from: jest.fn(() => ({ createSignedUrl: jest.fn(async (path: string) => ({ data: { signedUrl: path }, error: null })) })) },
  },
}));

jest.mock('../src/data/ExpoDailyFindCamera', () => ({
  ExpoDailyFindCamera: jest.fn().mockImplementation(() => ({
    capturePhoto: jest.fn().mockResolvedValue({ status: 'captured', uri: 'file:///photo.jpg', latitude: 43, longitude: -111 }),
  })),
}));

describe('App screen navigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const user = { id: 'profile-1', user_metadata: { username: 'ada', display_name: 'Ada Lovelace' } };
    localStorage.removeItem('byu-i-spy.finding-journey');
    localStorage.removeItem('byu-i-spy.finding-journey:profile-1');
    jest.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: null }, error: null } as never);
    jest.mocked(supabase.auth.signInWithPassword).mockResolvedValue({ data: { session: { user }, user }, error: null } as never);
    jest.mocked(supabase.auth.signOut).mockResolvedValue({ error: null } as never);
    jest.mocked(supabase.auth.getUser).mockResolvedValue({ data: { user: { id: 'profile-1' } }, error: null } as never);
    jest.mocked(supabase.functions.invoke).mockResolvedValue({
      data: {
        challenge: { challenge_id: 'challenge-1', title: 'Picture of thing', instructions: 'Find this', photo_url: 'https://example.com/item.jpg' },
        attempt: { started_at: '2026-10-23T12:00:00Z', completed_at: null, verification_status: 'pending', points_earned: 0, seconds_remaining: 5_400 },
      },
      error: null,
    } as never);
  });

  it('signs in with email and password before showing the landing screen', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByLabelText, findByRole } = await render(<App />);
    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    expect(await getByRole('button', { name: 'Daily Find' })).toBeTruthy();
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({ email: 'user@example.com', password: 'secret' });
    expect(supabase.functions.invoke).not.toHaveBeenCalledWith('get-landmarks');
  });

  it('loads past Daily Finds after sign-in when the user opens Explore', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByLabelText } = await render(<App />);
    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(getByRole('button', { name: 'Explore' }));
    await fireEvent.press(getByRole('button', { name: 'Past daily finds' }));

    await waitFor(() => expect(supabase.functions.invoke).toHaveBeenCalledWith('get-landmarks'));
  });

  it('opens the landing screen when Supabase restores a persisted session', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    jest.mocked(supabase.auth.getSession).mockResolvedValue({
      data: {
        session: {
          user: { id: 'profile-1', user_metadata: { username: 'ada', display_name: 'Ada Lovelace' } },
        },
      },
      error: null,
    } as never);

    const { findByRole } = await render(<App />);
    expect(await findByRole('button', { name: 'Daily Find' })).toBeTruthy();
  });

  it('signs out from the profile screen and returns to the login form', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByLabelText, findByRole } = await render(<App />);
    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(getByRole('button', { name: 'Profile' }));
    await fireEvent.press(getByRole('button', { name: 'Log Out' }));

    expect(await findByRole('button', { name: 'Log In' })).toBeTruthy();
    expect(supabase.auth.signOut).toHaveBeenCalledTimes(1);
  });

  it('loads fresh profile data each time the profile screen opens', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByText, getByLabelText } = await render(<App />);

    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(getByRole('button', { name: 'Profile' }));
    expect(await getByText('Ada Lovelace')).toBeTruthy();
    expect(getByText('ada')).toBeTruthy();
    expect(getByText('Current Points: 250')).toBeTruthy();
    expect(getByText('Overall Score: 1250')).toBeTruthy();
    expect(supabase.auth.getUser).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    expect(getByRole('button', { name: 'Daily Find' })).toBeTruthy();
    await fireEvent.press(getByRole('button', { name: 'Profile' }));
    await waitFor(() => expect(supabase.auth.getUser).toHaveBeenCalledTimes(2));
  });

  it('opens Daily Find from the Landing Screen', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByText, getByLabelText } = await render(<App />);

    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(getByRole('button', { name: 'Daily Find' }));

    expect(getByText('Picture of thing')).toBeTruthy();
    expect(getByRole('button', { name: 'Open camera' })).toBeTruthy();
    await waitFor(() => expect(supabase.functions.invoke).toHaveBeenCalledWith('start-daily-challenge'));
  });

  it('sends captured coordinates to the check challenge function', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByLabelText, findByText } = await render(<App />);
    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(getByRole('button', { name: 'Daily Find' }));
    await findByText('Picture of thing');
    await fireEvent.press(getByRole('button', { name: 'Open camera' }));
    await waitFor(() => expect(supabase.functions.invoke).toHaveBeenCalledWith('check-daily-challenge', {
      body: { latitude: 43, longitude: -111 },
    }));
  });

  it('resumes the active Finding Journey after leaving the screen', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByText, getByLabelText, queryByLabelText } = await render(<App />);

    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(getByRole('button', { name: 'Finding Journey' }));
    await fireEvent.changeText(getByLabelText('Number of finds'), '3');
    await fireEvent.press(getByRole('button', { name: 'Create Journey' }));
    expect(getByLabelText('Find 3')).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    await fireEvent.press(getByRole('button', { name: 'Finding Journey' }));

    expect(getByLabelText('Find 3')).toBeTruthy();
    expect(queryByLabelText('Number of finds')).toBeNull();
  }, 15000);

  it('keeps Finding Journey progress separate when accounts switch on one device', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    localStorage.removeItem('byu-i-spy.finding-journey:account-a');
    localStorage.removeItem('byu-i-spy.finding-journey:account-b');
    jest.mocked(supabase.auth.signInWithPassword).mockImplementation(async (credentials) => {
      const id = 'email' in credentials && credentials.email === 'a@example.com' ? 'account-a' : 'account-b';
      return { data: { session: { user: { id, user_metadata: { username: id, display_name: id } } }, user: { id, user_metadata: { username: id, display_name: id } } }, error: null } as never;
    });
    const { getByRole, getByLabelText, findByLabelText, queryByLabelText, findByRole } = await render(<App />);

    await fireEvent.changeText(getByLabelText('Email'), 'a@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(await findByRole('button', { name: 'Finding Journey' }));
    await fireEvent.press(await findByRole('button', { name: 'Choose 1 find' }));
    await fireEvent.press(await findByRole('button', { name: 'Create Journey' }));
    expect(await findByLabelText('Find 1')).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: 'Profile' }));
    await fireEvent.press(await findByRole('button', { name: 'Log Out' }));
    await fireEvent.changeText(getByLabelText('Email'), 'b@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(await findByRole('button', { name: 'Finding Journey' }));
    expect(await findByLabelText('Number of finds')).toBeTruthy();
    await fireEvent.press(await findByRole('button', { name: 'Choose 2 finds' }));
    await fireEvent.press(await findByRole('button', { name: 'Create Journey' }));
    expect(await findByLabelText('Find 2')).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: 'Profile' }));
    await fireEvent.press(await findByRole('button', { name: 'Log Out' }));
    await fireEvent.changeText(getByLabelText('Email'), 'a@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(await findByRole('button', { name: 'Finding Journey' }));
    expect(await findByLabelText('Find 1')).toBeTruthy();
    expect(queryByLabelText('Number of finds')).toBeNull();
  }, 15000);
});
