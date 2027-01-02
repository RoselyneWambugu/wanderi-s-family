import type { SupabaseClient } from '@supabase/supabase-js';
import type { Contact, FamilyEvent, LocalImage, Photo, Store, Tag } from './types';

const BUCKET = 'media';

const plain = (message: string) =>
  /network request failed|failed to fetch|fetch failed|unknownhost|unable to resolve host|timed? ?out/i.test(message) ? 'No internet connection. Check your data or Wi-Fi and try again.' : message;

/** Shares everything between phones through Supabase. */
export function remoteStore(db: SupabaseClient, readBytes: (uri: string) => Promise<ArrayBuffer>): Store {
  const check = <T>(result: { data: T; error: { message: string } | null }): NonNullable<T> => {
    if (result.error) throw new Error(plain(result.error.message));
    return result.data as NonNullable<T>;
  };
  // The database hands out at most 1000 rows at a time, so ask until there are no more.
  const all = async (page: (from: number, to: number) => PromiseLike<{ data: any[] | null; error: { message: string } | null }>) => {
    const rows: any[] = [];
    for (let from = 0; ; from += 1000) {
      const got = check(await page(from, from + 999));
      rows.push(...got);
      if (got.length < 1000) return rows;
    }
  };
  const url = (path: string) => db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  const upload = async (folder: string, image: LocalImage) => {
    const path = `${folder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    check(await db.storage.from(BUCKET).upload(path, await readBytes(image.uri), { contentType: 'image/jpeg' }));
    return path;
  };
  const toPhoto = (r: any): Photo => ({ id: r.id, albumId: r.album_id, uri: url(r.path), width: r.width, height: r.height });
  // The stored value is the bucket path; screens get the full address.
  const pathOf = (address: string | null) => (address ? decodeURIComponent(address.split(`/${BUCKET}/`)[1] ?? '') || null : null);

  // Hidden rather than erased, so a mistake can be undone in the database.
  const hide = async (table: 'events' | 'photos' | 'contacts', id: string) => {
    const row = check(await db.from(table).update({ deleted_at: new Date().toISOString() }).eq('id', id).select('id').maybeSingle());
    if (!row) throw new Error('This could not be deleted.');
  };

  return {
    shared: true,
    removeEvent: (id) => hide('events', id),
    removePhoto: (id) => hide('photos', id),
    removeContact: (id) => hide('contacts', id),
    async listEvents() {
      return check(await db.from('events').select('*').is('deleted_at', null)).map(
        (r: any): FamilyEvent => ({
          id: r.id,
          title: r.title,
          description: r.description,
          location: r.location,
          host: r.host,
          startsAt: r.starts_at,
          yearly: r.yearly,
          image: r.image_path ? url(r.image_path) : null,
        }),
      );
    },
    async saveEvent(e, picked) {
      const row = {
        title: e.title,
        description: e.description,
        location: e.location,
        host: e.host,
        starts_at: e.startsAt,
        yearly: e.yearly,
        image_path: picked ? await upload('events', picked) : pathOf(e.image),
      };
      check(e.id ? await db.from('events').update(row).eq('id', e.id) : await db.from('events').insert(row));
    },
    async listAlbums() {
      const rows = check(await db.from('albums').select('id,title,photos(path,created_at,deleted_at)').order('created_at', { ascending: false }));
      return rows.map((r: any) => {
        const kept = r.photos.filter((p: any) => !p.deleted_at);
        const first = [...kept].sort((a: any, b: any) => a.created_at.localeCompare(b.created_at))[0];
        return { id: r.id, title: r.title, count: kept.length, cover: first ? url(first.path) : null };
      });
    },
    async createAlbum(title) {
      return (check(await db.from('albums').insert({ title }).select('id').single()) as any).id;
    },
    async renameAlbum(id, title) {
      // A refused update changes no rows without an error, so ask for the row back.
      const row = check(await db.from('albums').update({ title }).eq('id', id).select('id').maybeSingle());
      if (!row) throw new Error('The album could not be renamed.');
    },
    async listPhotos(albumId) {
      return (await all((a, b) => db.from('photos').select('*').eq('album_id', albumId).is('deleted_at', null).order('created_at').order('id').range(a, b))).map(toPhoto);
    },
    async getPhoto(id) {
      const row = check(await db.from('photos').select('*').eq('id', id).is('deleted_at', null).maybeSingle());
      return row ? toPhoto(row) : null;
    },
    async addPhoto(albumId, image) {
      const path = await upload(`albums/${albumId}`, image);
      check(await db.from('photos').insert({ album_id: albumId, path, width: image.width, height: image.height }));
    },
    async listTags(photoId) {
      return check(await db.from('tags').select('*').eq('photo_id', photoId)).map(
        (r: any): Tag => ({ id: r.id, photoId: r.photo_id, name: r.name, x: r.x, y: r.y }),
      );
    },
    async addTag(t) {
      check(await db.from('tags').insert({ photo_id: t.photoId, name: t.name, x: t.x, y: t.y }));
    },
    async removeTag(id) {
      check(await db.from('tags').delete().eq('id', id));
    },
    async searchPhotos(name) {
      const wanted = name.trim().replace(/[\\%_]/g, '\\$&');
      if (!wanted) return [];
      const rows = await all((a, b) => db.from('tags').select('photos(*)').ilike('name', `%${wanted}%`).order('id').range(a, b));
      const unique = new Map(rows.filter((r: any) => !r.photos.deleted_at).map((r: any) => [r.photos.id, toPhoto(r.photos)]));
      return [...unique.values()];
    },
    async knownNames() {
      const tags = await all((a, b) => db.from('tags').select('name').order('id').range(a, b));
      const contacts = check(await db.from('contacts').select('name').is('deleted_at', null));
      return [...new Set([...tags, ...contacts].map((r: any) => r.name as string))].sort();
    },
    async listContacts() {
      return check(await db.from('contacts').select('id,name,relation,phone,email,town').is('deleted_at', null).order('name')) as Contact[];
    },
    async saveContact({ id, ...row }) {
      const result = id ? await db.from('contacts').update(row).eq('id', id) : await db.from('contacts').insert(row);
      // The database refuses a number twice, even if two phones save it at the same moment.
      if (result.error?.message.includes('contacts_phone_key')) throw new Error('Someone is already listed with this number.');
      check(result);
    },
  };
}
