import { captureDailyFindPhoto } from '../src/services/captureDailyFindPhoto';
import { DailyFindCamera } from '../src/domain/DailyFindCamera';

describe('captureDailyFindPhoto', () => {
  it('returns the camera result from the injected camera interface', async () => {
    const camera: DailyFindCamera = {
      capturePhoto: jest.fn().mockResolvedValue({ status: 'captured', uri: 'file:///photo.jpg' }),
    };

    await expect(captureDailyFindPhoto(camera)).resolves.toEqual({
      status: 'captured',
      uri: 'file:///photo.jpg',
    });
    expect(camera.capturePhoto).toHaveBeenCalledTimes(1);
  });

  it('preserves a canceled camera result', async () => {
    const camera: DailyFindCamera = {
      capturePhoto: jest.fn().mockResolvedValue({ status: 'cancelled' }),
    };

    await expect(captureDailyFindPhoto(camera)).resolves.toEqual({ status: 'cancelled' });
  });
});
