import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Header from '@/components/Header';
import FeedItem from '@/components/FeedItem';
import { useAlbum } from '@/hooks/useAlbums';
import { api } from '@/services/api';
import { MediaItem } from '@/types/models';
import { RootStackParamList } from '@/navigation/types';
import { colors, radius, spacing, typography } from '@/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'SharedViewer'>;

export default function SharedViewerScreen({ navigation, route }: Props) {
  const { albumId } = route.params;
  const { album, loading } = useAlbum(albumId);
  const [media, setMedia] = useState<MediaItem[]>([]);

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

  const breakdown = useMemo(() => {
    const photos = media.filter((m) => m.type === 'image').length;
    const videos = media.filter((m) => m.type === 'video').length;
    const thoughts = media.filter((m) => m.type === 'thought').length;
    return { photos, videos, thoughts };
  }, [media]);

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
        <Header title="Shared with you" onBack={() => navigation.goBack()} />
        <View style={styles.loading}>
          <Text style={typography.body}>Album not found.</Text>
        </View>
      </View>
    );
  }

  const renderHeader = () => (
    <View>
      {/* Top banner */}
      <View style={styles.banner}>
        <Image source={{ uri: album.ownerAvatarUri }} style={styles.bannerAvatar} contentFit="cover" />
        <Text style={[typography.label, styles.bannerText]}>
          {album.ownerName} shared this album with you · {album.updatedLabel}
        </Text>
        <View style={styles.eyeBadge}>
          <Ionicons name="eye-outline" size={14} color={colors.accent} />
        </View>
      </View>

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
        <View style={styles.sharedPill}>
          <Ionicons name="people" size={11} color={colors.accent} />
          <Text style={styles.sharedPillText}>SHARED WITH YOU</Text>
        </View>
      </View>

      {/* Title */}
      <View style={styles.titleBlock}>
        <Text style={typography.display}>{album.name}</Text>
        {album.description ? (
          <Text style={[typography.body, { marginTop: spacing.sm }]}>{album.description}</Text>
        ) : null}
      </View>

      {/* Meta grid */}
      <View style={styles.metaGrid}>
        <View style={styles.metaCell}>
          <Text style={styles.metaValue}>{album.itemCount}</Text>
          <Text style={styles.metaLabel}>ITEMS</Text>
        </View>
        <View style={styles.metaDivider} />
        <View style={styles.metaCell}>
          <Text style={styles.metaValue}>{album.contributors?.length ?? 1}</Text>
          <Text style={styles.metaLabel}>CONTRIBUTORS</Text>
        </View>
        <View style={styles.metaDivider} />
        <View style={styles.metaCell}>
          <Text style={styles.metaValue}>{album.dateCount}</Text>
          <Text style={styles.metaLabel}>DATES</Text>
        </View>
      </View>

      {/* Type breakdown chips */}
      <View style={styles.breakdownRow}>
        <View style={styles.breakdownChip}>
          <Ionicons name="image-outline" size={14} color={colors.textSec} />
          <Text style={styles.breakdownText}>{breakdown.photos} photos</Text>
        </View>
        <View style={styles.breakdownChip}>
          <Ionicons name="videocam-outline" size={14} color={colors.textSec} />
          <Text style={styles.breakdownText}>{breakdown.videos} videos</Text>
        </View>
        <View style={styles.breakdownChip}>
          <Ionicons name="chatbox-ellipses-outline" size={14} color={colors.textSec} />
          <Text style={styles.breakdownText}>{breakdown.thoughts} thoughts</Text>
        </View>
      </View>

      {/* Location + tags */}
      {album.location ? (
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={14} color={colors.textMute} />
          <Text style={[typography.label, { color: colors.textMute }]}>{album.location}</Text>
        </View>
      ) : null}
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

      {/* Boundary note */}
      <View style={styles.boundaryNote}>
        <Ionicons name="shield-checkmark" size={18} color={colors.accent} />
        <Text style={[typography.label, styles.boundaryText]}>
          You only see this album. Other albums by {album.ownerName} stay private.
        </Text>
      </View>

      {/* Feed divider */}
      <View style={styles.feedDivider}>
        <View style={styles.dividerLine} />
        <Text style={[typography.caption, { color: colors.textMute }]}>What they shared</Text>
        <View style={styles.dividerLine} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header title="Shared with you" onBack={() => navigation.goBack()} />
      <FlatList
        data={media}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader()}
        contentContainerStyle={styles.listContent}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={7}
        removeClippedSubviews
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.feedItemWrap}>
            <FeedItem item={item} />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[typography.body, { color: colors.textMute }]}>
              Nothing in this album yet.
            </Text>
          </View>
        }
      />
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
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  bannerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  bannerText: {
    flex: 1,
    color: colors.textPri,
  },
  eyeBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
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
  sharedPill: {
    position: 'absolute',
    left: spacing.lg,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.overlay,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  sharedPillText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.accent,
  },
  titleBlock: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  metaGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    paddingVertical: spacing.lg,
  },
  metaCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  metaDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.borderSoft,
  },
  metaValue: {
    ...typography.title,
    color: colors.textPri,
  },
  metaLabel: {
    ...typography.caption,
    color: colors.textMute,
  },
  breakdownRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  breakdownChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    backgroundColor: colors.surface2,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  breakdownText: {
    ...typography.label,
    color: colors.textSec,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  tagsRow: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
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
  boundaryNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    padding: spacing.lg,
  },
  boundaryText: {
    flex: 1,
    color: colors.textPri,
    lineHeight: 18,
  },
  feedDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderSoft,
  },
  feedItemWrap: {
    paddingHorizontal: spacing.lg,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.huge,
  },
});
