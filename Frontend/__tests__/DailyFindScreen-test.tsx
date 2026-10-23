import { Alert } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import DailyFindScreen from '../src/screens/DailyFindScreen';

describe('DailyFindScreen', () => {
  const challengeResponse = {
    challenge: { challenge_id: 'challenge-1', title: 'Find the library', instructions: 'Stand by the entrance', photo_url: 'https://example.com/library.jpg' },
    attempt: { started_at: '2026-10-23T12:00:00Z', completed_at: null, verification_status: 'pending', points_earned: 0, seconds_remaining: 5_200 },
  };
  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows the daily find prompt, timer, camera control, and bottom navigation', async () => {
    const { getByText, getByRole } = await render(<DailyFindScreen />);

    expect(getByText('Find:')).toBeTruthy();
    expect(getByText('Picture')).toBeTruthy();
    expect(getByText('of')).toBeTruthy();
    expect(getByText('thing')).toBeTruthy();
    expect(getByText('Timer: 01:30:00')).toBeTruthy();
    expect(getByRole('button', { name: 'Open camera' })).toBeTruthy();
    expect(getByRole('button', { name: 'Home' })).toBeTruthy();
  });

  it('calls the camera action when its icon is pressed', async () => {
    const onOpenCamera = jest.fn();
    const { getByRole } = await render(<DailyFindScreen onOpenCamera={onOpenCamera} />);

    await fireEvent.press(getByRole('button', { name: 'Open camera' }));

    expect(onOpenCamera).toHaveBeenCalledTimes(1);
  });

  it('updates the elapsed timer while the screen is open', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(0));
    const { getByText } = await render(<DailyFindScreen />);

    await act(async () => {
      jest.advanceTimersByTime(2_000);
    });

    expect(getByText('Timer: 01:29:58')).toBeTruthy();
  });

  it('stops the timer and submits the photo with its elapsed time after capture', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(0));
    const onPhotoSubmitted = jest.fn();
    const onOpenCamera = jest.fn().mockResolvedValue({ status: 'captured', uri: 'file:///photo.jpg', latitude: 43, longitude: -111 });
    const onCheckChallenge = jest.fn().mockResolvedValue({ success: true, points: 4, distance_meters: 12 });
    const { getByRole, getByText } = await render(
      <DailyFindScreen onOpenCamera={onOpenCamera} onCheckChallenge={onCheckChallenge} onPhotoSubmitted={onPhotoSubmitted} />,
    );

    await act(async () => {
      jest.advanceTimersByTime(3_000);
    });
    await fireEvent.press(getByRole('button', { name: 'Open camera' }));
    await act(async () => {
      jest.advanceTimersByTime(2_000);
    });

    expect(onPhotoSubmitted).toHaveBeenCalledWith('file:///photo.jpg', 3);
    expect(getByText('Timer: 01:29:57')).toBeTruthy();
  });

  it('explains when camera permission is denied', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const onOpenCamera = jest.fn().mockResolvedValue({ status: 'permission-denied' });
    const { getByRole } = await render(<DailyFindScreen onOpenCamera={onOpenCamera} />);

    await fireEvent.press(getByRole('button', { name: 'Open camera' }));

    expect(alert).toHaveBeenCalledWith(
      'Camera permission required',
      'Allow camera access in your device settings to take a Daily Find photo.',
    );
    alert.mockRestore();
  });

  it('shows a challenge prompt from the start action', async () => {
    const { findByText, getByLabelText } = await render(<DailyFindScreen challenge={challengeResponse} />);
    expect(await findByText('Find the library')).toBeTruthy();
    expect(getByLabelText('Daily Find picture').props.source).toEqual({ uri: 'https://example.com/library.jpg' });
  });

  it('uses the seconds remaining returned when the challenge starts', async () => {
    const onStartChallenge = jest.fn().mockResolvedValue(challengeResponse);
    const { findByText } = await render(<DailyFindScreen onStartChallenge={onStartChallenge} />);
    expect(await findByText('Timer: 01:26:40')).toBeTruthy();
    expect(onStartChallenge).toHaveBeenCalledTimes(1);
  });

  it('shows success and awarded points after a correct check', async () => {
    const onPhotoSubmitted = jest.fn();
    const onCheckChallenge = jest.fn().mockResolvedValue({ success: true, points: 7, distance_meters: 2 });
    const onOpenCamera = jest.fn().mockResolvedValue({ status: 'captured', uri: 'file:///photo.jpg', latitude: 43, longitude: -111 });
    const { getByRole, findByText } = await render(<DailyFindScreen onOpenCamera={onOpenCamera} onPhotoSubmitted={onPhotoSubmitted} onCheckChallenge={onCheckChallenge} />);
    await fireEvent.press(getByRole('button', { name: 'Open camera' }));
    expect(onCheckChallenge).toHaveBeenCalledWith({ latitude: 43, longitude: -111 });
    expect(await findByText(/7 points/)).toBeTruthy();
    expect(onPhotoSubmitted).toHaveBeenCalled();
  });

  it('continues the timer and keeps camera available after an incorrect check', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(0));
    const onCheckChallenge = jest.fn().mockResolvedValue({ success: false, points: 0, distance_meters: 100 });
    const onOpenCamera = jest.fn().mockResolvedValue({ status: 'captured', uri: 'file:///photo.jpg', latitude: 43, longitude: -111 });
    const { getByRole, getByText } = await render(<DailyFindScreen onOpenCamera={onOpenCamera} onCheckChallenge={onCheckChallenge} />);
    await fireEvent.press(getByRole('button', { name: 'Open camera' }));
    await act(async () => { jest.advanceTimersByTime(2_000); });
    expect(getByText('Timer: 01:29:58')).toBeTruthy();
    expect(getByRole('button', { name: 'Open camera' })).toBeTruthy();
  });

  it('tells the user when their submission is not close enough', async () => {
    const onCheckChallenge = jest.fn().mockResolvedValue({ success: false, points: 0, distance_meters: 100 });
    const onOpenCamera = jest.fn().mockResolvedValue({ status: 'captured', uri: 'file:///photo.jpg', latitude: 43, longitude: -111 });
    const { getByRole, findByText } = await render(<DailyFindScreen onOpenCamera={onOpenCamera} onCheckChallenge={onCheckChallenge} />);

    await fireEvent.press(getByRole('button', { name: 'Open camera' }));

    expect(await findByText('Not close enough yet. Move closer and try again.')).toBeTruthy();
    expect(getByRole('button', { name: 'Open camera' })).toBeTruthy();
  });

  it('ends the challenge after 90 minutes', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(0));
    const { getByText, getByRole } = await render(<DailyFindScreen />);
    await act(async () => { jest.advanceTimersByTime(5_400_000); });
    expect(getByText('Time is up. Daily Find has ended.')).toBeTruthy();
    expect(getByRole('button', { name: 'Open camera' }).props.accessibilityState.disabled).toBe(true);
  });
});
