export const LANDMARK_PHOTO_URL_TTL_SECONDS = 7_200;

export type LandmarkResponseRow = {
  landmark_location_id: number;
  name: string;
  description: string | null;
  photo_path: string | null;
};

type SignedPhoto = {
  path: string | null;
  signedUrl: string | null;
  error: string | null;
};

export interface LandmarkPhotoSigner {
  createSignedUrls(
    paths: string[],
    expiresIn: number,
  ): Promise<{ data: SignedPhoto[] | null; error: unknown | null }>;
}

export type LandmarkResponseItem = {
  id: number;
  name: string;
  description: string | null;
  photo_url: string | null;
};

export async function buildLandmarkResponse(
  landmarks: LandmarkResponseRow[],
  photoSigner: LandmarkPhotoSigner,
): Promise<LandmarkResponseItem[]> {
  const photoPaths = [...new Set(
    landmarks
      .map(({ photo_path }) => photo_path)
      .filter((path): path is string => path !== null && path.length > 0),
  )];

  const photoUrlsByPath = new Map<string, string | null>();
  if (photoPaths.length > 0) {
    const { data, error } = await photoSigner.createSignedUrls(photoPaths, LANDMARK_PHOTO_URL_TTL_SECONDS);
    if (error) throw error;
    for (const photo of data ?? []) {
      if (photo.path !== null) {
        photoUrlsByPath.set(photo.path, photo.error === null ? photo.signedUrl : null);
      }
    }
  }

  return landmarks.map(({ landmark_location_id, name, description, photo_path }) => ({
    id: landmark_location_id,
    name,
    description,
    photo_url: photo_path ? photoUrlsByPath.get(photo_path) ?? null : null,
  }));
}
