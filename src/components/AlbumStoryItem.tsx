import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { colors, radius, spacing, typography } from '@/theme';

interface AlbumStoryItemProps {
  label: string;
  imageUri?: string;
  isCreate?: boolean;
  isPrivate?: boolean;
  onPress?: () => void;
}

/**
 * Shelf tile — albums on the rail read like spines/plates in an archive,
 * not story circles.
 */
function AlbumStoryItem({
  label,
  imageUri,
  isCreate = false,
  isPrivate = false,
  onPress,
}: AlbumStoryItemProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={[styles.tile, isCreate && styles.tileCreate]}>
        {isCreate ? (
          <Ionicons name="add" size={24} color={colors.textSec} />
        ) : (
          <>
            <Image
              source={{ uri: imageUri }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={180}
              cachePolicy="memory-disk"
            />
            {isPrivate ? (
              <View style={styles.lockBadge}>
                <Ionicons name="lock-closed" size={10} color={colors.accent} />
              </View>
            ) : null}
          </>
        )}
      </View>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 84,
  },
  tile: {
    width: 84,
    height: 104,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.surface2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileCreate: {
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  lockBadge: {
    position: 'absolute',
    left: spacing.xs + 2,
    bottom: spacing.xs + 2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.label,
    color: colors.textSec,
    marginTop: spacing.xs + 2,
    maxWidth: 84,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
});

export default React.memo(AlbumStoryItem);
