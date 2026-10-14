import { DailyFindCamera, DailyFindPhotoResult } from '../domain/DailyFindCamera';

export function captureDailyFindPhoto(camera: DailyFindCamera): Promise<DailyFindPhotoResult> {
  return camera.capturePhoto();
}
