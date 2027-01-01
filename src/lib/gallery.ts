import type { Photo } from '../data/types';

// The set the open photo came from (an album or a search), so it can be swiped through.
let photos: Photo[] = [];
export const setGallery = (list: Photo[]) => {
  photos = list;
};
export const galleryFor = (id: string): Photo[] => (photos.some((p) => p.id === id) ? photos : []);
