import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  FlatList,
  StyleSheet,
} from 'react-native';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Header from '@/components/Header';
import TopicChip from '@/components/TopicChip';
import { api } from '@/services/api';
import { Album, DiscoverItem, Topic } from '@/types/models';
import { RootStackParamList, TabParamList } from '@/navigation/types';
import { colors, radius, spacing, typography } from '@/theme';

type DiscoverNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Discover'>,
  NativeStackNavigationProp<RootStackParamList>
>;

/* ---------- Memoized row pieces (stable across scrolls) ---------- */

const CircleCard = React.memo(function CircleCard({
  album,
  onPress,
}: {
  album: Album;
  onPress: (id: string) => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.circleCard, pressed && styles.pressed]}
      onPress={() => onPress(album.id)}
    >
      <Image
        source={{ uri: album.coverUri }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
        recyclingKey={album.id}
      />
      <View style={styles.circleOverlay} />
      <View style={styles.circleContent}>
        <Image
          source={{ uri: album.ownerAvatarUri }}
          style={styles.circleAvatar}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
        <Text style={[typography.subtitle, { color: colors.textPri }]} numberOfLines={1}>
          {album.name}
        </Text>
        <Text style={[typography.label, { color: colors.textSec }]} numberOfLines={1}>
          by {album.ownerName}
        </Text>
      </View>
    </Pressable>
  );
});

const MasonryTile = React.memo(function MasonryTile({
  item,
  onPressTag,
}: {
  item: DiscoverItem;
  onPressTag: (tag: string) => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.tile, { height: item.height }, pressed && styles.pressed]}
      onPress={item.topicTag ? () => onPressTag(item.topicTag as string) : undefined}
    >
      <Image
        source={{ uri: item.uri }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
        recyclingKey={item.id}
      />
      {item.topicTag ? (
        <View style={styles.tileTag}>
          <Text style={styles.tileTagText}>#{item.topicTag}</Text>
        </View>
      ) : null}
      <View style={styles.tileFooter}>
        <Text style={styles.tileFooterText} numberOfLines={1}>
          {item.albumName} · {item.ownerName}
        </Text>
      </View>
    </Pressable>
  );
});

function PlaceholderRow({ count, width, height }: { count: number; width: number; height: number }) {
  return (
    <View style={styles.placeholderRow}>
      {Array.from({ length: count }, (_, i) => (
        <View key={`ph-${i}`} style={[styles.placeholder, { width, height }]} />
      ))}
    </View>
  );
}

/* ------------------------------ Screen ------------------------------ */

