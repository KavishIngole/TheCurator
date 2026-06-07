import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import Header from '@/components/Header';
import MomentCard from '@/components/MomentCard';
import AlbumStoryItem from '@/components/AlbumStoryItem';
import { useAlbums } from '@/hooks/useAlbums';
import { api } from '@/services/api';
import { Album, MediaItem } from '@/types/models';
import { RootStackParamList, TabParamList } from '@/navigation/types';
import { colors, radius, spacing, typography } from '@/theme';

type HomeNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface FeedEntry {
  item: MediaItem;
  album: Album;
}

// The gathering is finite by design: a handful of recent moments, an
// explicit end, and nothing more to scroll. No infinite feed, ever.
const GATHERING_SIZE = 6;

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

export default function HomeScreen() {
  const navigation = useNavigation<HomeNavigation>();
  const { albums, loading } = useAlbums();
  const [mediaByAlbum, setMediaByAlbum] = useState<Record<string, MediaItem[]>>({});

  const albumIds = albums.map((a) => a.id).join(',');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const entries = await Promise.all(
        albums.map(async (a) => [a.id, await api.getMediaForAlbum(a.id)] as const),
      );
      if (!cancelled) {
        setMediaByAlbum(Object.fromEntries(entries));
      }
    };
    if (albums.length > 0) {
      void load();
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [albumIds]);

  // A bounded gathering: the newest few moments across your circle — that's it.
  const gathering = useMemo<FeedEntry[]>(() => {
    const byId = new Map(albums.map((a) => [a.id, a] as const));
    const entries: FeedEntry[] = [];
    for (const [albumId, items] of Object.entries(mediaByAlbum)) {
      const album = byId.get(albumId);
      if (!album) {
        continue;
      }
      for (const item of items) {
        entries.push({ item, album });
      }
    }
    return entries
      .sort(
        (a, b) => new Date(b.item.createdAt).getTime() - new Date(a.item.createdAt).getTime(),
      )
      .slice(0, GATHERING_SIZE);
  }, [albums, mediaByAlbum]);

  const openAlbum = useCallback(
    (album: Album) => {
      if (album.isOwn) {
        navigation.navigate('AlbumView', { albumId: album.id });
      } else {
        navigation.navigate('SharedViewer', { albumId: album.id });
      }
    },
    [navigation],
  );

  const renderShelf = () => (
    <View>
      <Text style={styles.shelfLabel}>Collections</Text>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={albums}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.shelfContent}
        ListHeaderComponent={
          <AlbumStoryItem
            label="New album"
            isCreate
            onPress={() => navigation.navigate('CreateAlbum')}
          />
        }
        renderItem={({ item }) => (
          <AlbumStoryItem
            label={item.name}
            imageUri={item.coverUri}
            isPrivate={item.access === 'private'}
            onPress={() => openAlbum(item)}
          />
        )}
        style={styles.shelf}
      />
      {gathering.length > 0 ? (
        <Text style={styles.feedLabel}>
          TODAY'S GATHERING — {gathering.length} MOMENT{gathering.length === 1 ? '' : 'S'}, THEN
          YOU'RE DONE
        </Text>
      ) : null}
    </View>
  );

  // A deliberate full stop instead of an endless tail.
  const renderEnd = () =>
    gathering.length > 0 ? (
      <View style={styles.endCard}>
        <Text style={styles.endMark}>❧</Text>
        <Text style={styles.endTitle}>That's everything.</Text>
        <Text style={styles.endBody}>
          Your circle shared {gathering.length} moment{gathering.length === 1 ? '' : 's'}. There
          is nothing below this line — the archive doesn't scroll forever.
        </Text>
        <View style={styles.endActions}>
          <Pressable
            style={styles.endChip}
            onPress={() => navigation.navigate('AddMedia')}
          >
            <Ionicons name="create-outline" size={15} color={colors.accent} />
            <Text style={styles.endChipText}>Add a moment</Text>
          </Pressable>
          <Pressable
            style={styles.endChip}
            onPress={() => navigation.navigate('CreateAlbum')}
          >
            <Ionicons name="albums-outline" size={15} color={colors.accent} />
            <Text style={styles.endChipText}>Start an album</Text>
          </Pressable>
        </View>
      </View>
    ) : null;

  const showSpinner = loading && albums.length === 0;

  return (
    <View style={styles.container}>
      <Header
        wordmark="The Curator"
        rightSlot={
          <Pressable hitSlop={8}>
            <Ionicons name="search-outline" size={22} color={colors.textSec} />
          </Pressable>
        }
      />
      {showSpinner ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={gathering}
          keyExtractor={(entry) => entry.item.id}
          ListHeaderComponent={renderShelf()}
          ListFooterComponent={renderEnd()}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item: entry, index }) => (
            <View>
              <Text style={styles.positionStamp}>
                {index + 1} OF {gathering.length}
              </Text>
              <MomentCard
                item={entry.item}
                album={entry.album}
                onPress={() => openAlbum(entry.album)}
              />
            </View>
          )}
          contentContainerStyle={styles.listContent}
          initialNumToRender={3}
          maxToRenderPerBatch={3}
          windowSize={7}
          removeClippedSubviews
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[typography.body, { color: colors.textMute }]}>
                Nothing in the archive yet.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shelf: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSoft,
  },
  shelfLabel: {
    ...typography.caption,
    color: colors.textMute,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  shelfContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  feedLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.4,
    color: colors.textMute,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  positionStamp: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: colors.textDim,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSoft,
    marginVertical: spacing.sm,
  },
  listContent: {
    paddingBottom: spacing.huge,
  },
  endCard: {
    alignItems: 'center',
    paddingHorizontal: spacing.xxxl,
    paddingTop: spacing.huge,
    paddingBottom: spacing.xl,
  },
  endMark: {
    fontSize: 28,
    lineHeight: 32,
    fontFamily: serif,
    color: colors.accentDim,
  },
  endTitle: {
    fontSize: 22,
    fontWeight: '600',
    fontFamily: serif,
    fontStyle: 'italic',
    color: colors.textPri,
    marginTop: spacing.md,
  },
  endBody: {
    ...typography.body,
    color: colors.textMute,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  endActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  endChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
  },
  endChipText: {
    ...typography.label,
    color: colors.textPri,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.huge,
  },
});
