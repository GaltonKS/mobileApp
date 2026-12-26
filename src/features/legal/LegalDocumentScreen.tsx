import { View } from 'react-native';

import { AppText, Card, Screen } from '@/components';
import { colors, spacing } from '@/theme';

import type { LegalBlock, LegalDocument } from './types';

function Block({ block }: { block: LegalBlock }) {
  if (block.type === 'heading') {
    return <AppText variant="heading">{block.text}</AppText>;
  }
  if (block.type === 'note') {
    return (
      <AppText muted variant="label">
        {block.text}
      </AppText>
    );
  }
  if (block.type === 'list') {
    return (
      <View style={{ gap: spacing.sm }}>
        {block.items.map((item) => (
          <View key={item} style={{ flexDirection: 'row', gap: spacing.sm }}>
            <AppText style={{ color: colors.textMuted }}>•</AppText>
            <AppText style={{ flex: 1 }}>{item}</AppText>
          </View>
        ))}
      </View>
    );
  }
  return <AppText>{block.text}</AppText>;
}

/** Full text of the Privacy Policy or Terms and Conditions. */
export function LegalDocumentScreen({ document }: { document: LegalDocument }) {
  return (
    <Screen testID={`${document.id}-screen`} variant="detail">
      <AppText variant="title">{document.title}</AppText>
      <Card style={{ gap: spacing.sm, backgroundColor: colors.navyWash, borderColor: colors.hairline }}>
        <AppText variant="label">{document.draftNotice}</AppText>
        <AppText muted variant="label">
          Effective date: {document.effectiveDate}
        </AppText>
      </Card>
      <View style={{ gap: spacing.lg }}>
        {document.blocks.map((block, index) => (
          <Block key={`${block.type}-${index}`} block={block} />
        ))}
      </View>
    </Screen>
  );
}