export default function DiscoverScreen() {
  const navigation = useNavigation<DiscoverNavigation>();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [sharedAlbums, setSharedAlbums] = useState<Album[]>([]);
  const [feed, setFeed] = useState<DiscoverItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [t, s, f] = await Promise.all([
          api.getTopics(),
          api.getSharedAlbums(),
          api.getDiscoverFeed(),
        ]);
        if (!cancelled) {
          setTopics(t);
          setSharedAlbums(s);
          setFeed(f);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const q = query.trim().toLowerCase();

  // Live search filters every section client-side.
  const visibleTopics = useMemo(
    () =>
      q
        ? topics.filter(
            (t) => t.tag.toLowerCase().includes(q) || t.description.toLowerCase().includes(q),
          )
        : topics,
    [topics, q],
  );

  const visibleShared = useMemo(
    () =>
      q
        ? sharedAlbums.filter(
            (a) =>
              a.name.toLowerCase().includes(q) || a.ownerName.toLowerCase().includes(q),
          )
        : sharedAlbums,
    [sharedAlbums, q],
  );

  const visibleFeed = useMemo(
    () =>
      q
        ? feed.filter(
            (i) =>
              i.albumName.toLowerCase().includes(q) ||
              i.ownerName.toLowerCase().includes(q) ||
              (i.topicTag ?? '').toLowerCase().includes(q),
          )
        : feed,
    [feed, q],
  );

  const columns = useMemo(() => {
    const cols: DiscoverItem[][] = [[], []];
    visibleFeed.forEach((item, i) => {
      cols[i % 2].push(item);
    });
    return cols;
  }, [visibleFeed]);

  const openTopicById = useCallback(
    (topicId: string) => navigation.navigate('Discussions', { topicId }),
    [navigation],
  );

  const openTopicByTag = useCallback(
    (tag: string) => {
      const topic = topics.find((t) => t.tag === tag);
      navigation.navigate('Discussions', { topicId: topic?.id });
    },
    [topics, navigation],
  );

  const openShared = useCallback(
    (albumId: string) => navigation.navigate('SharedViewer', { albumId }),
    [navigation],
  );

  const noResults = q.length > 0 && visibleTopics.length === 0 && visibleShared.length === 0 && visibleFeed.length === 0;

  return (
    <View style={styles.container}>
      <Header wordmark="Discover" />
      <ScrollView
        stickyHeaderIndices={[0]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
      >
        {/* 1. Search bar (sticky, live filtering) */}
        <View style={styles.searchWrap}>
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color={colors.textMute} />
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder="Search topics, people, themes"
              placeholderTextColor={colors.textMute}
              autoCorrect={false}
            />
            {query.length > 0 ? (
              <Pressable hitSlop={8} onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={17} color={colors.textMute} />
              </Pressable>
            ) : (
              <Pressable hitSlop={8}>
                <Feather name="sliders" size={17} color={colors.textSec} />
              </Pressable>
            )}
          </View>
        </View>

        {noResults ? (
          <View style={styles.noResults}>
            <Ionicons name="telescope-outline" size={36} color={colors.textDim} />
            <Text style={[typography.body, { color: colors.textMute, marginTop: spacing.md }]}>
              Nothing in the archive matches “{query.trim()}”.
            </Text>
          </View>
        ) : (
          <>
            {/* 2. Trending Topics — virtualized carousel */}
            {visibleTopics.length > 0 ? (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={typography.subtitle}>Trending Topics</Text>
                  <Pressable hitSlop={8}>
                    <Text style={[typography.label, { color: colors.accent }]}>See all</Text>
                  </Pressable>
                </View>
                {loading ? (
                  <PlaceholderRow count={3} width={132} height={168} />
                ) : (
                  <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={visibleTopics}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.carousel}
                    initialNumToRender={3}
                    maxToRenderPerBatch={3}
                    windowSize={5}
                    removeClippedSubviews
                    renderItem={({ item }) => (
                      <TopicChip topic={item} onPress={() => openTopicById(item.id)} />
                    )}
                  />
                )}
              </>
            ) : null}

            {/* 3. From your circle — virtualized carousel */}
            {visibleShared.length > 0 || loading ? (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={typography.subtitle}>From your circle</Text>
                </View>
                {loading ? (
                  <PlaceholderRow count={2} width={200} height={240} />
                ) : (
                  <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={visibleShared}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.carousel}
                    initialNumToRender={2}
                    maxToRenderPerBatch={2}
                    windowSize={5}
                    removeClippedSubviews
                    renderItem={({ item }) => <CircleCard album={item} onPress={openShared} />}
                  />
                )}
              </>
            ) : null}

            {/* 4. Curated masonry */}
            {visibleFeed.length > 0 || loading ? (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={typography.subtitle}>Curated</Text>
                </View>
                {loading ? (
                  <PlaceholderRow count={2} width={0} height={220} />
                ) : (
                  <View style={styles.masonry}>
                    {columns.map((col, ci) => (
                      <View key={`col-${ci}`} style={styles.masonryCol}>
                        {col.map((item) => (
                          <MasonryTile key={item.id} item={item} onPressTag={openTopicByTag} />
                        ))}
                      </View>
                    ))}
                  </View>
                )}
              </>
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    paddingBottom: spacing.huge,
  },
  searchWrap: {
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    paddingHorizontal: spacing.lg,
    height: 44,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.textPri,
    fontSize: 14,
    paddingVertical: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  carousel: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  circleCard: {
    width: 200,
    height: 240,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface2,
  },
  circleOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  circleContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.md,
    gap: spacing.xs,
  },
  circleAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    marginBottom: spacing.xs,
  },
  masonry: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  masonryCol: {
    flex: 1,
    gap: spacing.md,
  },
  tile: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface2,
  },
  tileTag: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.overlay,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
  },
  tileTagText: {
    ...typography.label,
    color: colors.textPri,
    fontSize: 11,
  },
  tileFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
  },
  tileFooterText: {
    ...typography.label,
    color: colors.textPri,
    fontSize: 11,
  },
  placeholderRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  placeholder: {
    flexGrow: 1,
    borderRadius: radius.lg,
    backgroundColor: colors.surface2,
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.xxxl,
  },
  pressed: {
    opacity: 0.85,
  },
});
