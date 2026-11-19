import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Platform } from 'react-native';
import App from '../App';
import { supabase } from '../src/data/supabase';

jest.mock('../src/data/supabase', () => ({ supabase: { auth: { signInWithPassword: jest.fn() }, functions: { invoke: jest.fn() } } }));

jest.mock('expo-navigation-bar', () => ({
  setVisibilityAsync: jest.fn(),
}), { virtual: true });

describe('Leaderboard navigation', () => {
  beforeEach(() => {
    jest.mocked(supabase.auth.signInWithPassword).mockResolvedValue({ data: { session: {} }, error: null } as never);
    jest.mocked(supabase.functions.invoke).mockClear();
  });
  it('opens Leaderboards when Sign is selected', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByText, getByLabelText } = await render(<App />);

    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(getByRole('button', { name: 'Sign' }));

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
    await fireEvent.press(getByRole('button', { name: 'Sign' }));
    await waitFor(() => expect(supabase.functions.invoke).toHaveBeenCalledWith(
      'get-weekly-leaderboard',
      { method: 'GET' },
    ));

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    await fireEvent.press(getByRole('button', { name: 'Sign' }));
    await waitFor(() => expect(
      jest.mocked(supabase.functions.invoke).mock.calls.filter(([name]) => name === 'get-weekly-leaderboard'),
    ).toHaveLength(2));
  });
});
