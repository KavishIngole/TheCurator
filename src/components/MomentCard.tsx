import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import AccessBadge from '@/components/AccessBadge';
import { Album, MediaItem } from '@/types/models';
import { colors, radius, spacing, typography } from '@/theme';

interface MomentCardProps {
  item: MediaItem;
  album: Album;
  onPress?: () => void;
}

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatEntryDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Moment card — the familiar feed rhythm (header, full-width media, actions,
 * caption) with The Curator's spin: provenance over identity (the album is
 * the author, not a profile), and every reaction is private — no counts,
 * no public anything.
 */
function MomentCard({ item, album, onPress }: MomentCardProps) {
  const [kept, setKept] = useState(false);
  const [appreciated, setAppreciated] = useState(false);

  return (
    <View style={styles.card}>
      {/* Provenance header: the album speaks, not a profile */}
      <Pressable style={styles.header} onPress={onPress}>
        <Image
          source={{ uri: album.coverUri }}
          style={styles.albumThumb}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
        <View style={styles.headerText}>
          <Text style={styles.albumName} numberOfLines={1}>
            {album.name}
          </Text>
          <Text style={styles.headerMeta} numberOfLines={1}>
            {(album.isOwn ? 'Your album' : `by ${album.ownerName}`).toUpperCase()} ·{' '}
            {album.updatedLabel}
          </Text>
        </View>
        <AccessBadge mode={album.access} />
      </Pressable>

      {/* Media — full-bleed like a feed, but thoughts ride alongside photos */}
      {item.type === 'thought' ? (
        <Pressable style={styles.thought} onPress={onPress}>
          <Text style={styles.quoteMark}>“</Text>
          <Text style={styles.thoughtText}>{item.text}</Text>
        </Pressable>
      ) : (
        <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressedDim}>
          <View>
            <Image
              source={{ uri: item.uri }}
              style={styles.media}
              contentFit="cover"
              transition={220}
              cachePolicy="memory-disk"
              recyclingKey={item.id}
            />
            {item.type === 'video' ? (
              <>
                <View style={styles.playOverlay}>
                  <Ionicons name="play" size={30} color={colors.textPri} />
                </View>
                {typeof item.durationSec === 'number' ? (
                  <View style={styles.durationBadge}>
                    <Text style={styles.durationText}>{formatDuration(item.durationSec)}</Text>
                  </View>
                ) : null}
              </>
            ) : null}
          </View>
        </Pressable>
      )}

      {/* Actions — private by design, so there is nothing to count */}
      <View style={styles.actions}>
        <View style={styles.actionsLeft}>
          <Pressable hitSlop={8} onPress={() => setKept((v) => !v)} style={styles.actionBtn}>
            <Ionicons
              name={kept ? 'bookmark' : 'bookmark-outline'}
              size={21}
              color={kept ? colors.accent : colors.textPri}
            />
          </Pressable>
          <Pressable
            hitSlop={8}
            onPress={() => setAppreciated((v) => !v)}
            style={styles.actionBtn}
          >
            <Ionicons
              name={appreciated ? 'sparkles' : 'sparkles-outline'}
              size={21}
              color={appreciated ? colors.accent : colors.textPri}
            />
          </Pressable>
          <Pressable hitSlop={8} style={styles.actionBtn}>
            <Ionicons name="chatbox-ellipses-outline" size={21} color={colors.textPri} />
          </Pressable>
        </View>
        {kept || appreciated ? (
          <Text style={styles.privateHint}>
            {kept ? 'KEPT TO YOUR ARCHIVE' : 'APPRECIATED · ONLY THEY KNOW'}
          </Text>
        ) : null}
      </View>

      {/* Caption + archival timestamp */}
      <View style={styles.captionBlock}>
        {item.caption ? <Text style={typography.body}>{item.caption}</Text> : null}
        <Text style={styles.entryStamp}>
          ENTRY · {formatEntryDate(item.createdAt).toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  albumThumb: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
  },
  headerText: {
    flex: 1,
  },
  albumName: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: serif,
    fontStyle: 'italic',
    color: colors.textPri,
  },
  headerMeta: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: colors.textMute,
    marginTop: 2,
  },
  media: {
    width: '100%',
    aspectRatio: 4 / 5,
    backgroundColor: colors.surface2,
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  durationBadge: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    backgroundColor: colors.overlay,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  durationText: {
    ...typography.label,
    color: colors.textPri,
  },
  thought: {
    backgroundColor: colors.surface,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  quoteMark: {
    fontSize: 44,
    lineHeight: 46,
    fontFamily: serif,
    color: colors.accent,
  },
  thoughtText: {
    fontSize: 18,
    lineHeight: 28,
    fontStyle: 'italic',
    fontFamily: serif,
    color: colors.textPri,
    marginTop: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  actionsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtn: {
    marginRight: spacing.lg,
  },
  privateHint: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.1,
    color: colors.accent,
  },
  captionBlock: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  entryStamp: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.4,
    color: colors.textDim,
  },
  pressedDim: {
    opacity: 0.92,
  },
});

export default React.memo(MomentCard);
