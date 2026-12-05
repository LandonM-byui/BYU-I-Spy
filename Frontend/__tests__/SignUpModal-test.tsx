import { act, fireEvent, render } from '@testing-library/react-native';
import SignUpModal from '../src/components/SignUpModal';

describe('SignUpModal', () => {
  it('collects account details and submits them to the supplied action', async () => {
    const onSignUp = jest.fn();
    const { getByLabelText, getByRole } = await render(
      <SignUpModal visible onClose={jest.fn()} onSignUp={onSignUp} />,
    );

    await act(async () => {
      fireEvent.changeText(getByLabelText('Display name'), 'Ada Lovelace');
      fireEvent.changeText(getByLabelText('Username'), 'ada');
      fireEvent.changeText(getByLabelText('Email'), 'ada@example.com');
      fireEvent.changeText(getByLabelText('Password'), 'secret');
    });
    await act(async () => {
      fireEvent.press(getByRole('button', { name: 'Create Account' }));
    });

    expect(onSignUp).toHaveBeenCalledWith({
      displayName: 'Ada Lovelace',
      username: 'ada',
      email: 'ada@example.com',
      password: 'secret',
    });
  });

  it('keeps the form keyboard-safe and lets users show the password', async () => {
    const { getByLabelText, getByRole, getByTestId } = await render(
      <SignUpModal visible onClose={jest.fn()} onSignUp={jest.fn()} />,
    );

    expect(getByTestId('sign-up-keyboard-avoiding')).toBeTruthy();
    expect(getByTestId('sign-up-scroll-content')).toBeTruthy();
    expect(getByLabelText('Password').props.secureTextEntry).toBe(true);
    await fireEvent.press(getByRole('button', { name: 'Show password' }));
    expect(getByLabelText('Password').props.secureTextEntry).toBe(false);
  });
});
