import {
  AccessMode,
  Album,
  DiscoverItem,
  DiscussionThread,
  MediaItem,
  Person,
  Topic,
} from '@/types/models';
import { ALBUMS, MEDIA_ITEMS } from '@/data/albums.mock';
import { CURRENT_USER, PEOPLE } from '@/data/people.mock';
import { TOPICS } from '@/data/topics.mock';
import { DISCUSSIONS } from '@/data/discussions.mock';
import { DISCOVER_ITEMS } from '@/data/discover.mock';

const LATENCY_MS = 220;

const delay = (ms: number = LATENCY_MS) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

// Mutable in-memory session state (changes persist for the session only).
let albumsState: Album[] = ALBUMS.map((a) => ({ ...a }));
let mediaState: MediaItem[] = MEDIA_ITEMS.map((m) => ({ ...m }));
let discussionsState: DiscussionThread[] = DISCUSSIONS.map((d) => ({
  ...d,
  replies: d.replies?.map((r) => ({ ...r })),
}));

const cloneThread = (d: DiscussionThread): DiscussionThread => ({
  ...d,
  replies: d.replies?.map((r) => ({ ...r })),
});

export interface CreateAlbumInput {
  name: string;
  description?: string;
  coverUri: string;
  access: AccessMode;
  sharedWith?: string[];
}

export interface UpdateAccessPatch {
  access: AccessMode;
  sharedWith?: string[];
  intimate?: boolean;
}

export const api = {
  async getAlbums(): Promise<Album[]> {
    await delay();
    // Hide intimate albums unless they belong to the current user.
    return albumsState.filter((a) => !a.intimate || a.isOwn).map((a) => ({ ...a }));
  },

  async getOwnedAlbums(): Promise<Album[]> {
    await delay();
    return albumsState.filter((a) => a.isOwn).map((a) => ({ ...a }));
  },

  async getSharedAlbums(): Promise<Album[]> {
    await delay();
    return albumsState.filter((a) => !a.isOwn).map((a) => ({ ...a }));
  },

  async getAlbum(id: string): Promise<Album | undefined> {
    await delay();
    const album = albumsState.find((a) => a.id === id);
    return album ? { ...album } : undefined;
  },

  async createAlbum(input: CreateAlbumInput): Promise<Album> {
    await delay();
    const album: Album = {
      id: 'a' + Date.now(),
      name: input.name,
      description: input.description,
      coverUri: input.coverUri,
      ownerId: CURRENT_USER.id,
      ownerName: CURRENT_USER.name,
      ownerHandle: CURRENT_USER.handle,
      ownerAvatarUri: CURRENT_USER.avatarUri,
      access: input.access,
      intimate: false,
      sharedWith: input.sharedWith ?? [],
      itemCount: 0,
      sharedCount: input.sharedWith?.length ?? 0,
      dateCount: 0,
      curationCount: 0,
      createdAt: new Date().toISOString(),
      updatedLabel: 'JUST NOW',
      isOwn: true,
    };
    albumsState = [...albumsState, album];
    return { ...album };
  },

  async updateAlbumAccess(albumId: string, patch: UpdateAccessPatch): Promise<Album> {
    await delay();
    const idx = albumsState.findIndex((a) => a.id === albumId);
    if (idx === -1) {
      throw new Error(`Album ${albumId} not found`);
    }
    const prev = albumsState[idx];
    const next: Album = {
      ...prev,
      access: patch.access,
      sharedWith: patch.sharedWith ?? prev.sharedWith,
      intimate: patch.access !== 'private' ? false : patch.intimate ?? prev.intimate,
    };
    next.sharedCount = next.access === 'private' ? 0 : next.sharedWith.length;
    albumsState = albumsState.map((a, i) => (i === idx ? next : a));
    return { ...next };
  },

  async getMediaForAlbum(albumId: string): Promise<MediaItem[]> {
    await delay();
    return mediaState.filter((m) => m.albumId === albumId).map((m) => ({ ...m }));
  },

  async addMedia(
    albumId: string,
    items: Omit<MediaItem, 'id' | 'albumId' | 'createdAt'>[],
  ): Promise<MediaItem[]> {
    await delay();
    const now = Date.now();
    const created: MediaItem[] = items.map((item, index) => ({
      ...item,
      id: 'm' + now + index,
      albumId,
      createdAt: new Date().toISOString(),
    }));
    mediaState = [...mediaState, ...created];
    albumsState = albumsState.map((a) =>
      a.id === albumId
        ? { ...a, itemCount: a.itemCount + created.length, updatedLabel: 'JUST NOW' }
        : a,
    );
    return created.map((m) => ({ ...m }));
  },

  async getPeople(): Promise<Person[]> {
    await delay();
    return PEOPLE.map((p) => ({ ...p }));
  },

  async getCurrentUser(): Promise<Person> {
    await delay();
    return { ...CURRENT_USER };
  },

  async getTopics(): Promise<Topic[]> {
    await delay();
    return TOPICS.map((t) => ({ ...t }));
  },

  async getDiscussions(topicId?: string): Promise<DiscussionThread[]> {
    await delay();
    const threads = topicId
      ? discussionsState.filter((d) => d.topicId === topicId)
      : discussionsState;
    return threads.map(cloneThread);
  },

  async getMyDiscussions(): Promise<DiscussionThread[]> {
    await delay();
    return discussionsState
      .filter((d) => d.authorId === CURRENT_USER.id)
      .map(cloneThread);
  },

  async postDiscussion(topicId: string, body: string): Promise<DiscussionThread> {
    await delay();
    const thread: DiscussionThread = {
      id: 'd' + Date.now(),
      topicId,
      authorId: CURRENT_USER.id,
      authorName: CURRENT_USER.name,
      authorAvatarUri: CURRENT_USER.avatarUri,
      body,
      upvotes: 0,
      timeAgo: 'now',
    };
    discussionsState = [thread, ...discussionsState];
    return cloneThread(thread);
  },

  async getDiscoverFeed(): Promise<DiscoverItem[]> {
    await delay();
    return DISCOVER_ITEMS.map((d) => ({ ...d }));
  },
};
