import { fireEvent, render } from '@testing-library/react-native';
import FindingJourneyScreen from '../src/screens/FindingJourneyScreen';

describe('FindingJourneyScreen', () => {
  it('prompts for the number of finds when opened', async () => {
    const { getByText, getByLabelText, getByRole } = await render(<FindingJourneyScreen />);

    expect(getByText('How many finds are in your journey?')).toBeTruthy();
    expect(getByLabelText('Number of finds')).toBeTruthy();
    expect(getByRole('button', { name: 'Create Journey' })).toBeTruthy();
  });

  it('shows a separate numbered circle for each requested find', async () => {
    const { getByLabelText, getByRole, queryByText } = await render(<FindingJourneyScreen />);

    await fireEvent.changeText(getByLabelText('Number of finds'), '3');
    await fireEvent.press(getByRole('button', { name: 'Create Journey' }));

    expect(getByLabelText('Find 1')).toBeTruthy();
    expect(getByLabelText('Find 2')).toBeTruthy();
    expect(getByLabelText('Find 3')).toBeTruthy();
    expect(queryByText('How many finds are in your journey?')).toBeNull();
  });

  it('returns to the journey count prompt when Home is selected', async () => {
    const onNavigateHome = jest.fn();
    const { getByRole } = await render(<FindingJourneyScreen onNavigateHome={onNavigateHome} />);

    await fireEvent.press(getByRole('button', { name: 'Home' }));

    expect(onNavigateHome).toHaveBeenCalledTimes(1);
  });
});
