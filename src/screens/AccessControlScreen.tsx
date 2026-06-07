import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Header from '@/components/Header';
import PrimaryButton from '@/components/PrimaryButton';
import IntimateLockToggle from '@/components/IntimateLockToggle';
import { useAlbum } from '@/hooks/useAlbums';
import { api } from '@/services/api';
import { AccessMode, Person } from '@/types/models';
import { RootStackParamList } from '@/navigation/types';
import { colors, radius, spacing, typography } from '@/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AccessControl'>;

const ACCESS_LEVEL: Record<AccessMode, number> = {
  private: 0,
  selected: 1,
  group: 2,
};

const ACCESS_LABEL: Record<AccessMode, string> = {
  private: 'Only me',
  selected: 'Selected people',
  group: 'Custom group',
};

const OPTIONS: { value: AccessMode; icon: keyof typeof Ionicons.glyphMap; label: string; hint: string }[] = [
  { value: 'private', icon: 'lock-closed', label: 'Only me', hint: 'No one else can see this album.' },
  { value: 'selected', icon: 'people', label: 'Selected people', hint: 'Hand-picked individuals only.' },
  { value: 'group', icon: 'people-circle', label: 'Custom group', hint: 'A group you curate and manage.' },
];

export default function AccessControlScreen({ navigation, route }: Props) {
  const { albumId } = route.params;
  const insets = useSafeAreaInsets();
  const { album, loading } = useAlbum(albumId);

  const [mode, setMode] = useState<AccessMode>('private');
  const [sharedWith, setSharedWith] = useState<string[]>([]);
  const [intimate, setIntimate] = useState(false);
  const [people, setPeople] = useState<Person[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (album && !initialized) {
      setMode(album.access);
      setSharedWith(album.sharedWith);
      setIntimate(album.intimate ?? false);
      setInitialized(true);
    }
  }, [album, initialized]);

  useEffect(() => {
    let cancelled = false;
    void api.getPeople().then((p) => {
      if (!cancelled) {
        setPeople(p);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const isExpandingSharply = useMemo(() => {
    if (!album) {
      return false;
    }
    return ACCESS_LEVEL[mode] - ACCESS_LEVEL[album.access] > 1;
  }, [album, mode]);

  const withAccess = people.filter((p) => sharedWith.includes(p.id));
  const withoutAccess = people.filter((p) => !sharedWith.includes(p.id));

  const applySave = async () => {
    setSubmitting(true);
    try {
      await api.updateAlbumAccess(albumId, {
        access: mode,
        sharedWith: mode === 'private' ? [] : sharedWith,
        intimate: mode === 'private' ? intimate : false,
      });
      navigation.goBack();
    } finally {
      setSubmitting(false);
    }
  };

  const save = () => {
    if (!album || submitting) {
      return;
    }
    if (isExpandingSharply) {
      Alert.alert(
        'Expand access?',
        `You're expanding access from "${ACCESS_LABEL[album.access]}" to "${ACCESS_LABEL[mode]}". More people will be able to see this album.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Expand', style: 'destructive', onPress: () => void applySave() },
        ],
      );
    } else {
      void applySave();
    }
  };

  if (loading && !album) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title="Access" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <Text style={typography.display}>Who can see {album?.name ?? 'this album'}?</Text>
        <Text style={[typography.body, { marginTop: spacing.sm }]}>
          You're in full control. Change access whenever you want.
        </Text>

        {/* Radio rows */}
        <View style={styles.options}>
          {OPTIONS.map((option) => {
            const selected = mode === option.value;
            return (
              <Pressable
                key={option.value}
                style={[styles.optionRow, selected && styles.optionRowSelected]}
                onPress={() => setMode(option.value)}
              >
                <View style={[styles.optionIcon, selected && { backgroundColor: colors.accentSoft }]}>
                  <Ionicons
                    name={option.icon}
                    size={18}
                    color={selected ? colors.accent : colors.textSec}
                  />
                </View>
                <View style={styles.optionText}>
                  <Text style={typography.bodyStrong}>{option.label}</Text>
                  <Text style={[typography.label, { color: colors.textMute }]}>{option.hint}</Text>
                </View>
                <Ionicons
                  name={selected ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={selected ? colors.accent : colors.textMute}
                />
              </Pressable>
            );
          })}
        </View>

        {/* Warning banner */}
        {isExpandingSharply && album ? (
          <View style={styles.warningBanner}>
            <Ionicons name="warning" size={18} color={colors.warning} />
            <Text style={[typography.label, styles.warningText]}>
              You're expanding access from "{ACCESS_LABEL[album.access]}" to "{ACCESS_LABEL[mode]}".
              More people will be able to see this album.
            </Text>
          </View>
        ) : null}

        {/* Private: intimate toggle */}
        {mode === 'private' ? (
          <View style={styles.section}>
            <IntimateLockToggle value={intimate} onChange={setIntimate} />
          </View>
        ) : (
          <>
            {/* People with access */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>PEOPLE WITH ACCESS ({withAccess.length})</Text>
              {withAccess.length === 0 ? (
                <Text style={[typography.body, { color: colors.textMute }]}>No one added yet.</Text>
              ) : (
                withAccess.map((person) => (
                  <View key={person.id} style={styles.personRow}>
                    <Image source={{ uri: person.avatarUri }} style={styles.personAvatar} contentFit="cover" />
                    <View style={styles.personInfo}>
                      <Text style={typography.bodyStrong}>{person.name}</Text>
                      {person.handle ? (
                        <Text style={[typography.label, { color: colors.textMute }]}>
                          @{person.handle}
                        </Text>
                      ) : null}
                    </View>
                    <Pressable
                      hitSlop={8}
                      onPress={() =>
                        setSharedWith((prev) => prev.filter((id) => id !== person.id))
                      }
                    >
                      <Ionicons name="close-circle" size={22} color={colors.textMute} />
                    </Pressable>
                  </View>
                ))
              )}
            </View>

            {/* Add people */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>ADD PEOPLE</Text>
              {withoutAccess.map((person) => (
                <View key={person.id} style={styles.personRow}>
                  <Image source={{ uri: person.avatarUri }} style={styles.personAvatar} contentFit="cover" />
                  <View style={styles.personInfo}>
                    <Text style={typography.bodyStrong}>{person.name}</Text>
                    {person.handle ? (
                      <Text style={[typography.label, { color: colors.textMute }]}>
                        @{person.handle}
                      </Text>
                    ) : null}
                  </View>
                  <Pressable
                    hitSlop={8}
                    onPress={() => setSharedWith((prev) => [...prev, person.id])}
                  >
                    <Ionicons name="add-circle-outline" size={22} color={colors.accent} />
                  </Pressable>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {/* Sticky footer */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
        <PrimaryButton
          label={submitting ? 'Saving…' : 'Save Changes'}
          variant="secondary"
          loading={submitting}
          onPress={save}
        />
      </View>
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
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.huge,
  },
  options: {
    marginTop: spacing.xxl,
    gap: spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  optionRowSelected: {
    borderColor: colors.accent,
  },
  optionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  warningBanner: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.warning,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  warningText: {
    flex: 1,
    color: colors.textSec,
    lineHeight: 18,
  },
  section: {
    marginTop: spacing.xxl,
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.textMute,
    marginBottom: spacing.md,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  personAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  personInfo: {
    flex: 1,
    gap: 1,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    backgroundColor: colors.bg,
  },
});
