import { fireEvent, render } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { supabase } from '../src/data/supabase';
import App from '../App';

jest.mock('expo-navigation-bar', () => ({
  setVisibilityAsync: jest.fn(),
}), { virtual: true });

jest.mock('../src/data/supabase', () => ({
  supabase: { functions: { invoke: jest.fn() } },
}));

describe('App screen navigation', () => {
  beforeEach(() => {
    jest.mocked(supabase.functions.invoke).mockResolvedValue({
      data: { message: 'Hello from Supabase' },
      error: null,
    } as never);
  });

  it('invokes the helloworld Edge Function and logs its result from the temporary landing button', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    const { getByRole } = await render(<App />);

    await fireEvent.press(getByRole('button', { name: 'Go to Landing Screen' }));

    expect(getByRole('button', { name: 'Daily Find' })).toBeTruthy();
    expect(supabase.functions.invoke).toHaveBeenCalledWith('new-hello-world', {
      body: { name: 'Landon' },
    });
    expect(log).toHaveBeenCalledWith('Supabase helloworld response:', { message: 'Hello from Supabase' });
    log.mockRestore();
  });

  it('opens Profile from the profile menu item and returns to Landing from Home', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByText } = await render(<App />);

    await fireEvent.press(getByRole('button', { name: 'Go to Landing Screen' }));
    await fireEvent.press(getByRole('button', { name: 'Profile' }));
    expect(getByText('Current Points: —')).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    expect(getByRole('button', { name: 'Daily Find' })).toBeTruthy();
  });

  it('opens Daily Find from the Landing Screen', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByText } = await render(<App />);

    await fireEvent.press(getByRole('button', { name: 'Go to Landing Screen' }));
    await fireEvent.press(getByRole('button', { name: 'Daily Find' }));

    expect(getByText('Picture')).toBeTruthy();
    expect(getByText('thing')).toBeTruthy();
    expect(getByRole('button', { name: 'Open camera' })).toBeTruthy();
  });

  it('opens Finding Journey and resets its count prompt after leaving', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
    const { getByRole, getByText, getByLabelText, queryByLabelText } = await render(<App />);

    await fireEvent.press(getByRole('button', { name: 'Go to Landing Screen' }));
    await fireEvent.press(getByRole('button', { name: 'Finding Journey' }));
    await fireEvent.changeText(getByLabelText('Number of finds'), '3');
    await fireEvent.press(getByRole('button', { name: 'Create Journey' }));
    expect(getByLabelText('Find 3')).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    await fireEvent.press(getByRole('button', { name: 'Finding Journey' }));

    expect(getByText('How many finds are in your journey?')).toBeTruthy();
    expect(queryByLabelText('Find 3')).toBeNull();
  }, 15000);
});
