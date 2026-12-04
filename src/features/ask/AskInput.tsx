import Ionicons from '@expo/vector-icons/Ionicons';
import type { Ref } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { colors, MIN_TAP, radii, spacing, type } from '@/theme';

export type AskInputProps = {
  inputRef?: Ref<React.ComponentRef<typeof TextInput>>;
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
};

/** Question box with a send button. The voice button is hidden until Phase 2. */
export function AskInput({ inputRef, value, onChangeText, onSubmit, disabled }: AskInputProps) {
  const canSend = !disabled && value.trim().length > 0;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: spacing.sm,
        padding: spacing.xs + 2,
        paddingLeft: spacing.lg,
        borderRadius: radii.lg,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.hairline,
      }}>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={canSend ? onSubmit : undefined}
        placeholder="Ask Galton a question"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Your question"
        returnKeyType="send"
        blurOnSubmit
        multiline
        style={[
          type.body,
          { flex: 1, minHeight: MIN_TAP, maxHeight: 120, paddingVertical: spacing.sm, color: colors.text },
        ]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Send"
        accessibilityState={{ disabled: !canSend }}
        disabled={!canSend}
        onPress={onSubmit}
        style={{
          width: MIN_TAP,
          height: MIN_TAP,
          borderRadius: radii.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.navy,
          opacity: canSend ? 1 : 0.4,
        }}>
        <Ionicons name="arrow-up" size={22} color={colors.onNavy} />
      </Pressable>
    </View>
  );
}
