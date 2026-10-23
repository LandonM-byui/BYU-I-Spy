const EARTH_RADIUS_METERS = 6_371_000;

function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Returns the straight-line ground distance between two GPS coordinates. */
export function distanceInMeters(
  latitudeA: number,
  longitudeA: number,
  latitudeB: number,
  longitudeB: number,
): number {
  const latitudeDelta = degreesToRadians(latitudeB - latitudeA);
  const longitudeDelta = degreesToRadians(longitudeB - longitudeA);
  const latitudeAInRadians = degreesToRadians(latitudeA);
  const latitudeBInRadians = degreesToRadians(latitudeB);

  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latitudeAInRadians) *
      Math.cos(latitudeBInRadians) *
      Math.sin(longitudeDelta / 2) ** 2;

  return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

/**
 * Awards full points at the start, then declines linearly to one point until
 * the time limit expires. An expired attempt earns zero points.
 */
export function calculatePoints(
  pointsValue: number,
  elapsedSeconds: number,
  timeLimitSeconds: number,
): number {
  if (elapsedSeconds >= timeLimitSeconds || pointsValue <= 0) {
    return 0;
  }

  const remainingFraction = Math.max(0, 1 - elapsedSeconds / timeLimitSeconds);
  return Math.max(1, Math.ceil(pointsValue * remainingFraction));
}
