import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentProps, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';

import {
  logEvent,
  QUERY_JOB_TIMEOUT_MS,
  useQueryJob,
  useSaveIdea,
  useStartQuery,
} from '@/api';
import { AppHeader, AppText, ErrorState, LoadingState, LogoMark, Screen, useTabBarSpace } from '@/components';
import { useSession } from '@/features/auth';
import { colors, radii, spacing } from '@/theme';
import { useTenant } from '@/tenant';

import { AnswerView } from './AnswerView';
import { AskBackdrop } from './AskBackdrop';
import { AskInput } from './AskInput';

type Source = 'typed' | 'starter' | 'link';

const SUGGESTION_ICONS: ComponentProps<typeof Ionicons>['name'][] = [
  'people-outline',
  'cash-outline',
  'pricetag-outline',
  'receipt-outline',
];

export function AskScreen() {
  const { question: questionParam } = useLocalSearchParams<{ question?: string }>();
  const firstName = useSession()?.user.firstName;
  const { starterQuestions } = useTenant();
  const tabBarSpace = useTabBarSpace();

  const start = useStartQuery();
  const saveIdea = useSaveIdea();
  const [asked, setAsked] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [timedOutJobId, setTimedOutJobId] = useState<string | null>(null);
  const [savedJobId, setSavedJobId] = useState<string | null>(null);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const job = useQueryJob(jobId);

  const ask = useCallback(
    (text: string, source: Source) => {
      const question = text.trim();
      if (!question) return;
      logEvent('question_asked', { source });
      setAsked(question);
      setJobId(null);
      setDraft('');
      saveIdea.reset();
      start.mutate(question, { onSuccess: (created) => setJobId(created.id) });
    },
    // start and saveIdea are new objects each render; their mutate/reset are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [start.mutate, saveIdea.reset],
  );

  // /ask?question=... (Overview next steps) asks straight away, once per value.
  const handledParam = useRef<string | null>(null);
  useEffect(() => {
    if (typeof questionParam !== 'string' || !questionParam.trim()) return;
    if (handledParam.current === questionParam) return;
    handledParam.current = questionParam;
    ask(questionParam, 'link');
  }, [questionParam, ask]);

  const data = job.data;
  const finished = data?.status === 'done' || data?.status === 'failed';
  const createdAt = data?.createdAt;

  // The query hook stops polling after the timeout; show that as a failure.
  useEffect(() => {
    if (!jobId || !createdAt || finished) return;
    const remaining = new Date(createdAt).getTime() + QUERY_JOB_TIMEOUT_MS - Date.now();
    const timer = setTimeout(() => setTimedOutJobId(jobId), Math.max(0, remaining));
    return () => clearTimeout(timer);
  }, [jobId, createdAt, finished]);
  const timedOut = jobId !== null && timedOutJobId === jobId;

  const result = data?.status === 'done' ? data.result : undefined;
  const failed = start.isError || job.isError || data?.status === 'failed' || (timedOut && !result);

  const shownFor = useRef<string | null>(null);
  useEffect(() => {
    if (!result || !jobId || shownFor.current === jobId) return;
    shownFor.current = jobId;
    logEvent('answer_shown');
  }, [result, jobId]);

  const onSave = () => {
    if (!asked || !result || !jobId) return;
    saveIdea.mutate(
      { jobId },
      {
        onSuccess: () => {
          setSavedJobId(jobId);
          logEvent('idea_saved');
        },
      },
    );
  };

  const failureMessage = timedOut
    ? 'This is taking longer than expected. Please try again.'
    : data?.status === 'failed'
      ? data.error
      : undefined;

  return (
    <Screen testID="ask-screen" scroll={false} contentStyle={{ paddingBottom: 0, gap: 0 }}>
      <AskBackdrop />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <AppHeader showLogo={false} />
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1, gap: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.lg }}
          keyboardShouldPersistTaps="handled">
          {asked === null ? (
            <View testID="ask-empty" style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.lg }}>
              <LogoMark width={72} />
              <AppText variant="title" style={{ textAlign: 'center', color: colors.navy }}>
                {firstName ? `Hey ${firstName}, I'm Galton` : "Hey, I'm Galton"}
              </AppText>
              <AppText muted style={{ textAlign: 'center' }}>
                Ask me about your cash, sales or what might happen next.
              </AppText>
            </View>
          ) : failed ? (
            <ErrorState message={failureMessage} onRetry={() => ask(asked, 'typed')} />
          ) : result && jobId ? (
            <AnswerView
              question={asked}
              result={result}
              saved={savedJobId === jobId}
              saving={saveIdea.isPending}
              saveFailed={saveIdea.isError}
              onSave={onSave}
              onFollowUp={() => inputRef.current?.focus()}
            />
          ) : (
            <View style={{ gap: spacing.md }}>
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
                <AppText onNavy>{asked}</AppText>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm }}>
                <LogoMark width={28} />
                <View
                  style={{
                    flex: 1,
                    backgroundColor: colors.card,
                    borderRadius: radii.lg,
                    padding: spacing.lg,
                  }}>
                  <LoadingState label="Working on it…" />
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={{ gap: spacing.md, paddingBottom: tabBarSpace }}>
          {asked === null && starterQuestions.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {starterQuestions.map((question, index) => (
                <Pressable
                  key={question}
                  accessibilityRole="button"
                  accessibilityLabel={question}
                  onPress={() => ask(question, 'starter')}
                  style={({ pressed }) => ({
                    flexBasis: '47%',
                    flexGrow: 1,
                    minHeight: 92,
                    justifyContent: 'space-between',
                    gap: spacing.sm,
                    padding: spacing.md,
                    borderRadius: radii.lg,
                    backgroundColor: colors.card,
                    opacity: pressed ? 0.7 : 1,
                  })}>
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: radii.sm,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: colors.base,
                    }}>
                    <Ionicons
                      name={SUGGESTION_ICONS[index % SUGGESTION_ICONS.length]}
                      size={18}
                      color={colors.navy}
                    />
                  </View>
                  <AppText variant="label" style={{ color: colors.navy }}>
                    {question}
                  </AppText>
                </Pressable>
              ))}
            </View>
          ) : null}
          <AskInput
            inputRef={inputRef}
            value={draft}
            onChangeText={setDraft}
            onSubmit={() => ask(draft, 'typed')}
            disabled={start.isPending || (asked !== null && !failed && !result)}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
