import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { logEvent, useSavedIdea } from '@/api';
import { AppText, Card, ErrorState, LoadingState, RangeBar, Screen } from '@/components';
import { formatDate } from '@/lib/format';
import { spacing } from '@/theme';

/** One saved idea: the answer, the likely range and the assumptions behind it. */
export function SavedIdeaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: idea, isPending, isError, isRefetching, refetch } = useSavedIdea(id);

  const loadedId = idea?.id;
  useEffect(() => {
    if (loadedId) logEvent('saved_idea_opened', { id: loadedId });
  }, [loadedId]);

  return (
    <Screen testID="saved-idea-screen" variant="detail" refreshing={isRefetching} onRefresh={() => void refetch()}>
      {isPending ? (
        <LoadingState label="Loading saved idea…" detail="Opening this saved answer." />
      ) : isError ? (
        <ErrorState message="We couldn't open that saved idea. Try again." onRetry={() => void refetch()} />
      ) : (
        <>
          <AppText variant="title">{idea.title}</AppText>
          <AppText variant="caption" muted>
            Saved {formatDate(idea.createdAt)} · {idea.question}
          </AppText>
          <Card>
            <AppText>{idea.result.answer}</AppText>
          </Card>
          <Card>
            <RangeBar range={idea.result.range} label={idea.result.rangeLabel} />
          </Card>
          {idea.result.assumptions.length > 0 ? (
            <Card style={{ gap: spacing.sm }}>
              <AppText variant="heading">Assumptions</AppText>
              {idea.result.assumptions.map((a) => (
                <AppText key={a}>• {a}</AppText>
              ))}
            </Card>
          ) : null}
        </>
      )}
    </Screen>
  );
}
