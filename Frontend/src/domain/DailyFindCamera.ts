export type DailyFindPhotoResult =
  | { status: 'captured'; uri: string; latitude: number; longitude: number }
  | { status: 'cancelled' }
  | { status: 'permission-denied' }
  | { status: 'location-denied' };

export interface DailyFindCamera {
  capturePhoto(): Promise<DailyFindPhotoResult>;
}
