import { buildLandmarkResponse } from '../../Backend/supabase/functions/_shared/landmarkResponse';

describe('buildLandmarkResponse', () => {
  it('preserves landmark IDs alongside signed photo URLs using one bulk signing request', async () => {
    const landmarks = [
      { landmark_location_id: 1, name: 'Library', description: 'Main library', photo_path: 'library.jpg' },
      { landmark_location_id: 2, name: 'Garden', description: null, photo_path: 'shared.jpg' },
      { landmark_location_id: 3, name: 'Museum', description: 'Campus museum', photo_path: 'shared.jpg' },
      { landmark_location_id: 4, name: 'Quad', description: 'Open lawn', photo_path: null },
    ];
    const createSignedUrls = jest.fn().mockResolvedValue({
      data: [
        { path: 'library.jpg', signedUrl: 'https://example.com/library?token=1', error: null },
        { path: 'shared.jpg', signedUrl: 'https://example.com/shared?token=2', error: null },
      ],
      error: null,
    });

    const result = await buildLandmarkResponse(landmarks, { createSignedUrls });

    expect(createSignedUrls).toHaveBeenCalledTimes(1);
    expect(createSignedUrls).toHaveBeenCalledWith(['library.jpg', 'shared.jpg'], 7_200);
    expect(result).toEqual([
      { id: 1, name: 'Library', description: 'Main library', photo_url: 'https://example.com/library?token=1' },
      { id: 2, name: 'Garden', description: null, photo_url: 'https://example.com/shared?token=2' },
      { id: 3, name: 'Museum', description: 'Campus museum', photo_url: 'https://example.com/shared?token=2' },
      { id: 4, name: 'Quad', description: 'Open lawn', photo_url: null },
    ]);
  });

  it('throws when bulk signing fails', async () => {
    const error = new Error('storage unavailable');
    const createSignedUrls = jest.fn().mockResolvedValue({ data: null, error });

    await expect(
      buildLandmarkResponse([{ landmark_location_id: 1, name: 'Library', description: null, photo_path: 'library.jpg' }], { createSignedUrls }),
    ).rejects.toBe(error);
  });
});
