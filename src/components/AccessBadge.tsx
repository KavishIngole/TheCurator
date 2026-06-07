import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AccessMode } from '@/types/models';
import { colors, radius, spacing } from '@/theme';

interface AccessBadgeProps {
  mode: AccessMode;
  size?: 'sm' | 'md';
}

const CONFIG: Record<
  AccessMode,
  { icon: keyof typeof Ionicons.glyphMap; label: string }
> = {
  private: { icon: 'lock-closed', label: 'PRIVATE' },
  selected: { icon: 'people', label: 'SHARED' },
  group: { icon: 'people-circle', label: 'GROUP' },
};

export default function AccessBadge({ mode, size = 'sm' }: AccessBadgeProps) {
  const { icon, label } = CONFIG[mode];
  const isMd = size === 'md';

  return (
    <View style={[styles.row, isMd && styles.pill]}>
      <Ionicons name={icon} size={isMd ? 13 : 11} color={colors.accent} />
      <Text style={[styles.text, isMd && styles.textMd]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  pill: {
    backgroundColor: colors.surface2,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  text: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.textSec,
    textTransform: 'uppercase',
  },
  textMd: {
    fontSize: 11,
    color: colors.textPri,
  },
});
