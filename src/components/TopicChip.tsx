import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Topic } from '@/types/models';
import { colors, radius, spacing, typography } from '@/theme';

interface TopicChipProps {
  topic: Topic;
  onPress?: () => void;
  active?: boolean;
  size?: 'sm' | 'md';
}

function TopicChip({
  topic,
  onPress,
  active = false,
  size = 'md',
}: TopicChipProps) {
  if (size === 'sm') {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.smPill,
          active && styles.smPillActive,
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.smText, active && styles.smTextActive]}>#{topic.tag}</Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.mdCard, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Image
        source={{ uri: topic.coverUri }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
      />
      <View style={styles.mdOverlay} />
      <View style={styles.mdContent}>
        <Text style={styles.mdTag} numberOfLines={1}>
          #{topic.tag}
        </Text>
        <Text style={styles.mdCount}>{(topic.postCount / 1000).toFixed(1)}k posts</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  smPill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  smPillActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  smText: {
    ...typography.label,
    color: colors.textSec,
  },
  smTextActive: {
    color: '#0B1413',
    fontWeight: '600',
  },
  mdCard: {
    width: 132,
    height: 168,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface2,
  },
  mdOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  mdContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.md,
  },
  mdTag: {
    ...typography.subtitle,
    color: colors.textPri,
  },
  mdCount: {
    ...typography.label,
    color: colors.textSec,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.85,
  },
});

export default React.memo(TopicChip);
