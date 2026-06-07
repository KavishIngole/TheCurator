export type AccessMode = 'private' | 'selected' | 'group';
export type MediaType = 'image' | 'video' | 'thought';

export interface Person {
  id: string;
  name: string;
  handle?: string;
  avatarUri: string;
  bio?: string;
  website?: string;
  connectionCount?: number;
}

export interface Album {
  id: string;
  name: string;
  description?: string;
  coverUri: string;
  ownerId: string;
  ownerName: string;
  ownerHandle?: string;
  ownerAvatarUri: string;
  access: AccessMode;
  intimate?: boolean;
  sharedWith: string[];
  itemCount: number;
  sharedCount: number;
  dateCount: number;
  curationCount: number;
  createdAt: string;
  updatedLabel: string;
  location?: string;
  tags?: string[];
  contributors?: string[];
  isOwn: boolean;
}

export interface MediaItem {
  id: string;
  albumId: string;
  type: MediaType;
  uri?: string;
  text?: string;
  caption?: string;
  durationSec?: number;
  createdAt: string;
}

export interface Topic {
  id: string;
  tag: string;
  description: string;
  postCount: number;
  coverUri: string;
  recommended?: boolean;
}

export interface DiscussionReply {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatarUri: string;
  body: string;
  upvotes: number;
  timeAgo: string;
}

export interface DiscussionThread extends Omit<DiscussionReply, 'id'> {
  id: string;
  topicId: string;
  replies?: DiscussionReply[];
}

export interface DiscoverItem {
  id: string;
  uri: string;
  height: number;
  ownerName: string;
  albumName: string;
  topicTag?: string;
}
