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
    auth: { signInWithPassword: jest.fn() },
    from: jest.fn(() => ({
      select: jest.fn().mockResolvedValue({
        data: [
          { landmark_location_id: 1, name: 'Library', photo_path: 'library.jpg', latitude: 43, longitude: -111 },
          { landmark_location_id: 2, name: 'Garden', photo_path: 'garden.jpg', latitude: 43, longitude: -111 },
          { landmark_location_id: 3, name: 'Museum', photo_path: 'museum.jpg', latitude: 43, longitude: -111 },
        ],
        error: null,
      }),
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
    localStorage.removeItem('byu-i-spy.finding-journey');
    jest.mocked(supabase.auth.signInWithPassword).mockResolvedValue({ data: { session: {} }, error: null } as never);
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
    const { getByRole, getByLabelText } = await render(<App />);
    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    expect(await getByRole('button', { name: 'Daily Find' })).toBeTruthy();
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({ email: 'user@example.com', password: 'secret' });
  });

  it('opens Profile from the profile menu item and returns to Landing from Home', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByText, getByLabelText } = await render(<App />);

    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(getByRole('button', { name: 'Profile' }));
    expect(getByText('Current Points: —')).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    expect(getByRole('button', { name: 'Daily Find' })).toBeTruthy();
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
});
