import type { AnswerRecord } from '../../types';
import type { CardKind, StudyCard } from './types';

export function normalizeAnswer(value: string): string {
  return value.normalize('NFKD').toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[‘’]/g, "'")
    .replace(/\bi['’]m\b/g, 'i am')
    .replace(/\bhe['’]ll\b/g, 'he will')
    .replace(/\b(\d+)\s*£|£\s*(\d+)/g, (_, a, b) => `${a || b} pounds`)
    .replace(/€\s*(\d+)/g, '$1 euros')
    .replace(/\b0?(\d{1,2})[:.](\d{2})\b/g, '$1$2')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]/g, '');
}

export function checkAnswer(card: StudyCard, value: string): boolean {
  const normalized = normalizeAnswer(value);
  return normalized.length > 0 && card.accepted.some((answer) => normalizeAnswer(answer) === normalized);
}

export function filterCards(cards: StudyCard[], kind: CardKind, group: string, verified: boolean) {
  return cards.filter((card) => card.kind === kind && (!group || card.group === group) && (!verified || card.status === 'verified'));
}

export function makeSession(
  cards: StudyCard[], answers: Record<string, AnswerRecord>, size: number,
  wrongOnly = false, random: () => number = Math.random
): StudyCard[] {
  const copy = cards.filter((card) => !wrongOnly || answers[card.id]?.isCorrect === false);
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  const priority = (card: StudyCard) => !answers[card.id] ? 1 : answers[card.id].isCorrect ? 2 : 0;
  copy.sort((a, b) => priority(a) - priority(b));
  return copy.slice(0, size);
}

export const statusLabels = {
  notes: 'Theo tài liệu · chưa kiểm audio',
  verified: 'Đã đối chiếu âm thanh',
  grammar: 'Ngữ pháp Speakout'
};

export const kindLabels: Record<CardKind, string> = {
  memory: 'Nhớ đáp án', tf: 'True / False', grammar: 'Ngữ pháp'
};
