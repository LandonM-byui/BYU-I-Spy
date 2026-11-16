# DELETEME: example photo with location

This is a learning example only. It is not connected to the app and can be deleted after review. It uses the app's existing `expo-image-picker` package and the Expo Location package, which would need to be added before running this example:

```sh
npx expo install expo-location
```

The location is requested when capturing, then stored with the image URI, coordinates, and capture time. In the real app, pass this result to the appropriate business service and save it through the data layer; do not treat a device location alone as proof that a photo was taken at a particular point.

```ts
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

type PhotoWithLocationResult =
  | {
      status: 'captured';
      photoUri: string;
      latitude: number;
      longitude: number;
      capturedAt: string;
    }
  | { status: 'cancelled' }
  | { status: 'permission-denied'; permission: 'camera' | 'location' }
  | { status: 'location-unavailable' };

export async function takePhotoWithLocation(): Promise<PhotoWithLocationResult> {
  const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
  if (!cameraPermission.granted) {
    return { status: 'permission-denied', permission: 'camera' };
  }

  const locationPermission = await Location.requestForegroundPermissionsAsync();
  if (!locationPermission.granted) {
    return { status: 'permission-denied', permission: 'location' };
  }

  const photo = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'] });
  if (photo.canceled || photo.assets.length === 0) {
    return { status: 'cancelled' };
  }

  try {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    return {
      status: 'captured',
      photoUri: photo.assets[0].uri,
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      capturedAt: new Date().toISOString(),
    };
  } catch {
    return { status: 'location-unavailable' };
  }
}
```

The app can then handle each outcome, for example:

```ts
const result = await takePhotoWithLocation();

if (result.status === 'captured') {
  // Send result to the app's save/check-in service.
} else if (result.status === 'permission-denied') {
  // Explain which permission is needed.
} else if (result.status === 'location-unavailable') {
  // Offer retry or allow a photo without a location, per app requirements.
}
```
