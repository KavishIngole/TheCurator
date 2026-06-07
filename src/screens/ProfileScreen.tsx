import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Header from '@/components/Header';
import PrimaryButton from '@/components/PrimaryButton';
import StatBlock from '@/components/StatBlock';
import ProfileAlbumCard from '@/components/ProfileAlbumCard';
import { api } from '@/services/api';
import { Album, MediaItem } from '@/types/models';
import { RootStackParamList, TabParamList } from '@/navigation/types';
import { CURRENT_USER } from '@/data/people.mock';
import { colors, spacing, typography } from '@/theme';

type ProfileNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Profile'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type ProfileTab = 'grid' | 'albums';

// Gallery-style media grid: portrait thumbnails, hairline-fine gutters.
const MEDIA_GAP = 1;
const MEDIA_ASPECT = 3 / 4; // width : height → portrait

function formatWithCommas(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export default function ProfileScreen() {
  const navigation = useNavigation<ProfileNavigation>();
  const { width } = useWindowDimensions();
  const [owned, setOwned] = useState<Album[]>([]);
  const [gridMedia, setGridMedia] = useState<MediaItem[]>([]);
  const [tab, setTab] = useState<ProfileTab>('grid');

  useEffect(() => {
    let cancelled = false;
    void api.getOwnedAlbums().then((a) => {
      if (!cancelled) {
        setOwned(a);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Track album identity, not just count, so changes re-fetch media.
  const ownedIds = owned.map((a) => a.id).join(',');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const all = await Promise.all(owned.map((a) => api.getMediaForAlbum(a.id)));
      if (!cancelled) {
        setGridMedia(all.flat().filter((m) => m.type !== 'thought' && m.uri));
      }
    };
    if (owned.length > 0) {
      void load();
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownedIds]);

  const mediaCell = (width - MEDIA_GAP * 2) / 3;
  const albumCell = (width - spacing.lg * 2 - spacing.xs * 2) / 3;

  const gridRows = useMemo(() => gridMedia, [gridMedia]);

  return (
    <View style={styles.container}>
      <Header
        title={`@${CURRENT_USER.handle ?? 'me'}`}
        onBack={() => navigation.goBack()}
        rightSlot={
          <Pressable hitSlop={8}>
            <Ionicons name="menu-outline" size={26} color={colors.textPri} />
          </Pressable>
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Top row */}
        <View style={styles.topRow}>
          <View style={styles.avatarWrap}>
            <Image source={{ uri: CURRENT_USER.avatarUri }} style={styles.avatar} contentFit="cover" />
          </View>
          <View style={styles.statsArea}>
            <Text style={typography.subtitle}>{CURRENT_USER.name}</Text>
            <StatBlock
              stats={[
                { label: 'Albums', value: owned.length },
                {
                  label: 'Connections',
                  value: formatWithCommas(CURRENT_USER.connectionCount ?? 0),
                },
              ]}
            />
          </View>
        </View>

        {/* Bio */}
        {CURRENT_USER.bio ? (
          <View style={styles.bio}>
            <Text style={typography.body}>{CURRENT_USER.bio}</Text>
            {CURRENT_USER.website ? (
              <Text style={[typography.label, { color: colors.accent }]}>
                {CURRENT_USER.website}
              </Text>
            ) : null}
          </View>
        ) : null}

        {/* Actions */}
        <View style={styles.actionRow}>
          <PrimaryButton label="Edit Profile" variant="ghost" fullWidth={false} style={styles.actionBtn} />
        </View>

        {/* Tabs */}
        <View style={styles.tabsRow}>
          <Pressable
            style={[styles.tabBtn, tab === 'grid' && styles.tabBtnActive]}
            onPress={() => setTab('grid')}
          >
            <Ionicons
              name="grid-outline"
              size={22}
              color={tab === 'grid' ? colors.textPri : colors.textMute}
            />
          </Pressable>
          <Pressable
            style={[styles.tabBtn, tab === 'albums' && styles.tabBtnActive]}
            onPress={() => setTab('albums')}
          >
            <Ionicons
              name="albums-outline"
              size={22}
              color={tab === 'albums' ? colors.textPri : colors.textMute}
            />
          </Pressable>
        </View>

        {/* Content */}
        {tab === 'grid' ? (
          <View style={styles.mediaGrid}>
            {gridRows.map((item) => (
              <Image
                key={item.id}
                source={{ uri: item.uri }}
                style={{ width: mediaCell, height: mediaCell / MEDIA_ASPECT }}
                contentFit="cover"
                transition={180}
                cachePolicy="memory-disk"
                recyclingKey={item.id}
              />
            ))}
          </View>
        ) : (
          <View style={styles.albumGrid}>
            {owned.map((album) => (
              <ProfileAlbumCard
                key={album.id}
                album={album}
                width={albumCell}
                onPress={() => navigation.navigate('AlbumView', { albumId: album.id })}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    paddingBottom: spacing.huge,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.xl,
  },
  avatarWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  statsArea: {
    flex: 1,
    gap: spacing.md,
  },
  bio: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.xs,
  },
  actionRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  actionBtn: {
    flex: 1,
    height: 40,
  },
  tabsRow: {
    flexDirection: 'row',
    marginTop: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: {
    borderBottomColor: colors.textPri,
  },
  mediaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: spacing.md,
    gap: MEDIA_GAP,
  },
  albumGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.xs,
  },
});
