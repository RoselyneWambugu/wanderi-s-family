export type FamilyEvent = {
  id: string;
  title: string;
  description: string;
  location: string;
  host: string;
  startsAt: string; // ISO date-time
  yearly: boolean;
  image: string | null;
};
export type EventInput = Omit<FamilyEvent, 'id'> & { id?: string };
export type Album = { id: string; title: string; count: number; cover: string | null };
export type Photo = { id: string; albumId: string; uri: string; width: number; height: number };
export type Tag = { id: string; photoId: string; name: string; x: number; y: number }; // x, y from 0 to 1
export type Contact = { id: string; name: string; relation: string; phone: string; email: string; town: string };
export type ContactInput = Omit<Contact, 'id'> & { id?: string };
export type LocalImage = { uri: string; width: number; height: number };

export interface Store {
  shared: boolean;
  listEvents(): Promise<FamilyEvent[]>;
  /** `image` may be a file just picked on this phone; the store keeps its own copy. */
  saveEvent(event: EventInput, pickedImage?: LocalImage): Promise<void>;
  removeEvent(id: string): Promise<void>;
  removePhoto(id: string): Promise<void>;
  removeContact(id: string): Promise<void>;
  listAlbums(): Promise<Album[]>;
  createAlbum(title: string): Promise<string>;
  renameAlbum(id: string, title: string): Promise<void>;
  listPhotos(albumId: string): Promise<Photo[]>;
  getPhoto(id: string): Promise<Photo | null>;
  addPhoto(albumId: string, image: LocalImage): Promise<void>;
  listTags(photoId: string): Promise<Tag[]>;
  addTag(tag: Omit<Tag, 'id'>): Promise<void>;
  removeTag(id: string): Promise<void>;
  searchPhotos(name: string): Promise<Photo[]>;
  knownNames(): Promise<string[]>;
  listContacts(): Promise<Contact[]>;
  saveContact(contact: ContactInput): Promise<void>;
}
