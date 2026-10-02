import * as ImagePicker from 'expo-image-picker';
import { DailyFindCamera, DailyFindPhotoResult } from '../domain/DailyFindCamera';

export class ExpoDailyFindCamera implements DailyFindCamera {
  async capturePhoto(): Promise<DailyFindPhotoResult> {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      return { status: 'permission-denied' };
    }

    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'] });
    if (result.canceled || result.assets.length === 0) {
      return { status: 'cancelled' };
    }

    return { status: 'captured', uri: result.assets[0].uri };
  }
}
