import { Alert } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import DailyFindScreen from '../src/screens/DailyFindScreen';

describe('DailyFindScreen', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows the daily find prompt, timer, camera control, and bottom navigation', async () => {
    const { getByText, getByRole } = await render(<DailyFindScreen />);

    expect(getByText('Find:')).toBeTruthy();
    expect(getByText('Picture')).toBeTruthy();
    expect(getByText('of')).toBeTruthy();
    expect(getByText('thing')).toBeTruthy();
    expect(getByText('Timer: 00:00:00')).toBeTruthy();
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

    expect(getByText('Timer: 00:00:02')).toBeTruthy();
  });

  it('stops the timer and submits the photo with its elapsed time after capture', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(0));
    const onPhotoSubmitted = jest.fn();
    const onOpenCamera = jest.fn().mockResolvedValue({ status: 'captured', uri: 'file:///photo.jpg' });
    const { getByRole, getByText } = await render(
      <DailyFindScreen onOpenCamera={onOpenCamera} onPhotoSubmitted={onPhotoSubmitted} />,
    );

    await act(async () => {
      jest.advanceTimersByTime(3_000);
    });
    await fireEvent.press(getByRole('button', { name: 'Open camera' }));
    await act(async () => {
      jest.advanceTimersByTime(2_000);
    });

    expect(onPhotoSubmitted).toHaveBeenCalledWith('file:///photo.jpg', 3);
    expect(getByText('Timer: 00:00:03')).toBeTruthy();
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
});
