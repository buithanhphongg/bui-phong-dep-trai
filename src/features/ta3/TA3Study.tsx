import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap, RotateCcw } from 'lucide-react';
import { ta3 } from '../../data/ta3';
import type { AnswerRecord } from '../../types';
import type { CardKind, StudyCard } from './types';
import { filterCards, kindLabels, makeSession } from './practice';
import { SessionCard } from './SessionCard';
import { AnswerReference, GrammarReference } from './Reference';
import './ta3.css';

interface Props {
  answers: Record<string, AnswerRecord>;
  onAnswer: (id: string, correct: boolean) => void;
}

export function TA3Study({ answers, onAnswer }: Props) {
  const [view, setView] = useState<'practice' | 'reference' | 'grammar'>('practice');
  const [kind, setKind] = useState<CardKind>('memory');
  const [group, setGroup] = useState('');
  const [verified, setVerified] = useState(false);
  const [size, setSize] = useState(10);
  const [session, setSession] = useState<StudyCard[] | null>(null);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<{ card: StudyCard; correct: boolean }[]>([]);
  const [finished, setFinished] = useState(false);

  const pool = useMemo(() => filterCards(ta3.cards, kind, group, verified), [kind, group, verified]);
  const groups = useMemo(() => [...new Map(ta3.cards.filter((card) => card.kind === kind).map((card) => [card.group, card.label.split(' · ')[0]])).entries()], [kind]);
  const wrong = pool.filter((card) => answers[card.id]?.isCorrect === false).length;
  const correct = pool.filter((card) => answers[card.id]?.isCorrect).length;
  const mistakes = results.filter((result) => !result.correct).map((result) => result.card);
  const roundCorrect = results.filter((result) => result.correct).length;

  const start = (wrongOnly = false, fromCards = pool) => {
    const next = makeSession(fromCards, answers, size, wrongOnly);
    if (!next.length) return;
    setSession(next); setIndex(0); setResults([]); setFinished(false); setView('practice');
  };
  const resetRound = () => { setSession(null); setFinished(false); setResults([]); setIndex(0); };
  const changeView = (next: typeof view) => { resetRound(); setView(next); };
  const changeKind = (next: CardKind) => { setKind(next); setGroup(''); setVerified(false); };
  const grade = (card: StudyCard, isCorrect: boolean) => {
    setResults((previous) => [...previous, { card, correct: isCorrect }]);
    onAnswer(card.id, isCorrect);
  };

  return <main className="ta3" id="ta3-study">
    <div className="ta3-heading"><div><p className="ta3-eyebrow">TIẾNG ANH 3</p><h1>Nhớ bằng cách tự trả lời.</h1><p>Học từng lượt ngắn. Xem lý do sau mỗi câu, rồi ôn lại phần chưa nhớ.</p></div><span className="ta3-count">{ta3.cards.length} câu luyện</span></div>
    <nav className="ta3-tabs" aria-label="Nội dung TA3">
      <button aria-pressed={view === 'practice'} onClick={() => changeView('practice')}><GraduationCap size={18} />Hỏi – đáp</button>
      <button aria-pressed={view === 'reference'} onClick={() => changeView('reference')}><CheckCircle2 size={18} />Tra đáp án</button>
      <button aria-pressed={view === 'grammar'} onClick={() => changeView('grammar')}><BookOpen size={18} />Sổ cấu trúc</button>
    </nav>
    {!session && view !== 'grammar' && <section className="ta3-setup" aria-label="Chọn nội dung luyện">
      <div className="ta3-kind-buttons">{(Object.keys(kindLabels) as CardKind[]).map((value) => <button key={value} onClick={() => changeKind(value)} aria-pressed={kind === value}>{kindLabels[value]}<small>{ta3.cards.filter((card) => card.kind === value).length} câu</small></button>)}</div>
      <div className="ta3-filters"><label htmlFor="ta3-group">Chọn bài / nhóm<select id="ta3-group" value={group} onChange={(event) => setGroup(event.target.value)}><option value="">Tất cả nhóm {kindLabels[kind].toLowerCase()}</option>{groups.map(([id, title]) => <option key={id} value={id}>{title}</option>)}</select></label>
        {view === 'practice' && <label htmlFor="ta3-size">Mỗi lượt<select id="ta3-size" value={size} onChange={(event) => setSize(Number(event.target.value))}><option value={10}>10 câu</option><option value={20}>20 câu</option><option value={999}>Tất cả câu đang chọn</option></select></label>}
      </div>
      {kind === 'tf' && <label className="ta3-checkbox"><input type="checkbox" checked={verified} onChange={(event) => setVerified(event.target.checked)} />Chỉ câu đã đối chiếu âm thanh (14 câu)</label>}
      <p className="ta3-scope-note">{kind === 'memory' ? 'Gõ tiếng Anh từ gợi ý tiếng Việt để nhớ đáp án trong ảnh. Đây là câu luyện tự soạn, không phải đề nghe gốc.' : kind === 'tf' ? 'Các mệnh đề luyện được viết lại từ ghi chú trong Word. Mỗi câu có nhãn nguồn; nhóm Jessica đã sửa 26 → 16 hiệu sách.' : 'Chọn đáp án đúng và đọc giải thích ngắn. Nội dung theo 12 Unit Speakout Pre-intermediate, 2nd edition.'}</p>
    </section>}

    {view === 'grammar' ? <GrammarReference /> : view === 'reference' ? <AnswerReference cards={pool} /> : session && !finished ? <SessionCard key={`${index}-${session[index].id}`} card={session[index]} index={index} total={session.length} onGrade={grade} onLeave={() => setFinished(true)} onNext={() => index + 1 < session.length ? setIndex(index + 1) : setFinished(true)} /> : finished ? <section className="ta3-summary" aria-label="Kết quả lượt học">
      <p className="ta3-eyebrow">XONG MỘT LƯỢT</p><h2>{roundCorrect}/{results.length} câu khớp đáp án</h2><p>{results.length ? mistakes.length ? `Còn ${mistakes.length} câu để ôn lại. Hãy thử nhớ lại trước khi xem đáp án.` : 'Bạn trả lời đúng tất cả câu vừa làm. Thử lượt mới để kiểm tra trí nhớ nhé.' : 'Bạn chưa trả lời câu nào trong lượt này.'}</p>
      <div className="ta3-actions">{mistakes.length > 0 && <button className="btn btn-primary" onClick={() => start(false, mistakes)}><RotateCcw size={17} />Ôn lại {mistakes.length} câu chưa nhớ</button>}<button className="btn btn-outline" onClick={resetRound}>Chọn lượt mới</button></div>
      {mistakes.map((card) => <details className="ta3-reference-row" key={card.id}><summary>{card.label}: {card.prompt}</summary><p className="ta3-answer-text">{card.answer}</p><p>{card.explanation}</p></details>)}
    </section> : <section className="ta3-start">
      <div className="ta3-stats"><div><strong>{pool.length}</strong><span>Câu đang chọn</span></div><div><strong>{correct}</strong><span>Đã trả lời đúng</span></div><div><strong>{wrong}</strong><span>Cần ôn lại</span></div></div>
      <h2>Một lượt {Math.min(size, pool.length)} câu, bắt đầu nhé?</h2><p>Ưu tiên câu đã sai và câu chưa học. Trả lời xong mới hiện đáp án cùng cấu trúc liên quan.</p>
      {!pool.length && <p role="status">Nhóm này chưa có câu phù hợp. Bạn đổi nhóm hoặc bỏ bộ lọc âm thanh nhé.</p>}
      <div className="ta3-actions"><button className="btn btn-primary" disabled={!pool.length} onClick={() => start()}>Bắt đầu hỏi – đáp<ArrowRight size={18} /></button><button className="btn btn-outline" disabled={!wrong} onClick={() => start(true)}><RotateCcw size={17} />Ôn {wrong} câu chưa nhớ</button></div>
      <p className="ta3-muted">Tiến độ được lưu trên trình duyệt này. Chuyển máy hoặc trình duyệt sẽ có tiến độ riêng.</p>
    </section>}
    <details className="ta3-source-note"><summary>Nguồn nội dung và mức độ kiểm chứng</summary><p>{ta3.sourceNote}</p><p>“Theo tài liệu” nghĩa là khớp đáp án bạn lưu, chưa khẳng định đáp án của đề nghe gốc. Hai ghi chú bị thiếu chỉ nằm trong mục Tra đáp án.</p><p>Phần đọc đáp án dùng giọng tổng hợp của trình duyệt để tập phát âm, không thay cho âm thanh của bài nghe.</p></details>
  </main>;
}
