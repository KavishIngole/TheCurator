import { useCallback, useEffect, useState } from 'react';
import { Album } from '@/types/models';
import { api } from '@/services/api';

// Session-level cache: screens render instantly from the last known data
// while a silent refresh runs in the background. Avoids loading-spinner
// flashes on every mount / focus.
let albumsListCache: Album[] | null = null;
const albumEntryCache = new Map<string, Album>();

export function useAlbums(): {
  albums: Album[];
  loading: boolean;
  refresh: () => Promise<void>;
} {
  const [albums, setAlbums] = useState<Album[]>(() => albumsListCache ?? []);
  const [loading, setLoading] = useState<boolean>(albumsListCache === null);

  const refresh = useCallback(async () => {
    if (albumsListCache === null) {
      setLoading(true);
    }
    try {
      const data = await api.getAlbums();
      albumsListCache = data;
      for (const album of data) {
        albumEntryCache.set(album.id, album);
      }
      setAlbums(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { albums, loading, refresh };
}

export function useAlbum(id: string): {
  album: Album | undefined;
  loading: boolean;
  refresh: () => Promise<void>;
} {
  const [album, setAlbum] = useState<Album | undefined>(() => albumEntryCache.get(id));
  const [loading, setLoading] = useState<boolean>(!albumEntryCache.has(id));

  const refresh = useCallback(async () => {
    if (!albumEntryCache.has(id)) {
      setLoading(true);
    }
    try {
      const data = await api.getAlbum(id);
      if (data) {
        albumEntryCache.set(id, data);
      }
      setAlbum(data);
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Re-fetches when `id` changes; cached entry shows instantly meanwhile.
  useEffect(() => {
    setAlbum(albumEntryCache.get(id));
    void refresh();
  }, [id, refresh]);

  return { album, loading, refresh };
}
