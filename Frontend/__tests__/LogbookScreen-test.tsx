import { fireEvent, render } from '@testing-library/react-native';
import App from '../App';
import LogbookScreen from '../src/screens/LogbookScreen';
import { supabase } from '../src/data/supabase';

jest.mock('../src/data/supabase', () => ({
  supabase: {
    auth: { signInWithPassword: jest.fn(), getSession: jest.fn() },
    from: jest.fn(() => ({ select: jest.fn(() => ({ eq: jest.fn(() => ({ maybeSingle: jest.fn().mockResolvedValue({ data: { profile_id: 'profile-1' }, error: null }) })) })) })),
    functions: { invoke: jest.fn() },
  },
}));

describe('Logbook screen', () => {
  beforeEach(() => {
    const user = { id: 'profile-1', user_metadata: { username: 'ada', display_name: 'Ada Lovelace' } };
    jest.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: null }, error: null } as never);
    jest.mocked(supabase.auth.signInWithPassword).mockResolvedValue({ data: { session: { user }, user }, error: null } as never);
  });
  it('shows the logbook title, a finding entry, and the app navigation', async () => {
    const { getByText, getByRole } = await render(<LogbookScreen />);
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

  it('renders the student services scroll list without a missing key warning', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);

    const { getByPlaceholderText } = await render(<LogbookScreen />);
    await fireEvent.changeText(getByPlaceholderText('Search student services'), 'no matching service');

    const warnings = consoleError.mock.calls.flat().join(' ');
    consoleError.mockRestore();

    expect(warnings).not.toContain('Each child in a list should have a unique');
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
