import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Header from '@/components/Header';
import TopicChip from '@/components/TopicChip';
import DiscussionThreadItem from '@/components/DiscussionThreadItem';
import { api } from '@/services/api';
import { DiscussionThread, Topic } from '@/types/models';
import { TabParamList } from '@/navigation/types';
import { CURRENT_USER } from '@/data/people.mock';
import { colors, radius, spacing, typography } from '@/theme';

type DiscussionsRoute = RouteProp<TabParamList, 'Discussions'>;

export default function DiscussionsScreen() {
  const route = useRoute<DiscussionsRoute>();
  const routeTopicId = route.params?.topicId;

  const [topics, setTopics] = useState<Topic[]>([]);
  const [activeTopicId, setActiveTopicId] = useState<string | undefined>(undefined);
  const [myMode, setMyMode] = useState(false);
  const [threads, setThreads] = useState<DiscussionThread[]>([]);
  const [loadingThreads, setLoadingThreads] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void api.getTopics().then((t) => {
      if (!cancelled) {
        setTopics(t);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Resolve default topic: route param > recommended > first.
  useEffect(() => {
    if (topics.length === 0) {
      return;
    }
    if (routeTopicId) {
      setActiveTopicId(routeTopicId);
      setMyMode(false);
    } else {
      setActiveTopicId((prev) => {
        if (prev) {
          return prev;
        }
        const recommended = topics.find((t) => t.recommended);
        return (recommended ?? topics[0]).id;
      });
    }
  }, [routeTopicId, topics]);

  const loadThreads = useCallback(async () => {
    if (!myMode && !activeTopicId) {
      return;
    }
    setLoadingThreads(true);
    try {
      const data = myMode
        ? await api.getMyDiscussions()
        : await api.getDiscussions(activeTopicId);
      setThreads(data);
    } finally {
      setLoadingThreads(false);
    }
  }, [myMode, activeTopicId]);

  // Re-fetch when the active topic or mode changes.
  useEffect(() => {
    void loadThreads();
  }, [loadThreads]);

  const activeTopic = useMemo(
    () => topics.find((t) => t.id === activeTopicId),
    [topics, activeTopicId],
  );

  const tagById = useMemo(() => {
    const map = new Map<string, string>();
    for (const t of topics) {
      map.set(t.id, t.tag);
    }
    return map;
  }, [topics]);

  const send = async () => {
    const body = draft.trim();
    if (!body || !activeTopicId || sending || myMode) {
      return;
    }
    setSending(true);
    try {
      await api.postDiscussion(activeTopicId, body);
      setDraft('');
      await loadThreads();
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title={myMode ? 'My discussions' : activeTopic ? `#${activeTopic.tag}` : 'Discussions'}
        rightSlot={
          !myMode && activeTopic?.recommended ? (
            <View style={styles.recommendedPill}>
              <Text style={styles.recommendedText}>Recommended</Text>
            </View>
          ) : undefined
        }
      />

      {/* Sticky chip bar: "My discussions" + topics */}
      <View style={styles.chipBarWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipBar}
        >
          <Pressable
            onPress={() => setMyMode((v) => !v)}
            style={[styles.myChip, myMode && styles.myChipActive]}
          >
            <Ionicons
              name="person-outline"
              size={12}
              color={myMode ? '#0B1413' : colors.textSec}
            />
            <Text style={[styles.myChipText, myMode && styles.myChipTextActive]}>
              My discussions
            </Text>
          </Pressable>
          {topics.map((topic) => (
            <TopicChip
              key={topic.id}
              topic={topic}
              size="sm"
              active={!myMode && topic.id === activeTopicId}
              onPress={() => {
                setMyMode(false);
                setActiveTopicId(topic.id);
              }}
            />
          ))}
        </ScrollView>
      </View>

      {/* Composer (hidden in My discussions) */}
      {!myMode ? (
        <View style={styles.composer}>
          <Image source={{ uri: CURRENT_USER.avatarUri }} style={styles.composerAvatar} contentFit="cover" />
          <TextInput
            style={styles.composerInput}
            value={draft}
            onChangeText={setDraft}
            placeholder="Start Discussing"
            placeholderTextColor={colors.textMute}
            onSubmitEditing={() => void send()}
            returnKeyType="send"
          />
          <Pressable hitSlop={8} onPress={() => void send()} disabled={sending}>
            {sending ? (
              <ActivityIndicator size="small" color={colors.accent} />
            ) : (
              <Ionicons
                name="paper-plane"
                size={20}
                color={draft.trim() ? colors.accent : colors.textMute}
              />
            )}
          </Pressable>
        </View>
      ) : null}

      {loadingThreads ? (
        <View style={styles.empty}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={threads}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <DiscussionThreadItem
              thread={item}
              topicTag={myMode ? tagById.get(item.topicId) : undefined}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          initialNumToRender={5}
          maxToRenderPerBatch={5}
          windowSize={7}
          removeClippedSubviews
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons
                name={myMode ? 'person-circle-outline' : 'chatbubble-ellipses-outline'}
                size={40}
                color={colors.textDim}
              />
              <Text style={[typography.body, { color: colors.textMute, marginTop: spacing.md }]}>
                {myMode
                  ? "You haven't started any discussions yet."
                  : 'No discussions yet in this topic.'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  recommendedPill: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
  },
  recommendedText: {
    ...typography.label,
    color: colors.accent,
  },
  chipBarWrap: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
    backgroundColor: colors.bg,
  },
  chipBar: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
    alignItems: 'center',
  },
  myChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.accentDim,
  },
  myChipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  myChipText: {
    ...typography.label,
    color: colors.textSec,
  },
  myChipTextActive: {
    color: '#0B1413',
    fontWeight: '600',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  composerAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  composerInput: {
    flex: 1,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    paddingHorizontal: spacing.lg,
    color: colors.textPri,
    fontSize: 14,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSoft,
    marginHorizontal: spacing.lg,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.huge,
  },
});
