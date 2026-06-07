import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/theme';

interface StatBlockProps {
  stats: { label: string; value: number | string }[];
}

export default function StatBlock({ stats }: StatBlockProps) {
  return (
    <View style={styles.row}>
      {stats.map((stat) => (
        <View key={stat.label} style={styles.block}>
          <Text style={styles.value}>{stat.value}</Text>
          <Text style={styles.label}>{stat.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxxl,
  },
  block: {
    alignItems: 'flex-start',
  },
  value: {
    ...typography.title,
    color: colors.textPri,
  },
  label: {
    ...typography.caption,
    color: colors.textMute,
    marginTop: 2,
  },
});
