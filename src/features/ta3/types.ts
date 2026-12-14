export type CardKind = 'memory' | 'tf' | 'grammar';
export type SourceStatus = 'notes' | 'verified' | 'grammar';

export interface StudyCard {
  id: string;
  kind: CardKind;
  group: string;
  label: string;
  prompt: string;
  answer: string;
  accepted: string[];
  status: SourceStatus;
  explanation: string;
  grammarTitle: string;
  grammarNote: string;
  options?: string[];
  source?: string;
}

export interface GrammarTopic {
  unit: number;
  name: string;
  page: number;
  items: { title: string; use: string; formula: string; example: string; pitfall: string }[];
  talkTitle: string;
  talk: string;
}

export interface TA3Data {
  cards: StudyCard[];
  grammar: GrammarTopic[];
  pending: { label: string; answer: string; reason: string }[];
  sourceNote: string;
}
