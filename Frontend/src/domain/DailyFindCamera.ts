export type DailyFindPhotoResult =
  | { status: 'captured'; uri: string }
  | { status: 'cancelled' }
  | { status: 'permission-denied' };

export interface DailyFindCamera {
  capturePhoto(): Promise<DailyFindPhotoResult>;
}
