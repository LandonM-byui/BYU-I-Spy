import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { ExpoDailyFindCamera } from '../src/data/ExpoDailyFindCamera';

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
}));
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

describe('ExpoDailyFindCamera', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue({ status: 'granted' } as never);
    jest.mocked(Location.getCurrentPositionAsync).mockResolvedValue({ coords: { latitude: 43, longitude: -111 } } as never);
  });

  it('requests camera permission and opens the system camera UI when granted', async () => {
    jest.mocked(ImagePicker.requestCameraPermissionsAsync).mockResolvedValue({ granted: true } as never);
    jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///photo.jpg' }],
    } as never);

    await expect(new ExpoDailyFindCamera().capturePhoto()).resolves.toEqual({
      status: 'captured',
      uri: 'file:///photo.jpg',
      latitude: 43,
      longitude: -111,
    });
    expect(ImagePicker.requestCameraPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(ImagePicker.launchCameraAsync).toHaveBeenCalledTimes(1);
  });

  it('does not launch the camera when permission is denied', async () => {
    jest.mocked(ImagePicker.requestCameraPermissionsAsync).mockResolvedValue({ granted: false } as never);

    await expect(new ExpoDailyFindCamera().capturePhoto()).resolves.toEqual({
      status: 'permission-denied',
    });
    expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
  });

  it('does not capture a photo when location permission is denied', async () => {
    jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue({ status: 'denied' } as never);
    await expect(new ExpoDailyFindCamera().capturePhoto()).resolves.toEqual({ status: 'location-denied' });
    expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
  });
});
