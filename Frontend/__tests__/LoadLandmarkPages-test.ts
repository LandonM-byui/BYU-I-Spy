import { loadLandmarkPages } from '../../Backend/supabase/functions/_shared/loadLandmarkPages';

describe('loadLandmarkPages', () => {
  it('loads all pages until the last partial page', async () => {
    const firstPage = Array.from({ length: 2 }, (_, index) => index);
    const fetchPage = jest.fn()
      .mockResolvedValueOnce({ data: firstPage, error: null })
      .mockResolvedValueOnce({ data: [2], error: null });

    await expect(loadLandmarkPages(fetchPage, 2)).resolves.toEqual([0, 1, 2]);
    expect(fetchPage).toHaveBeenNthCalledWith(1, 0, 2);
    expect(fetchPage).toHaveBeenNthCalledWith(2, 2, 2);
  });

  it('throws if a page query fails', async () => {
    const error = new Error('landmark query failed');
    const fetchPage = jest.fn().mockResolvedValue({ data: null, error });

    await expect(loadLandmarkPages(fetchPage, 2)).rejects.toBe(error);
  });
});
