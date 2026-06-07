import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '@/theme';

interface IntimateLockToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
}

const HINTS: { icon: keyof typeof Ionicons.glyphMap; text: string }[] = [
  { icon: 'finger-print-outline', text: 'Requires PIN or biometric to open' },
  { icon: 'eye-off-outline', text: 'Hidden from search and suggestions' },
  { icon: 'apps-outline', text: 'Thumbnails stay blurred everywhere else' },
];

export default function IntimateLockToggle({ value, onChange }: IntimateLockToggleProps) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Ionicons name="finger-print" size={22} color={colors.accent} />
        <View style={styles.textWrap}>
          <Text style={typography.bodyStrong}>Intimate mode</Text>
          <Text style={[typography.label, { color: colors.textMute }]}>
            Extra protection for your most personal albums.
          </Text>
        </View>
        <Switch
          value={value}
          onValueChange={onChange}
          trackColor={{ false: colors.surface3, true: colors.accentDim }}
          thumbColor={value ? colors.accent : colors.textMute}
        />
      </View>
      {value ? (
        <View style={styles.hints}>
          {HINTS.map((hint) => (
            <View key={hint.text} style={styles.hintRow}>
              <Ionicons name={hint.icon} size={15} color={colors.textSec} />
              <Text style={[typography.label, { color: colors.textSec }]}>{hint.text}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  hints: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    gap: spacing.md,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
