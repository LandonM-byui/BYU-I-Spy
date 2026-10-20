import { render } from '@testing-library/react-native';
import { Platform } from 'react-native';
import App from '../App';
import * as NavigationBar from 'expo-navigation-bar';

jest.mock('../src/data/supabase', () => ({
  supabase: { functions: { invoke: jest.fn() } },
}));

jest.mock('expo-navigation-bar', () => ({
  setVisibilityAsync: jest.fn(),
}), { virtual: true });

describe('App Android navigation bar', () => {
  const originalPlatform = Platform.OS;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
  });

  it('hides the system navigation bar and lets a swipe reveal it temporarily', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    await render(<App />);

    expect(NavigationBar.setVisibilityAsync).toHaveBeenCalledWith('hidden');
  });

  it('does not change the system navigation bar on iOS', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });

    await render(<App />);

    expect(NavigationBar.setVisibilityAsync).not.toHaveBeenCalled();
  });
});
