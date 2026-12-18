import pldcRaw from './pldc.json';
import cnxhkhRaw from './cnxhkh.json';
import { ta3Bank } from './ta3';
import { QuestionBank, SubjectItem } from '../types';

export const SUBJECTS: SubjectItem[] = [
  {
    id: 'pldc',
    shortName: 'PLĐC',
    name: 'Pháp luật đại cương',
    icon: '⚖️',
    bank: pldcRaw as QuestionBank
  },
  {
    id: 'cnxhkh',
    shortName: 'CNXHKH',
    name: 'Chủ nghĩa xã hội khoa học',
    icon: '📕',
    bank: cnxhkhRaw as QuestionBank
  },
  {
    id: 'ta3',
    shortName: 'TA3',
    name: 'TA3 · Tiếng Anh 3',
    icon: '🇬🇧',
    bank: ta3Bank
  },
  {
    id: 'koi',
    shortName: 'KOI',
    name: 'KOI Thé',
    icon: '🔒',
    bank: { title: 'KOI Thé', total: 75, chapters: [], questions: [] }
  }
];
