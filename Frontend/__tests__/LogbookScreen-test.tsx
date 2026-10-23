import { fireEvent, render } from '@testing-library/react-native';
import App from '../App';
import LogbookScreen from '../src/screens/LogbookScreen';
import { supabase } from '../src/data/supabase';

jest.mock('../src/data/supabase', () => ({ supabase: { auth: { signInWithPassword: jest.fn() }, functions: { invoke: jest.fn() } } }));

describe('Logbook screen', () => {
  beforeEach(() => jest.mocked(supabase.auth.signInWithPassword).mockResolvedValue({ data: { session: {} }, error: null } as never));
  it('shows the logbook title, a finding entry, and the app navigation', async () => {
    const { getByText, getByRole } = await render(<LogbookScreen />);

    expect(getByText('Logbook')).toBeTruthy();
    expect(getByText('Picture of thing')).toBeTruthy();
    expect(getByText('Description of thing / how to use / why it’s useful')).toBeTruthy();
    expect(getByRole('button', { name: 'Book' })).toBeTruthy();
  });

  it('opens Logbook when the Book navigation item is pressed', async () => {
    const { getByRole, getByText, getByLabelText } = await render(<App />);

    await fireEvent.changeText(getByLabelText('Email'), 'user@example.com');
    await fireEvent.changeText(getByLabelText('Password'), 'secret');
    await fireEvent.press(getByRole('button', { name: 'Log In' }));
    await fireEvent.press(getByRole('button', { name: 'Book' }));

    expect(getByText('Logbook')).toBeTruthy();
  });
});
