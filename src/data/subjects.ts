import pldcRaw from './pldc.json';
import cnxhkhRaw from './cnxhkh.json';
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
  }
];
