import React from 'react';
import { View, Text, Pressable, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Album } from '@/types/models';
import { colors, radius, spacing } from '@/theme';

interface ProfileAlbumCardProps {
  album: Album;
  onPress?: () => void;
  width?: number;
}

function ProfileAlbumCard({ album, onPress, width }: ProfileAlbumCardProps) {
  const sizeStyle: StyleProp<ViewStyle> = width ? { width } : { flex: 1 };

  return (
    <Pressable
      style={({ pressed }) => [styles.card, sizeStyle, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={styles.imageArea}>
        <Image
          source={{ uri: album.coverUri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
        />
        <View style={styles.lockBadge}>
          <Ionicons
            name={album.intimate ? 'lock-closed' : 'lock-closed-outline'}
            size={12}
            color={colors.textPri}
          />
        </View>
      </View>
      <View style={styles.nameStrip}>
        <Text style={styles.name} numberOfLines={1}>
          {album.name}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    aspectRatio: 0.78,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surface2,
  },
  imageArea: {
    height: '70%',
    width: '100%',
  },
  lockBadge: {
    position: 'absolute',
    left: spacing.sm,
    bottom: spacing.sm,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameStrip: {
    height: '30%',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm + 2,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000000',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});

export default React.memo(ProfileAlbumCard);
