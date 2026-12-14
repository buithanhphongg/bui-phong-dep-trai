import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, Volume2, XCircle } from 'lucide-react';
import type { StudyCard } from './types';
import { checkAnswer, statusLabels } from './practice';

interface Props {
  card: StudyCard;
  index: number;
  total: number;
  onGrade: (card: StudyCard, correct: boolean) => void;
  onNext: () => void;
  onLeave: () => void;
}

export function SessionCard({ card, index, total, onGrade, onNext, onLeave }: Props) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const [hint, setHint] = useState(false);
  const [error, setError] = useState('');
  const [speechError, setSpeechError] = useState('');
  const answerRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (card.kind === 'memory') answerRef.current?.focus();
    else titleRef.current?.focus();
    return () => window.speechSynthesis?.cancel();
  }, [card.kind]);

  const grade = (value: string, reveal = false) => {
    if (result !== null) return;
    if (!value.trim() && !reveal) { setError('Bạn nhập câu trả lời trước nhé.'); return; }
    const correct = !reveal && checkAnswer(card, value);
    setInput(value); setResult(correct); setError(''); onGrade(card, correct);
    window.setTimeout(() => nextRef.current?.focus(), 0);
  };

  const speak = () => {
    if (!('speechSynthesis' in window)) { setSpeechError('Trình duyệt này chưa hỗ trợ đọc tiếng Anh.'); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(card.answer);
    utterance.lang = 'en-GB'; utterance.rate = 0.8;
    utterance.onerror = () => setSpeechError('Chưa đọc được. Bạn vẫn có thể ôn bằng phần chữ.');
    window.speechSynthesis.speak(utterance);
  };

  return <section className="ta3-session" aria-label="Câu hỏi đang luyện">
    <div className="ta3-session-top"><span>Câu {index + 1} / {total}</span><button className="ta3-text-btn" onClick={onLeave}>Kết thúc lượt</button></div>
    <progress value={index} max={total} aria-label="Tiến độ lượt học" />
    <div className="ta3-question-meta"><span>{card.label}</span><span className={`ta3-status ${card.status}`}>{statusLabels[card.status]}</span></div>
    <h2 ref={titleRef} tabIndex={-1}>{card.prompt}</h2>
    {card.kind === 'tf' && <p className="ta3-muted">Chọn True hoặc False. Các ý chưa có audio đang luyện theo đáp án bạn lưu.</p>}
    {card.kind === 'memory' ? <form onSubmit={(event) => { event.preventDefault(); grade(input); }}>
      <label htmlFor="ta3-answer">Câu trả lời của bạn</label>
      <input ref={answerRef} id="ta3-answer" value={input} onChange={(event) => { setInput(event.target.value); setError(''); }} disabled={result !== null} placeholder="Gõ đáp án tiếng Anh…" autoComplete="off" autoCapitalize="off" spellCheck={false} aria-describedby={error ? 'ta3-input-error' : undefined} />
      {error && <p id="ta3-input-error" className="ta3-error" role="alert">{error}</p>}
      {result === null && <button className="btn btn-primary ta3-check" type="submit">Kiểm tra đáp án</button>}
    </form> : <div className="ta3-choices">
      {(card.kind === 'tf' ? ['True', 'False'] : card.options || []).map((option) => <button key={option} className={`ta3-choice ${result !== null && checkAnswer(card, option) ? 'correct' : ''} ${result === false && input === option ? 'wrong' : ''}`} disabled={result !== null} onClick={() => grade(option)}>{option}</button>)}
    </div>}
    {result === null ? <div className="ta3-help">
      {card.kind === 'memory' && <button className="ta3-text-btn" onClick={() => setHint(true)}><Lightbulb size={16} />Gợi ý chữ đầu</button>}
      <button className="ta3-text-btn" onClick={() => grade('', true)}>Chưa nhớ, xem đáp án</button>
      {hint && <p className="ta3-muted" role="status">Bắt đầu bằng “{card.answer.slice(0, 1)}…” · {card.answer.split(/\s+/).length} từ/cụm tách bằng khoảng trắng.</p>}
    </div> : <div className={`ta3-feedback ${result ? 'correct' : 'needs-review'}`} role="status" aria-live="polite">
      <h3>{result ? <CheckCircle2 size={21} /> : <XCircle size={21} />}{result ? card.status === 'notes' ? 'Khớp đáp án trong tài liệu' : 'Đúng rồi!' : 'Câu này mình ôn lại nhé'}</h3>
      <p className="ta3-answer-text">{card.answer}</p>
      <p>{card.explanation}</p>
      {card.source && <p className="ta3-muted">Nguồn: {card.source}</p>}
      {card.kind === 'memory' && <button className="ta3-text-btn" onClick={speak}><Volume2 size={17} />Đọc đáp án để tập phát âm</button>}
      {speechError && <p className="ta3-muted">{speechError}</p>}
      <details className="ta3-grammar-note"><summary>Học kèm cấu trúc: {card.grammarTitle}</summary><p>{card.grammarNote}</p></details>
      <button ref={nextRef} className="btn btn-primary ta3-next" onClick={onNext}>{index + 1 === total ? 'Xem kết quả lượt học' : 'Câu tiếp theo'}<ArrowRight size={17} /></button>
    </div>}
  </section>;
}
