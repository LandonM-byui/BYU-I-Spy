import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Platform } from 'react-native';
import App from '../App';
import { supabase } from '../src/data/supabase';

jest.mock('../src/data/supabase', () => ({
  supabase: {
    auth: { signInWithPassword: jest.fn(), getSession: jest.fn() },
    from: jest.fn(() => ({ select: jest.fn(() => ({ eq: jest.fn(() => ({ maybeSingle: jest.fn().mockResolvedValue({ data: { profile_id: 'profile-1' }, error: null }) })) })) })),
    functions: { invoke: jest.fn() },
  },
}));

jest.mock('expo-navigation-bar', () => ({
  setVisibilityAsync: jest.fn(),
}), { virtual: true });

describe('Leaderboard navigation', () => {
  beforeEach(() => {
    const user = { id: 'profile-1', user_metadata: { username: 'ada', display_name: 'Ada Lovelace' } };
    jest.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: null }, error: null } as never);
    jest.mocked(supabase.auth.signInWithPassword).mockResolvedValue({ data: { session: { user }, user }, error: null } as never);
    jest.mocked(supabase.functions.invoke).mockClear();
  });
  it('opens Leaderboards when Leaderboard is selected', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByText, getByLabelText } = await render(<App />);

    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(getByRole('button', { name: 'Leaderboard' }));

    expect(getByText('Leaderboards')).toBeTruthy();
    expect(getByText('Points')).toBeTruthy();
  });

  it('reloads the weekly leaderboard each time the user opens the section', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    jest.mocked(supabase.functions.invoke).mockResolvedValue({
      data: { entries: [{ rank: 1, display_name: 'Ada', weekly_points: 500 }] },
      error: null,
    } as never);
    const { getByRole, getByLabelText } = await render(<App />);

    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(getByRole('button', { name: 'Leaderboard' }));
    await waitFor(() => expect(supabase.functions.invoke).toHaveBeenCalledWith(
      'get-weekly-leaderboard',
      { method: 'GET' },
    ));

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    await fireEvent.press(getByRole('button', { name: 'Leaderboard' }));
    await waitFor(() => expect(
      jest.mocked(supabase.functions.invoke).mock.calls.filter(([name]) => name === 'get-weekly-leaderboard'),
    ).toHaveLength(2));
  });
});
