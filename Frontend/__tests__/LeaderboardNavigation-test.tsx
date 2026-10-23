import { fireEvent, render } from '@testing-library/react-native';
import { Platform } from 'react-native';
import App from '../App';
import { supabase } from '../src/data/supabase';

jest.mock('../src/data/supabase', () => ({ supabase: { auth: { signInWithPassword: jest.fn() }, functions: { invoke: jest.fn() } } }));

jest.mock('expo-navigation-bar', () => ({
  setVisibilityAsync: jest.fn(),
}), { virtual: true });

describe('Leaderboard navigation', () => {
  beforeEach(() => jest.mocked(supabase.auth.signInWithPassword).mockResolvedValue({ data: { session: {} }, error: null } as never));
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
});
