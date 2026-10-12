import { fireEvent, render } from '@testing-library/react-native';
import { Platform } from 'react-native';
import App from '../App';

jest.mock('expo-navigation-bar', () => ({
  setVisibilityAsync: jest.fn(),
}), { virtual: true });

describe('Leaderboard navigation', () => {
  it('opens Leaderboards when Sign is selected', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByText } = await render(<App />);

    await fireEvent.press(getByRole('button', { name: 'Go to Landing Screen' }));
    await fireEvent.press(getByRole('button', { name: 'Sign' }));

    expect(getByText('Leaderboards')).toBeTruthy();
    expect(getByText('Points')).toBeTruthy();
  });
});
