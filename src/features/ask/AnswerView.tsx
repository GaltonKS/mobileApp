import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Button, LogoMark, RangeBar } from '@/components';
import { colors, MIN_TAP, spacing } from '@/theme';
import type { QueryResult } from '@/types';

export type AnswerViewProps = {
  question: string;
  result: QueryResult;
  saved: boolean;
  saving: boolean;
  saveFailed: boolean;
  onSave: () => void;
  onFollowUp: () => void;
};

/** Chat-style answer: the question as a bubble, then Galton's reply, range, assumptions, Save and follow-up. */
export function AnswerView({ question, result, saved, saving, saveFailed, onSave, onFollowUp }: AnswerViewProps) {
  const [showAssumptions, setShowAssumptions] = useState(false);

  return (
    <View style={{ gap: spacing.lg }} testID="ask-answer">
      <View
        style={{
          alignSelf: 'flex-end',
          maxWidth: '84%',
          backgroundColor: colors.navy,
          borderRadius: 22,
          borderBottomRightRadius: 6,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
        }}>
        <AppText onNavy>{question}</AppText>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm }}>
        <LogoMark width={28} />
        <View
          style={{
            flex: 1,
            gap: spacing.lg,
            backgroundColor: colors.card,
            borderRadius: 22,
            padding: spacing.lg,
          }}>
          <AppText variant="heading">{result.answer}</AppText>
          <RangeBar range={result.range} label={result.rangeLabel} />
        </View>
      </View>

      {result.assumptions.length > 0 ? (
        <View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showAssumptions }}
            onPress={() => setShowAssumptions((open) => !open)}
            style={{ minHeight: MIN_TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Ionicons name={showAssumptions ? 'chevron-down' : 'chevron-forward'} size={18} color={colors.navy} />
            <AppText variant="bodyStrong">What I assumed</AppText>
          </Pressable>
          {showAssumptions ? (
            <View style={{ gap: spacing.sm, paddingLeft: spacing.xl }}>
              {result.assumptions.map((assumption) => (
                <AppText key={assumption}>{`• ${assumption}`}</AppText>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={{ gap: spacing.md }}>
        <Button
          label={saved ? 'Saved' : 'Save this idea'}
          variant="primary"
          onPress={onSave}
          disabled={saved}
          loading={saving}
        />
        {saved ? <AppText accessibilityLiveRegion="polite">Saved. You can find it under Saved.</AppText> : null}
        {saveFailed ? (
          <AppText accessibilityRole="alert" color={colors.bad}>
            We couldn&apos;t save that. Try again.
          </AppText>
        ) : null}
        <Button label="Ask a follow-up" variant="secondary" onPress={onFollowUp} />
      </View>
    </View>
  );
}
