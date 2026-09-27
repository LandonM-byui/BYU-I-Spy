import { render } from '@testing-library/react-native';
import HomeScreen from '../src/screens/HomeScreen';

describe('HomeScreen', () => {
  it('shows labeled username and password entries and a Log In button', async () => {
    const { getByText, getByLabelText, getByRole } = await render(<HomeScreen />);

    expect(getByText('Username')).toBeTruthy();
    expect(getByLabelText('Username')).toBeTruthy();
    expect(getByText('Password')).toBeTruthy();
    expect(getByLabelText('Password')).toBeTruthy();
    expect(getByRole('button', { name: 'Log In' })).toBeTruthy();
  });
});
