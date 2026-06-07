import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import Header from '@/components/Header';
import PrimaryButton from '@/components/PrimaryButton';
import { api } from '@/services/api';
import { AccessMode } from '@/types/models';
import { RootStackParamList } from '@/navigation/types';
import { colors, radius, spacing, typography } from '@/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateAlbum'>;

const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1493934558415-9d19f0b2b4d2?w=1200&q=80';

type InitialAccess = Extract<AccessMode, 'selected' | 'group'>;

const ACCESS_OPTIONS: { value: InitialAccess; label: string; hint: string }[] = [
  { value: 'selected', label: 'Selected people', hint: 'Hand-pick who can see this album.' },
  { value: 'group', label: 'Custom group', hint: 'Share with a group you curate.' },
];

export default function CreateAlbumScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [coverUri, setCoverUri] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [access, setAccess] = useState<InitialAccess>('selected');
  const [submitting, setSubmitting] = useState(false);

  const pickCover = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled && result.assets.length > 0) {
      setCoverUri(result.assets[0].uri);
    }
  };

  const canSubmit = name.trim().length > 0 && !submitting;

  const submit = async () => {
    if (!canSubmit) {
      return;
    }
    setSubmitting(true);
    try {
      const album = await api.createAlbum({
        name: name.trim(),
        description: description.trim() || undefined,
        coverUri: coverUri ?? FALLBACK_COVER,
        access,
        sharedWith: [],
      });
      navigation.replace('AlbumView', { albumId: album.id });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Create Album" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Cover picker */}
        <Pressable style={styles.coverPicker} onPress={pickCover}>
          {coverUri ? (
            <Image source={{ uri: coverUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <View style={styles.coverPlaceholder}>
              <Ionicons name="image-outline" size={32} color={colors.textMute} />
              <Text style={[typography.label, { color: colors.textMute }]}>Add cover image</Text>
            </View>
          )}
        </Pressable>

        {/* 2. Name */}
        <Text style={styles.fieldLabel}>NAME</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          maxLength={60}
          placeholder="e.g. Summer Retreat"
          placeholderTextColor={colors.textMute}
        />

        {/* 3. Description */}
        <Text style={styles.fieldLabel}>DESCRIPTION</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={description}
          onChangeText={setDescription}
          maxLength={240}
          multiline
          placeholder="What is this album about?"
          placeholderTextColor={colors.textMute}
        />

        {/* 4. Initial access */}
        <Text style={styles.fieldLabel}>INITIAL ACCESS</Text>
        <View style={styles.radioGroup}>
          {ACCESS_OPTIONS.map((option) => {
            const selected = access === option.value;
            return (
              <Pressable
                key={option.value}
                style={[styles.radioRow, selected && styles.radioRowSelected]}
                onPress={() => setAccess(option.value)}
              >
                <Ionicons
                  name={selected ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={selected ? colors.accent : colors.textMute}
                />
                <View style={styles.radioText}>
                  <Text style={typography.bodyStrong}>{option.label}</Text>
                  <Text style={[typography.label, { color: colors.textMute }]}>{option.hint}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* 5. Tip box */}
        <View style={styles.tipBox}>
          <Ionicons name="information-circle-outline" size={18} color={colors.accent} />
          <Text style={[typography.label, styles.tipText]}>
            You can lock this album to{' '}
            <Text style={{ fontWeight: '700', color: colors.textPri }}>Only me</Text> later from
            Access Control. The Curator never offers public link sharing.
          </Text>
        </View>
      </ScrollView>

      {/* Sticky footer */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
        <PrimaryButton
          label="Create Album"
          variant="secondary"
          disabled={!canSubmit}
          loading={submitting}
          onPress={submit}
        />
      </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.huge,
  },
  coverPicker: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  coverPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  fieldLabel: {
    ...typography.caption,
    color: colors.textMute,
    marginTop: spacing.xxl,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    color: colors.textPri,
    fontSize: 14,
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  radioGroup: {
    gap: spacing.sm,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  radioRowSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  radioText: {
    flex: 1,
    gap: 2,
  },
  tipBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: spacing.lg,
    marginTop: spacing.xxl,
  },
  tipText: {
    flex: 1,
    color: colors.textSec,
    lineHeight: 18,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    backgroundColor: colors.bg,
  },
});
