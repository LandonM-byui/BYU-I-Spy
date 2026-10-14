import * as ImagePicker from 'expo-image-picker';
import { ExpoDailyFindCamera } from '../src/data/ExpoDailyFindCamera';

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
}));

describe('ExpoDailyFindCamera', () => {
  beforeEach(() => jest.clearAllMocks());

  it('requests camera permission and opens the system camera UI when granted', async () => {
    jest.mocked(ImagePicker.requestCameraPermissionsAsync).mockResolvedValue({ granted: true } as never);
    jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///photo.jpg' }],
    } as never);

    await expect(new ExpoDailyFindCamera().capturePhoto()).resolves.toEqual({
      status: 'captured',
      uri: 'file:///photo.jpg',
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
});
