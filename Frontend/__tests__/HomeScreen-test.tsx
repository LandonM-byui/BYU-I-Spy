import { fireEvent, render } from '@testing-library/react-native';
import HomeScreen from '../src/screens/HomeScreen';

describe('HomeScreen', () => {
  it('shows labeled email and password entries and a Log In button', async () => {
    const { getByText, getByLabelText, getByRole } = await render(<HomeScreen />);

    expect(getByText('Email')).toBeTruthy();
    expect(getByLabelText('Email')).toBeTruthy();
    expect(getByText('Password')).toBeTruthy();
    expect(getByLabelText('Password')).toBeTruthy();
    expect(getByRole('button', { name: 'Log In' })).toBeTruthy();
  });

  it('submits the email and password to the sign in action', async () => {
    const onSignIn = jest.fn();
    const { getByLabelText, getByRole } = await render(<HomeScreen onSignIn={onSignIn} />);
    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    expect(onSignIn).toHaveBeenCalledWith('user@example.com', 'secret');
  });

  it('opens account creation through the supplied action', async () => {
    const onOpenSignUp = jest.fn();
    const { getByRole } = await render(<HomeScreen onOpenSignUp={onOpenSignUp} />);

    await fireEvent.press(getByRole('button', { name: 'Create Account' }));
    expect(onOpenSignUp).toHaveBeenCalledTimes(1);
  });
});
