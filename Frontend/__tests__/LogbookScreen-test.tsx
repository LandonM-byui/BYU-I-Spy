import { fireEvent, render } from '@testing-library/react-native';
import App from '../App';
import LogbookScreen from '../src/screens/LogbookScreen';
import { supabase } from '../src/data/supabase';

jest.mock('../src/data/supabase', () => ({ supabase: { auth: { signInWithPassword: jest.fn() }, functions: { invoke: jest.fn() } } }));

describe('Logbook screen', () => {
  beforeEach(() => jest.mocked(supabase.auth.signInWithPassword).mockResolvedValue({ data: { session: {} }, error: null } as never));

  it('shows student service categories and the app navigation', async () => {
    const { getByText, getByRole, getByPlaceholderText } = await render(<LogbookScreen />);
    expect(getByText('Logbook')).toBeTruthy();
    expect(getByRole('button', { name: 'Student services' })).toBeTruthy();
    expect(getByRole('button', { name: 'Found locations' })).toBeTruthy();
    expect(getByPlaceholderText('Search student services')).toBeTruthy();
    expect(getByRole('button', { name: 'Academic support' })).toBeTruthy();
    expect(getByRole('button', { name: 'Book' })).toBeTruthy();
  });

  it('shows the locations tab content when selected', async () => {
    const loadFoundLocations = jest.fn().mockResolvedValue([
      { id: 1, name: 'Library', description: 'Main library', photoUrl: 'https://example.com/library.jpg' },
    ]);
    const { getByRole, getByText } = await render(<LogbookScreen loadFoundLocations={loadFoundLocations} />);
    await fireEvent.press(getByRole('button', { name: 'Found locations' }));
    expect(await getByText('Library')).toBeTruthy();
    expect(loadFoundLocations).toHaveBeenCalled();
  });

  it('opens a category to show its log entries', async () => {
    const { getByRole, getByText } = await render(<LogbookScreen />);
    await fireEvent.press(getByRole('button', { name: 'Academic support' }));
    expect(getByText('Academic Advising')).toBeTruthy();
    expect(getByText('Degree planning, majors and class selection')).toBeTruthy();
  });

  it('filters log entries by search text', async () => {
    const { getByPlaceholderText, getByText, queryByText } = await render(<LogbookScreen />);
    await fireEvent.changeText(getByPlaceholderText('Search student services'), 'library');
    expect(getByText('David O. McKay Library')).toBeTruthy();
    expect(queryByText('Academic Advising')).toBeNull();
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
