import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { DiscussionReply, DiscussionThread } from '@/types/models';
import { colors, radius, spacing, typography } from '@/theme';

interface DiscussionThreadItemProps {
  thread: DiscussionThread;
  /** Optional #tag shown next to the timestamp (used in "My discussions"). */
  topicTag?: string;
}

type VoteState = 'up' | 'down' | null;

function VotePill({ baseCount }: { baseCount: number }) {
  const [vote, setVote] = useState<VoteState>(null);
  const count = baseCount + (vote === 'up' ? 1 : vote === 'down' ? -1 : 0);

  return (
    <View style={styles.votePill}>
      <Pressable hitSlop={6} onPress={() => setVote((v) => (v === 'up' ? null : 'up'))}>
        <Ionicons
          name="chevron-up"
          size={16}
          color={vote === 'up' ? colors.accent : colors.textSec}
        />
      </Pressable>
      <Text
        style={[
          styles.voteCount,
          vote === 'up' && { color: colors.accent },
          vote === 'down' && { color: colors.danger },
        ]}
      >
        {count}
      </Text>
      <Pressable hitSlop={6} onPress={() => setVote((v) => (v === 'down' ? null : 'down'))}>
        <Ionicons
          name="chevron-down"
          size={16}
          color={vote === 'down' ? colors.danger : colors.textSec}
        />
      </Pressable>
    </View>
  );
}

function PostBody({
  post,
  isReply,
  topicTag,
}: {
  post: DiscussionReply;
  isReply?: boolean;
  topicTag?: string;
}) {
  return (
    <View style={isReply ? styles.reply : undefined}>
      <View style={styles.authorRow}>
        <Image
          source={{ uri: post.authorAvatarUri }}
          style={styles.avatar}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
        <Text style={typography.bodyStrong} numberOfLines={1}>
          {post.authorName}
        </Text>
        <Text style={[typography.label, { color: colors.textMute }]}>· {post.timeAgo}</Text>
        {topicTag ? (
          <View style={styles.topicTag}>
            <Text style={styles.topicTagText}>#{topicTag}</Text>
          </View>
        ) : null}
      </View>
      <Text style={[typography.body, styles.body]}>{post.body}</Text>
      <View style={styles.actionRow}>
        <VotePill baseCount={post.upvotes} />
        <Pressable style={styles.replyBtn} hitSlop={6}>
          <Ionicons name="arrow-undo-outline" size={14} color={colors.textSec} />
          <Text style={[typography.label, { color: colors.textSec }]}>Reply</Text>
        </Pressable>
        <Pressable hitSlop={6}>
          <MaterialIcons name="more-horiz" size={18} color={colors.textMute} />
        </Pressable>
      </View>
    </View>
  );
}

function DiscussionThreadItem({ thread, topicTag }: DiscussionThreadItemProps) {
  return (
    <View style={styles.container}>
      <PostBody post={thread} topicTag={topicTag} />
      {thread.replies?.map((reply) => (
        <PostBody key={reply.id} post={reply} isReply />
      ))}
    </View>
  );
}

export default React.memo(DiscussionThreadItem);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  topicTag: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  topicTagText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.accent,
  },
  body: {
    marginTop: spacing.sm,
    color: colors.textPri,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  votePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface2,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
  },
  voteCount: {
    ...typography.label,
    color: colors.textPri,
    minWidth: 28,
    textAlign: 'center',
  },
  replyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  reply: {
    marginTop: spacing.lg,
    marginLeft: spacing.xxl + spacing.sm,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
});
