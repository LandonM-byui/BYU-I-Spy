import { DailyFindPhotoStore } from '../src/services/DailyFindPhotoStore';

describe('DailyFindPhotoStore', () => {
  it('reports that no photo is stored initially', () => {
    const store = new DailyFindPhotoStore();

    expect(store.hasPhoto()).toBe(false);
  });

  it('stores a captured photo and reports that one is present', () => {
    const store = new DailyFindPhotoStore();

    store.save('file:///first.jpg');

    expect(store.hasPhoto()).toBe(true);
    expect(store.getPhoto()).toBe('file:///first.jpg');
  });

  it('replaces the previously stored photo when a new photo is saved', () => {
    const store = new DailyFindPhotoStore();
    store.save('file:///first.jpg');

    store.save('file:///second.jpg');

    expect(store.getPhoto()).toBe('file:///second.jpg');
  });

  it('prints whether a photo is stored', () => {
    const store = new DailyFindPhotoStore();
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});

    store.logPhotoPresence();
    store.save('file:///first.jpg');
    store.logPhotoPresence();

    expect(log.mock.calls).toEqual([['Photo stored: false'], ['Photo stored: true']]);
    log.mockRestore();
  });
});
