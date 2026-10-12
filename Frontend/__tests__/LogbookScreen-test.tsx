import { fireEvent, render } from '@testing-library/react-native';
import App from '../App';
import LogbookScreen from '../src/screens/LogbookScreen';

describe('Logbook screen', () => {
  it('shows the logbook title, a finding entry, and the app navigation', async () => {
    const { getByText, getByRole } = await render(<LogbookScreen />);

    expect(getByText('Logbook')).toBeTruthy();
    expect(getByText('Picture of thing')).toBeTruthy();
    expect(getByText('Description of thing / how to use / why it’s useful')).toBeTruthy();
    expect(getByRole('button', { name: 'Book' })).toBeTruthy();
  });

  it('opens Logbook when the Book navigation item is pressed', async () => {
    const { getByRole, getByText } = await render(<App />);

    await fireEvent.press(getByRole('button', { name: 'Go to Landing Screen' }));
    await fireEvent.press(getByRole('button', { name: 'Book' }));

    expect(getByText('Logbook')).toBeTruthy();
  });
});
