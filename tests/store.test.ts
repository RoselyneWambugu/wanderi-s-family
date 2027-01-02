import { describe, expect, it } from 'vitest';
import { localStore } from '../src/data/local';

const make = () => {
  const saved = new Map<string, string>();
  return localStore(
    { getItem: async (k) => saved.get(k) ?? null, setItem: async (k, v) => void saved.set(k, v) },
    async (image) => `kept:${image.uri}`,
  );
};

describe('on-phone store', () => {
  it('adds photos to an album, tags them and finds them by name', async () => {
    const store = make();
    const album = await store.createAlbum('Christmas');
    await Promise.all(['a', 'b'].map((uri) => store.addPhoto(album, { uri, width: 4, height: 3 })));
    const [first] = await store.listPhotos(album);
    await store.addTag({ photoId: first.id, name: 'Wambui', x: 0.5, y: 0.5 });
    expect((await store.listAlbums())[0]).toMatchObject({ title: 'Christmas', count: 2 });
    expect((await store.searchPhotos('wamb')).map((p) => p.id)).toEqual([first.id]);
    expect(await store.searchPhotos('  ')).toEqual([]);
    const [tag] = await store.listTags(first.id);
    await store.removeTag(tag.id);
    expect(await store.searchPhotos('wambui')).toEqual([]);
  });
  it('renames only the chosen album', async () => {
    const store = make();
    const id = await store.createAlbum('Chrismas');
    await store.createAlbum('Easter');
    await store.renameAlbum(id, 'Christmas');
    expect((await store.listAlbums()).map((a) => a.title)).toEqual(['Easter', 'Christmas']);
  });
  it('updates an event instead of copying it', async () => {
    const store = make();
    const base = { title: 'Lunch', description: '', location: '', host: '', startsAt: '2027-01-01T10:00:00Z', yearly: true, image: null };
    await store.saveEvent(base, { uri: 'pic', width: 1, height: 1 });
    const [saved] = await store.listEvents();
    await store.saveEvent({ ...saved, title: 'Dinner' });
    expect(await store.listEvents()).toEqual([{ ...saved, title: 'Dinner' }]);
    expect(saved.image).toBe('kept:pic');
  });
});

describe('deleting', () => {
  it('removes a person and an event', async () => {
    const saved = new Map<string, string>();
    const store = localStore({ getItem: async (k) => saved.get(k) ?? null, setItem: async (k, v) => void saved.set(k, v) }, async (i) => i.uri);
    await store.saveContact({ name: 'Kamau', phone: '0700000000', relation: '', email: '', town: '' });
    await store.saveEvent({ title: 'Lunch', description: '', location: '', host: '', startsAt: new Date().toISOString(), yearly: true, image: null });
    await store.removeContact((await store.listContacts())[0].id);
    await store.removeEvent((await store.listEvents())[0].id);
    expect(await store.listContacts()).toEqual([]);
    expect(await store.listEvents()).toEqual([]);
  });
});
