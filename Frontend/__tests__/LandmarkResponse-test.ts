import { buildLandmarkResponse } from '../../Backend/supabase/functions/_shared/landmarkResponse';

describe('buildLandmarkResponse', () => {
  it('returns only name, description, and signed photo URL using one bulk signing request', async () => {
    const landmarks = [
      { name: 'Library', description: 'Main library', photo_path: 'library.jpg' },
      { name: 'Garden', description: null, photo_path: 'shared.jpg' },
      { name: 'Museum', description: 'Campus museum', photo_path: 'shared.jpg' },
      { name: 'Quad', description: 'Open lawn', photo_path: null },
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
      { name: 'Library', description: 'Main library', photo_url: 'https://example.com/library?token=1' },
      { name: 'Garden', description: null, photo_url: 'https://example.com/shared?token=2' },
      { name: 'Museum', description: 'Campus museum', photo_url: 'https://example.com/shared?token=2' },
      { name: 'Quad', description: 'Open lawn', photo_url: null },
    ]);
  });

  it('throws when bulk signing fails', async () => {
    const error = new Error('storage unavailable');
    const createSignedUrls = jest.fn().mockResolvedValue({ data: null, error });

    await expect(
      buildLandmarkResponse([{ name: 'Library', description: null, photo_path: 'library.jpg' }], { createSignedUrls }),
    ).rejects.toBe(error);
  });
});
