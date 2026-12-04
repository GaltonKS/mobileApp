import { useLocalSearchParams } from 'expo-router';

import { AppText, Screen } from '@/components';

/** Placeholder from Wave 0. Task 1.4 */
export function SavedIdeaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <Screen testID="saved-idea-screen" variant="detail">
      <AppText variant="title">Saved idea</AppText>
      <AppText muted>Coming in Task 1.4. ({id})</AppText>
    </Screen>
  );
}
