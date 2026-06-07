export type RootStackParamList = {
  Tabs: undefined;
  AlbumView: { albumId: string };
  CreateAlbum: undefined;
  AddMedia: { presetAlbumId?: string } | undefined;
  AccessControl: { albumId: string };
  SharedViewer: { albumId: string };
};

export type TabParamList = {
  Home: undefined;
  Discussions: { topicId?: string } | undefined;
  Create: undefined;
  Discover: undefined;
  Profile: undefined;
};
