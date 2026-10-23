import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { DailyFindCamera, DailyFindPhotoResult } from '../domain/DailyFindCamera';

export class ExpoDailyFindCamera implements DailyFindCamera {
  async capturePhoto(): Promise<DailyFindPhotoResult> {
    const locationPermission = await Location.requestForegroundPermissionsAsync();
    if (locationPermission.status !== 'granted') return { status: 'location-denied' };

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      return { status: 'permission-denied' };
    }

    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'] });
    if (result.canceled || result.assets.length === 0) {
      return { status: 'cancelled' };
    }

    const location = await Location.getCurrentPositionAsync({});
    return {
      status: 'captured',
      uri: result.assets[0].uri,
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  }
}
