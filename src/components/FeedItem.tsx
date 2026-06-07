import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { MediaItem } from '@/types/models';
import { colors, radius, spacing, typography } from '@/theme';

interface FeedItemProps {
  item: MediaItem;
  onPress?: () => void;
}

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function FeedItem({ item, onPress }: FeedItemProps) {
  if (item.type === 'thought') {
    return (
      <View style={styles.thought}>
        <View style={styles.thoughtHeader}>
          <Text style={styles.quoteMark}>“</Text>
          <Text style={[typography.caption, { color: colors.textMute }]}>
            {formatTimestamp(item.createdAt)}
          </Text>
        </View>
        <Text style={styles.thoughtBody}>{item.text}</Text>
      </View>
    );
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.mediaWrap, pressed && styles.pressedDim]}
      onPress={onPress}
    >
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: item.uri }}
          style={styles.image}
          contentFit="cover"
          transition={220}
          cachePolicy="memory-disk"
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
      {item.caption ? (
        <Text style={[typography.body, styles.caption]}>{item.caption}</Text>
      ) : null}
      <Text style={[typography.caption, styles.timestamp]}>
        {formatTimestamp(item.createdAt)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  mediaWrap: {
    marginBottom: spacing.xxl,
  },
  imageWrap: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface2,
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 5,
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
  caption: {
    marginTop: spacing.sm,
    color: colors.textPri,
  },
  timestamp: {
    marginTop: spacing.xs,
    color: colors.textMute,
  },
  thought: {
    backgroundColor: colors.surface,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.xxl,
  },
  thoughtHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quoteMark: {
    fontSize: 34,
    lineHeight: 36,
    fontFamily: serif,
    color: colors.accent,
  },
  thoughtBody: {
    ...typography.body,
    fontStyle: 'italic',
    color: colors.textPri,
    marginTop: spacing.sm,
  },
  pressedDim: {
    opacity: 0.92,
  },
});

export default React.memo(FeedItem);
