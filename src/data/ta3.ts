import raw from './ta3.json';
import type { QuestionBank } from '../types';
import type { TA3Data } from '../features/ta3/types';

export const ta3 = raw as TA3Data;
const groups = [...new Set(ta3.cards.map((card) => card.group))];

// Reuse the portal's subject navigation, totals and saved progress.
export const ta3Bank: QuestionBank = {
  title: 'Tiếng Anh 3',
  total: ta3.cards.length,
  chapters: groups.map((group, i) => ({
    id: i + 1,
    title: ta3.cards.find((card) => card.group === group)!.label.split(' · ')[0],
    count: ta3.cards.filter((card) => card.group === group).length
  })),
  questions: ta3.cards.map((card, i) => ({
    id: card.id,
    chapter: groups.indexOf(card.group) + 1,
    chapterTitle: card.label.split(' · ')[0],
    num: String(i + 1),
    question: card.prompt,
    options: [{ letter: 'A', text: card.answer }],
    correctIndex: 0,
    explanation: card.explanation
  }))
};
