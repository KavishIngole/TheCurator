import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import Header from '@/components/Header';
import PrimaryButton from '@/components/PrimaryButton';
import AccessBadge from '@/components/AccessBadge';
import { api } from '@/services/api';
import { Album, MediaType } from '@/types/models';
import { RootStackParamList } from '@/navigation/types';
import { colors, radius, spacing, typography } from '@/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AddMedia'>;

type Step = 'pick' | 'thought' | 'choose-album';
type Filter = 'all' | 'photos' | 'videos';

interface LibraryItem {
  uri: string;
  type: Extract<MediaType, 'image' | 'video'>;
  durationSec?: number;
}

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

const SAMPLE_LIBRARY: LibraryItem[] = [
  { uri: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&q=80', type: 'image' },
  { uri: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80', type: 'image' },
  { uri: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=600&q=80', type: 'video', durationSec: 34 },
  { uri: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=600&q=80', type: 'image' },
  { uri: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=600&q=80', type: 'video', durationSec: 12 },
  { uri: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&q=80', type: 'image' },
  { uri: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&q=80', type: 'image' },
  { uri: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=600&q=80', type: 'video', durationSec: 58 },
  { uri: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=600&q=80', type: 'image' },
];

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'photos', label: 'Photos' },
  { key: 'videos', label: 'Videos' },
];

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function AddMediaScreen({ navigation, route }: Props) {
  const presetAlbumId = route.params?.presetAlbumId;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [step, setStep] = useState<Step>('pick');
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<LibraryItem[]>([]);
  const [thought, setThought] = useState('');
  const [albums, setAlbums] = useState<Album[]>([]);
  const [targetAlbumId, setTargetAlbumId] = useState<string | undefined>(presetAlbumId);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void api.getOwnedAlbums().then((a) => {
      if (!cancelled) {
        setAlbums(a);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredLibrary = useMemo(() => {
    if (filter === 'photos') {
      return SAMPLE_LIBRARY.filter((i) => i.type === 'image');
    }
    if (filter === 'videos') {
      return SAMPLE_LIBRARY.filter((i) => i.type === 'video');
    }
    return SAMPLE_LIBRARY;
  }, [filter]);

  const tileSize = (width - spacing.lg * 2 - spacing.xs * 2) / 3;

  const toggleSelect = (item: LibraryItem) => {
    setSelected((prev) =>
      prev.some((s) => s.uri === item.uri)
        ? prev.filter((s) => s.uri !== item.uri)
        : [...prev, item],
    );
  };

  const openLibrary = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: true,
      selectionLimit: 10,
    });
    if (!result.canceled && result.assets.length > 0) {
      const picked: LibraryItem[] = result.assets.map((asset) => ({
        uri: asset.uri,
        type: asset.type === 'video' ? 'video' : 'image',
        durationSec:
          asset.type === 'video' && typeof asset.duration === 'number'
            ? Math.round(asset.duration / 1000)
            : undefined,
      }));
      setSelected((prev) => {
        const existing = new Set(prev.map((p) => p.uri));
        return [...prev, ...picked.filter((p) => !existing.has(p.uri))];
      });
    }
  };

  const targetAlbum = albums.find((a) => a.id === targetAlbumId);

  const post = async () => {
    if (!targetAlbumId || submitting) {
      return;
    }
    setSubmitting(true);
    try {
      if (selected.length > 0) {
        await api.addMedia(
          targetAlbumId,
          selected.map((item) => ({
            type: item.type,
            uri: item.uri,
            durationSec: item.durationSec,
          })),
        );
      } else {
        await api.addMedia(targetAlbumId, [{ type: 'thought', text: thought.trim() }]);
      }
      navigation.replace('AlbumView', { albumId: targetAlbumId });
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------------------------- Step: pick ---------------------------- */
  const renderPick = () => (
    <>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Filter chips + Library link */}
        <View style={styles.filterRow}>
          <View style={styles.filterChips}>
            {FILTERS.map((f) => {
              const active = filter === f.key;
              return (
                <Pressable
                  key={f.key}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  onPress={() => setFilter(f.key)}
                >
                  <Text style={[styles.filterText, active && styles.filterTextActive]}>
                    {f.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable hitSlop={8} onPress={openLibrary}>
            <Text style={[typography.label, { color: colors.accent }]}>Library</Text>
          </Pressable>
        </View>

        {/* Write a Thought tile */}
        <Pressable style={styles.thoughtTile} onPress={() => setStep('thought')}>
          <View style={styles.thoughtQuoteCircle}>
            <Text style={styles.thoughtQuote}>“</Text>
          </View>
          <View style={styles.thoughtTileText}>
            <Text style={typography.bodyStrong}>Write a Thought</Text>
            <Text style={[typography.label, { color: colors.textMute }]}>
              A line worth keeping — words instead of pixels.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMute} />
        </Pressable>

        {/* Demo grid */}
        <View style={styles.grid}>
          {filteredLibrary.map((item) => {
            const isSelected = selected.some((s) => s.uri === item.uri);
            return (
              <Pressable
                key={item.uri}
                style={[styles.tile, { width: tileSize, height: tileSize }]}
                onPress={() => toggleSelect(item)}
              >
                <Image source={{ uri: item.uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
                {item.type === 'video' ? (
                  <>
                    <View style={styles.tilePlay}>
                      <Ionicons name="play" size={16} color={colors.textPri} />
                    </View>
                    {typeof item.durationSec === 'number' ? (
                      <View style={styles.tileDuration}>
                        <Text style={styles.tileDurationText}>
                          {formatDuration(item.durationSec)}
                        </Text>
                      </View>
                    ) : null}
                  </>
                ) : null}
                {isSelected ? (
                  <View style={styles.tileSelected}>
                    <View style={styles.checkBadge}>
                      <Ionicons name="checkmark" size={14} color="#0B1413" />
                    </View>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      {selected.length > 0 ? (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
          <PrimaryButton
            label={`Continue with ${selected.length} item${selected.length === 1 ? '' : 's'}`}
            variant="secondary"
            onPress={() => setStep('choose-album')}
          />
        </View>
      ) : null}
    </>
  );

  /* --------------------------- Step: thought --------------------------- */
  const renderThought = () => (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.composerBox}>
          <Text style={styles.composerQuote}>“</Text>
          <TextInput
            style={styles.composerInput}
            value={thought}
            onChangeText={setThought}
            placeholder="What's the line you want to keep?"
            placeholderTextColor={colors.textMute}
            multiline
            maxLength={400}
            autoFocus
          />
          <Text style={styles.counter}>{thought.length}/400</Text>
        </View>
        <View style={styles.hintRow}>
          <Ionicons name="lock-closed-outline" size={14} color={colors.textSec} />
          <Text style={[typography.label, { color: colors.textSec, flex: 1 }]}>
            Thoughts live inside an album and inherit its access. Nothing is ever public.
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
        <PrimaryButton
          label="Choose album"
          variant="secondary"
          disabled={thought.trim().length === 0}
          onPress={() => {
            setSelected([]);
            setStep('choose-album');
          }}
        />
      </View>
    </>
  );

  /* ------------------------ Step: choose-album ------------------------ */
  const renderChooseAlbum = () => (
    <>
      <FlatList
        data={albums}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.scrollContent}
        ListHeaderComponent={
          <View>
            {/* Preview */}
            {selected.length > 0 ? (
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={selected}
                keyExtractor={(item) => item.uri}
                contentContainerStyle={styles.previewStrip}
                renderItem={({ item }) => (
                  <Image source={{ uri: item.uri }} style={styles.previewThumb} contentFit="cover" />
                )}
              />
            ) : (
              <View style={styles.thoughtPreview}>
                <Text style={styles.composerQuote}>“</Text>
                <Text style={styles.thoughtPreviewText} numberOfLines={3}>
                  {thought}
                </Text>
              </View>
            )}

            {/* Posting-to banner */}
            {targetAlbum ? (
              <View style={styles.postingBanner}>
                <Image
                  source={{ uri: targetAlbum.coverUri }}
                  style={styles.postingThumb}
                  contentFit="cover"
                />
                <View style={styles.postingText}>
                  <Text style={typography.bodyStrong} numberOfLines={1}>
                    Posting to {targetAlbum.name}
                  </Text>
                  <AccessBadge mode={targetAlbum.access} />
                </View>
                <Ionicons name="checkmark-circle" size={22} color={colors.accent} />
              </View>
            ) : null}

            <Text style={[styles.sectionLabel]}>YOUR ALBUMS</Text>
          </View>
        }
        renderItem={({ item }) => {
          const isTarget = item.id === targetAlbumId;
          return (
            <Pressable
              style={[styles.albumRow, isTarget && styles.albumRowSelected]}
              onPress={() => setTargetAlbumId(item.id)}
            >
              <Image source={{ uri: item.coverUri }} style={styles.albumCover} contentFit="cover" />
              <View style={styles.albumInfo}>
                <Text style={typography.bodyStrong} numberOfLines={1}>
                  {item.name}
                </Text>
                <View style={styles.albumMeta}>
                  <AccessBadge mode={item.access} />
                  <Text style={[typography.label, { color: colors.textMute }]}>
                    {item.itemCount} items · {item.updatedLabel}
                  </Text>
                </View>
              </View>
              <Ionicons
                name={isTarget ? 'radio-button-on' : 'radio-button-off'}
                size={20}
                color={isTarget ? colors.accent : colors.textMute}
              />
            </Pressable>
          );
        }}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        ListFooterComponent={
          <Pressable
            style={styles.createNewBtn}
            onPress={() => navigation.navigate('CreateAlbum')}
          >
            <Ionicons name="add" size={18} color={colors.textSec} />
            <Text style={[typography.label, { color: colors.textSec }]}>Create new album</Text>
          </Pressable>
        }
      />
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
        <PrimaryButton
          label={
            selected.length > 0
              ? `Post ${selected.length} item${selected.length === 1 ? '' : 's'}`
              : 'Post thought'
          }
          variant="secondary"
          disabled={!targetAlbumId}
          loading={submitting}
          onPress={post}
        />
      </View>
    </>
  );

  const headerTitle =
    step === 'pick' ? 'Add to The Curator' : step === 'thought' ? 'Write a Thought' : 'Choose Album';

  return (
    <View style={styles.container}>
      <Header
        title={headerTitle}
        onBack={
          step === 'pick'
            ? () => navigation.goBack()
            : () => setStep(step === 'choose-album' && thought && selected.length === 0 ? 'thought' : 'pick')
        }
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {step === 'pick' ? renderPick() : step === 'thought' ? renderThought() : renderChooseAlbum()}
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
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  filterChips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  filterText: {
    ...typography.label,
    color: colors.textSec,
  },
  filterTextActive: {
    color: '#0B1413',
    fontWeight: '600',
  },
  thoughtTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  thoughtQuoteCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thoughtQuote: {
    fontSize: 24,
    lineHeight: 30,
    fontFamily: serif,
    color: colors.accent,
  },
  thoughtTileText: {
    flex: 1,
    gap: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  tile: {
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.surface2,
  },
  tilePlay: {
    position: 'absolute',
    top: spacing.xs + 2,
    left: spacing.xs + 2,
  },
  tileDuration: {
    position: 'absolute',
    right: spacing.xs,
    bottom: spacing.xs,
    backgroundColor: colors.overlay,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 1,
  },
  tileDurationText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textPri,
  },
  tileSelected: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.accentSoft,
    borderWidth: 2,
    borderColor: colors.accent,
    borderRadius: radius.sm,
  },
  checkBadge: {
    position: 'absolute',
    top: spacing.xs + 2,
    right: spacing.xs + 2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  composerQuote: {
    fontSize: 34,
    lineHeight: 38,
    fontFamily: serif,
    color: colors.accent,
  },
  composerInput: {
    minHeight: 140,
    color: colors.textPri,
    fontSize: 16,
    fontStyle: 'italic',
    textAlignVertical: 'top',
    lineHeight: 24,
  },
  counter: {
    ...typography.label,
    color: colors.textMute,
    textAlign: 'right',
    marginTop: spacing.sm,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xs,
  },
  previewStrip: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  previewThumb: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
  },
  thoughtPreview: {
    backgroundColor: colors.surface,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  thoughtPreviewText: {
    ...typography.body,
    fontStyle: 'italic',
    color: colors.textPri,
  },
  postingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  postingThumb: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
  },
  postingText: {
    flex: 1,
    gap: 2,
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.textMute,
    marginBottom: spacing.md,
  },
  albumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  albumRowSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  albumCover: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
  },
  albumInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  albumMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  createNewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    marginTop: spacing.lg,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    backgroundColor: colors.bg,
  },
});
