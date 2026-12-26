export type LegalBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'note'; text: string };

export type LegalDocument = {
  id: 'privacy' | 'terms';
  title: string;
  version: string;
  draftNotice: string;
  effectiveDate: string;
  blocks: LegalBlock[];
};
