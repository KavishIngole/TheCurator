import React from 'react';
import { View, Text, Pressable, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/theme';

interface HeaderProps {
  title?: string;
  brand?: string;
  wordmark?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  leftSlot?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function Header({
  title,
  brand,
  wordmark,
  onBack,
  rightSlot,
  leftSlot,
  style,
}: HeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }, style]}>
      <View style={styles.bar}>
        <View style={styles.left}>
          {onBack ? (
            <Pressable onPress={onBack} hitSlop={12} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={24} color={colors.textPri} />
            </Pressable>
          ) : null}
          {leftSlot}
          {wordmark ? (
            <Text style={typography.wordmark} numberOfLines={1}>
              {wordmark}
            </Text>
          ) : brand ? (
            <Text style={typography.brand} numberOfLines={1}>
              {brand}
            </Text>
          ) : title ? (
            <Text style={typography.subtitle} numberOfLines={1}>
              {title}
            </Text>
          ) : null}
        </View>
        {rightSlot ? <View style={styles.right}>{rightSlot}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.bg,
  },
  bar: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    gap: spacing.sm,
  },
  backBtn: {
    marginRight: spacing.xs,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
});
