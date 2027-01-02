import type { Contact, FamilyEvent, LocalImage, Photo, Store, Tag } from './types';

export type KeyValue = { getItem(key: string): Promise<string | null>; setItem(key: string, value: string): Promise<void> };
type Db = {
  events: FamilyEvent[];
  albums: { id: string; title: string }[];
  photos: Photo[];
  tags: Tag[];
  contacts: Contact[];
};
const KEY = 'wanderi.data.v1';
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Keeps everything on this phone. `keep` copies a picked image somewhere permanent. */
export function localStore(storage: KeyValue, keep: (image: LocalImage) => Promise<string>): Store {
  const read = async (): Promise<Db> => {
    const text = await storage.getItem(KEY);
    return text ? JSON.parse(text) : { events: [], albums: [], photos: [], tags: [], contacts: [] };
  };
  // One change at a time, so two quick saves cannot overwrite each other.
  let queue: Promise<unknown> = Promise.resolve();
  const change = <T>(edit: (db: Db) => T): Promise<T> => {
    const run = queue.then(async () => {
      const db = await read();
      const result = edit(db);
      await storage.setItem(KEY, JSON.stringify(db));
      return result;
    });
    queue = run.catch(() => {});
    return run;
  };
  const upsert = <T extends { id: string }>(list: T[], item: T) => {
    const at = list.findIndex((x) => x.id === item.id);
    if (at < 0) list.push(item);
    else list[at] = item;
  };

  return {
    shared: false,
    listEvents: async () => (await read()).events,
    async saveEvent(event, picked) {
      const image = picked ? await keep(picked) : event.image;
      await change((db) => upsert(db.events, { ...event, image, id: event.id ?? newId() }));
    },
    async removeEvent(id) {
      await change((db) => {
        db.events = db.events.filter((e) => e.id !== id);
      });
    },
    async removePhoto(id) {
      await change((db) => {
        db.photos = db.photos.filter((p) => p.id !== id);
        db.tags = db.tags.filter((t) => t.photoId !== id);
      });
    },
    async removeContact(id) {
      await change((db) => {
        db.contacts = db.contacts.filter((c) => c.id !== id);
      });
    },
    async listAlbums() {
      const db = await read();
      return [...db.albums].reverse().map((album) => {
        const photos = db.photos.filter((p) => p.albumId === album.id);
        return { ...album, count: photos.length, cover: photos[0]?.uri ?? null };
      });
    },
    createAlbum: (title) =>
      change((db) => {
        const id = newId();
        db.albums.push({ id, title });
        return id;
      }),
    async renameAlbum(id, title) {
      await change((db) => {
        const album = db.albums.find((a) => a.id === id);
        if (album) album.title = title;
      });
    },
    listPhotos: async (albumId) => (await read()).photos.filter((p) => p.albumId === albumId),
    getPhoto: async (id) => (await read()).photos.find((p) => p.id === id) ?? null,
    async addPhoto(albumId, image) {
      const uri = await keep(image);
      await change((db) => db.photos.push({ id: newId(), albumId, uri, width: image.width, height: image.height }));
    },
    listTags: async (photoId) => (await read()).tags.filter((t) => t.photoId === photoId),
    async addTag(tag) {
      await change((db) => db.tags.push({ ...tag, id: newId() }));
    },
    async removeTag(id) {
      await change((db) => {
        db.tags = db.tags.filter((t) => t.id !== id);
      });
    },
    async searchPhotos(name) {
      const wanted = name.trim().toLowerCase();
      if (!wanted) return [];
      const db = await read();
      const ids = new Set(db.tags.filter((t) => t.name.toLowerCase().includes(wanted)).map((t) => t.photoId));
      return db.photos.filter((p) => ids.has(p.id));
    },
    async knownNames() {
      const db = await read();
      return [...new Set([...db.tags.map((t) => t.name), ...db.contacts.map((c) => c.name)])].sort();
    },
    listContacts: async () => (await read()).contacts.sort((a, b) => a.name.localeCompare(b.name)),
    async saveContact(contact) {
      await change((db) => upsert(db.contacts, { ...contact, id: contact.id ?? newId() }));
    },
  };
}
