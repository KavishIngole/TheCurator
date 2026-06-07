import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  useWindowDimensions,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Header from '@/components/Header';
import AccessBadge from '@/components/AccessBadge';
import StatBlock from '@/components/StatBlock';
import FeedItem from '@/components/FeedItem';
import { useAlbum } from '@/hooks/useAlbums';
import { api } from '@/services/api';
import { MediaItem } from '@/types/models';
import { RootStackParamList } from '@/navigation/types';
import { colors, radius, spacing, typography } from '@/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AlbumView'>;

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Gallery densities, like a phone's photos app: pinch out for bigger tiles,
// pinch in for more per row.
const COLUMN_STEPS = [1, 2, 3, 5] as const;
const GRID_GAP = 2;

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function AlbumViewScreen({ navigation, route }: Props) {
  const { albumId } = route.params;
  const { width } = useWindowDimensions();
  const { album, loading, refresh } = useAlbum(albumId);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [zoomIndex, setZoomIndex] = useState(2); // default: 3 columns

  const columns = COLUMN_STEPS[zoomIndex];
  const tileSize = (width - spacing.lg * 2 - GRID_GAP * (columns - 1)) / columns;

  useEffect(() => {
    let cancelled = false;
    void api.getMediaForAlbum(albumId).then((m) => {
      if (!cancelled) {
        setMedia(m);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [albumId]);

  // Refresh album when screen regains focus (e.g. after AccessControl).
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      void refresh();
      void api.getMediaForAlbum(albumId).then(setMedia);
    });
    return unsubscribe;
  }, [navigation, refresh, albumId]);

  const setZoom = useCallback((updater: (i: number) => number) => {
    setZoomIndex((i) => {
      const next = Math.min(COLUMN_STEPS.length - 1, Math.max(0, updater(i)));
      if (next !== i) {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      }
      return next;
    });
  }, []);

  // Pinch out (scale > 1) → fewer, larger tiles. Pinch in → denser grid.
  const pinch = useMemo(
    () =>
      Gesture.Pinch()
        .runOnJS(true)
        .onEnd((e) => {
          if (e.scale > 1.2) {
            setZoom((i) => i - 1);
          } else if (e.scale < 0.8) {
            setZoom((i) => i + 1);
          }
        }),
    [setZoom],
  );

  if (loading && !album) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!album) {
    return (
      <View style={styles.container}>
        <Header title="Album" onBack={() => navigation.goBack()} />
        <View style={styles.loading}>
          <Text style={typography.body}>Album not found.</Text>
        </View>
      </View>
    );
  }

  const renderHeader = () => (
    <View>
      {/* Hero */}
      <View style={styles.hero}>
        <Image
          source={{ uri: album.coverUri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={250}
          cachePolicy="memory-disk"
        />
        <View style={styles.heroOverlay} />
        <View style={styles.heroBadges}>
          <View style={styles.heroBadge}>
            <AccessBadge mode={album.access} />
          </View>
          {album.intimate ? (
            <View style={styles.intimatePill}>
              <Ionicons name="finger-print" size={11} color={colors.accent} />
              <Text style={styles.intimateText}>INTIMATE</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Title */}
      <View style={styles.titleBlock}>
        <Text style={typography.display}>{album.name}</Text>
        {album.description ? (
          <Text style={[typography.body, { marginTop: spacing.sm }]}>{album.description}</Text>
        ) : null}
        {album.location ? (
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color={colors.textMute} />
            <Text style={[typography.label, { color: colors.textMute }]}>{album.location}</Text>
          </View>
        ) : null}
      </View>

      {/* Stats */}
      <View style={styles.statsWrap}>
        <StatBlock
          stats={[
            { label: 'Items', value: album.itemCount },
            { label: 'Contributors', value: album.contributors?.length ?? 1 },
            { label: 'Dates', value: album.dateCount },
          ]}
        />
      </View>

      {/* Action chips */}
      <View style={styles.chipsRow}>
        <Pressable
          style={styles.chip}
          onPress={() => navigation.navigate('AccessControl', { albumId: album.id })}
        >
          <Ionicons name="key-outline" size={15} color={colors.accent} />
          <Text style={styles.chipText}>Edit Access</Text>
        </Pressable>
        <Pressable
          style={styles.chip}
          onPress={() => navigation.navigate('AddMedia', { presetAlbumId: album.id })}
        >
          <Ionicons name="add-circle-outline" size={15} color={colors.accent} />
          <Text style={styles.chipText}>Add to Album</Text>
        </Pressable>
      </View>

      {/* Tags */}
      {album.tags && album.tags.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagsRow}
        >
          {album.tags.map((tag) => (
            <View key={tag} style={styles.tagPill}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
        </ScrollView>
      ) : null}

      {/* Gallery toolbar */}
      <View style={styles.galleryBar}>
        <Text style={[typography.caption, { color: colors.textMute }]}>
          Gallery · pinch to zoom
        </Text>
        <View style={styles.zoomControls}>
          <Pressable
            hitSlop={8}
            onPress={() => setZoom((i) => i + 1)}
            disabled={zoomIndex === COLUMN_STEPS.length - 1}
            style={[styles.zoomBtn, zoomIndex === COLUMN_STEPS.length - 1 && styles.zoomBtnOff]}
          >
            <Ionicons name="remove" size={16} color={colors.textSec} />
          </Pressable>
          <Pressable
            hitSlop={8}
            onPress={() => setZoom((i) => i - 1)}
            disabled={zoomIndex === 0}
            style={[styles.zoomBtn, zoomIndex === 0 && styles.zoomBtnOff]}
          >
            <Ionicons name="add" size={16} color={colors.textSec} />
          </Pressable>
        </View>
      </View>
    </View>
  );

  const renderTile = ({ item }: { item: MediaItem }) => {
    if (columns === 1) {
      return (
        <View style={styles.feedItemWrap}>
          <FeedItem item={item} />
        </View>
      );
    }
    if (item.type === 'thought') {
      return (
        <View style={[styles.tile, styles.thoughtTile, { width: tileSize, height: tileSize }]}>
          <Text style={styles.thoughtQuote}>“</Text>
          <Text
            style={[styles.thoughtText, columns >= 5 && styles.thoughtTextDense]}
            numberOfLines={columns >= 5 ? 3 : 5}
          >
            {item.text}
          </Text>
        </View>
      );
    }
    return (
      <View style={[styles.tile, { width: tileSize, height: tileSize }]}>
        <Image
          source={{ uri: item.uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
          cachePolicy="memory-disk"
          recyclingKey={item.id}
        />
        {item.type === 'video' ? (
          <>
            <View style={styles.tilePlay}>
              <Ionicons name="play" size={columns >= 5 ? 10 : 14} color={colors.textPri} />
            </View>
            {typeof item.durationSec === 'number' && columns <= 3 ? (
              <View style={styles.tileDuration}>
                <Text style={styles.tileDurationText}>{formatDuration(item.durationSec)}</Text>
              </View>
            ) : null}
          </>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header
        title={album.name}
        onBack={() => navigation.goBack()}
        rightSlot={
          <Pressable hitSlop={8}>
            <MaterialIcons name="more-horiz" size={24} color={colors.textPri} />
          </Pressable>
        }
      />
      <GestureDetector gesture={pinch}>
        <FlatList
          key={`gallery-${columns}`}
          data={media}
          keyExtractor={(item) => item.id}
          numColumns={columns}
          columnWrapperStyle={columns > 1 ? styles.gridRow : undefined}
          ListHeaderComponent={renderHeader()}
          contentContainerStyle={styles.listContent}
          initialNumToRender={columns * 4}
          maxToRenderPerBatch={columns * 4}
          windowSize={7}
          removeClippedSubviews
          showsVerticalScrollIndicator={false}
          renderItem={renderTile}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[typography.body, { color: colors.textMute }]}>
                Nothing in this album yet.
              </Text>
            </View>
          }
        />
      </GestureDetector>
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
    backgroundColor: colors.bg,
  },
  listContent: {
    paddingBottom: spacing.huge,
  },
  hero: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: colors.surface2,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  heroBadges: {
    position: 'absolute',
    left: spacing.lg,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  heroBadge: {
    backgroundColor: colors.overlay,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  intimatePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.overlay,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  intimateText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.accent,
  },
  titleBlock: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  statsWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  chipsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    gap: spacing.md,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
  },
  chipText: {
    ...typography.label,
    color: colors.textPri,
  },
  tagsRow: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  tagPill: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  tagText: {
    ...typography.label,
    color: colors.textSec,
  },
  galleryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  zoomControls: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  zoomBtn: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomBtnOff: {
    opacity: 0.35,
  },
  gridRow: {
    paddingHorizontal: spacing.lg,
    gap: GRID_GAP,
    marginBottom: GRID_GAP,
  },
  tile: {
    backgroundColor: colors.surface2,
    overflow: 'hidden',
    borderRadius: 2,
  },
  tilePlay: {
    position: 'absolute',
    top: spacing.xs + 2,
    left: spacing.xs + 2,
  },
  tileDuration: {
    position: 'absolute',
    right: spacing.xs,
    bottom: spacing.xs,
    backgroundColor: colors.overlay,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 1,
  },
  tileDurationText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textPri,
  },
  thoughtTile: {
    backgroundColor: colors.surface,
    borderLeftWidth: 2,
    borderLeftColor: colors.accent,
    padding: spacing.sm + 2,
  },
  thoughtQuote: {
    fontSize: 18,
    lineHeight: 20,
    fontFamily: serif,
    color: colors.accent,
  },
  thoughtText: {
    fontSize: 12,
    lineHeight: 16,
    fontStyle: 'italic',
    color: colors.textPri,
  },
  thoughtTextDense: {
    fontSize: 10,
    lineHeight: 13,
  },
  feedItemWrap: {
    paddingHorizontal: spacing.lg,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.huge,
  },
});
