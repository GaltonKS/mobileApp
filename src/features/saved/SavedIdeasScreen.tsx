import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useSavedIdeas } from '@/api';
import { AppText, Card, EmptyState, ErrorState, LoadingState, Screen } from '@/components';
import { formatDate, formatValue } from '@/lib/format';
import { spacing } from '@/theme';

/** Saved forecasts and scenarios, newest first. Tap one to open it. */
export function SavedIdeasScreen() {
  const { data, isPending, isError, isRefetching, refetch } = useSavedIdeas();
  const ideas = data ? [...data].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [];

  return (
    <Screen testID="saved-screen" refreshing={isRefetching} onRefresh={() => void refetch()}>
      <AppText variant="title">Saved</AppText>
      {isPending ? (
        <LoadingState label="Loading saved ideas…" detail="Opening the ideas you saved earlier." />
      ) : isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : ideas.length === 0 ? (
        <EmptyState
          title="Nothing saved yet"
          message="Ask a question, then save the answer to find it here."
          action={{ label: 'Go to Ask', onPress: () => router.navigate('/ask') }}
        />
      ) : (
        <View style={{ gap: spacing.md }}>
          {ideas.map((idea) => (
            <Pressable
              key={idea.id}
              accessibilityRole="button"
              accessibilityLabel={`${idea.title}, saved ${formatDate(idea.createdAt)}`}
              onPress={() => router.push({ pathname: '/saved/[id]', params: { id: idea.id } })}>
              <Card style={{ gap: spacing.xs }}>
                <AppText variant="heading">{idea.title}</AppText>
                <AppText variant="caption" muted>
                  {formatDate(idea.createdAt)}
                </AppText>
                <AppText>
                  Most likely {formatValue(idea.result.range.p50, idea.result.range.unit, { compact: true })}
                </AppText>
              </Card>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}
