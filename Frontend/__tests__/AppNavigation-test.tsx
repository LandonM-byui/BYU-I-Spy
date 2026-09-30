import { fireEvent, render } from '@testing-library/react-native';
import { Platform } from 'react-native';
import App from '../App';

jest.mock('expo-navigation-bar', () => ({
  setVisibilityAsync: jest.fn(),
}), { virtual: true });

describe('App screen navigation', () => {
  it('opens Profile from the profile menu item and returns to Landing from Home', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByText } = await render(<App />);

    await fireEvent.press(getByRole('button', { name: 'Go to Landing Screen' }));
    await fireEvent.press(getByRole('button', { name: 'Profile' }));
    expect(getByText('Current Points: —')).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    expect(getByRole('button', { name: 'Daily Find' })).toBeTruthy();
  });
});
