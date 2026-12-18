import { FormEvent, useState } from 'react';
import { ArrowRight, Check, LockKeyhole, RotateCcw } from 'lucide-react';
import type { AnswerRecord } from '../../types';
import { Bank, Card, Envelope, makeRound, matchesValue, unlock } from './study';
import './koi.css';

interface StudyProps {
  answers: Record<string, AnswerRecord>;
  onAnswer: (id: string, correct: boolean) => void;
}

async function readEnvelope(): Promise<Envelope> {
  const url = new URL('./bank.enc.json', import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error('Study bank unavailable');
  return response.json();
}

export function KoiStudy(props: StudyProps) {
  const [bank, setBank] = useState<Bank | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!/^\d{6}$/.test(pin)) { setError('Nhập đủ 6 chữ số.'); return; }
    if (!window.crypto?.subtle) { setError('Hãy mở trang bằng liên kết HTTPS trên trình duyệt mới.'); return; }
    setBusy(true);
    setError('');
    try {
      const file = await readEnvelope();
      setBank(await unlock(pin, file));
      setPin('');
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'OperationError') {
        setError('Mã chưa đúng. Bạn thử lại nhé.');
        setPin('');
      } else {
        setError('Chưa mở được bộ câu hỏi. Kiểm tra kết nối rồi thử lại.');
      }
    } finally { setBusy(false); }
  }

  if (bank) return <Practice {...props} bank={bank} lock={() => setBank(null)} />;
  return <main className="koi koi-lock">
    <div className="koi-lock-mark"><LockKeyhole size={24} aria-hidden="true" /></div>
    <h2>Ôn thi KOI Thé</h2>
    <p>Nhập mã để luyện nhận order, nhớ định lượng và tập trả lời phỏng vấn.</p>
    <form onSubmit={submit} noValidate>
      <label htmlFor="koi-pin">Mã 6 chữ số</label>
      <input id="koi-pin" type="password" inputMode="numeric" pattern="[0-9]{6}" autoComplete="off"
        maxLength={6} value={pin} onChange={e => { setPin(e.target.value); setError(''); }} aria-describedby={error ? 'koi-error' : undefined} />
      {error && <p id="koi-error" role="alert">{error}</p>}
      <button className="koi-action" disabled={busy}>{busy ? 'Đang mở…' : 'Mở mục ôn tập'} <ArrowRight size={17} /></button>
    </form>
  </main>;
}

function Practice({ bank, answers, onAnswer, lock }: StudyProps & { bank: Bank; lock: () => void }) {
  const [tab, setTab] = useState('practice');
  const [topic, setTopic] = useState('');
  const [limit, setLimit] = useState(10);
  const [queue, setQueue] = useState<Card[]>([]);
  const [marks, setMarks] = useState<boolean[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const groups = [...new Set(bank.cards.map(card => card.group))];
  const selected = bank.cards.filter(card => !topic || card.group === topic);
  const retry = selected.filter(card => answers[card.id]?.isCorrect === false);
  const current = queue[marks.length];

  function start(pool: Card[], length: number) {
    setQueue(makeRound(pool, answers, length));
    setMarks([]);
  }
  function leaveRound() { setQueue([]); setMarks([]); }
  function record(correct: boolean) {
    onAnswer(current.id, correct);
    setMarks(old => [...old, correct]);
  }

  return <main className="koi koi-study">
    <header className="koi-heading">
      <div><p className="koi-caption">KOI Thé</p><h2>Ôn thi tại quầy</h2></div>
      <button className="koi-link" onClick={lock}><LockKeyhole size={15} /> Khóa lại</button>
    </header>
    {queue.length > 0 ? <>
      {current ? <div className="koi-panel">
        <div className="koi-meta"><span>Câu {marks.length + 1} / {queue.length} · {current.group}</span>
          <button className="koi-link" onClick={leaveRound}>Về chọn bài</button></div>
        <progress aria-label="Tiến độ lượt ôn" value={marks.length} max={queue.length} />
        <Question key={current.id} card={current} record={record} last={marks.length + 1 === queue.length} />
      </div> : <section className="koi-panel">
        <h3>Xong lượt ôn</h3><p>Bạn đã nhớ <strong>{marks.filter(Boolean).length}/{queue.length}</strong> câu trong lượt này.</p>
        <div className="koi-buttons">
          {marks.includes(false) && <button className="koi-action" onClick={() => start(queue.filter((_, i) => !marks[i]), queue.length)}>
            <RotateCcw size={16} /> Ôn lại {marks.filter(v => !v).length} câu chưa nhớ</button>}
          <button className="koi-secondary" onClick={leaveRound}>Chọn lượt mới</button>
        </div>
      </section>}
    </> : <>
      <nav className="koi-tabs" aria-label="Nội dung KOI Thé">
        {[['practice','Luyện hỏi – đáp'],['memo','Tra định lượng'],['check','Hỏi lại quản lý']].map(([id,label]) =>
          <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>)}
      </nav>
      {tab === 'practice' && <section className="koi-panel">
        <h3>Bạn muốn ôn phần nào?</h3>
        <p>Câu định lượng được chấm theo số bạn nhập. Với câu vấn đáp, hãy thử nói thành lời rồi gõ các ý chính.</p>
        <div className="koi-selects">
          <label>Chủ đề<select value={topic} onChange={e => setTopic(e.target.value)}>
            <option value="">Tất cả chủ đề ({bank.cards.length} câu)</option>
            {groups.map(group => <option key={group} value={group}>{group} ({bank.cards.filter(c => c.group === group).length} câu)</option>)}
          </select></label>
          <label>Số câu mỗi lượt<select value={limit} onChange={e => setLimit(Number(e.target.value))}>
            <option value={10}>10 câu</option><option value={20}>20 câu</option><option value={bank.cards.length}>Toàn bộ phần đã chọn</option>
          </select></label>
        </div>
        <div className="koi-buttons">
          <button className="koi-action" onClick={() => start(selected, limit)}>Bắt đầu {Math.min(limit, selected.length)} câu <ArrowRight size={17}/></button>
          {retry.length > 0 && <button className="koi-secondary" onClick={() => start(retry, retry.length)}>Ôn {retry.length} câu chưa nhớ</button>}
        </div>
      </section>}
      {tab === 'memo' && <section className="koi-panel">
        <h3>Bảng định lượng</h3><p>Đọc theo hàng để so ba size. Khi tự kiểm tra, bạn có thể che số rồi đọc lại từ trí nhớ.</p>
        <QuantityTable bank={bank} />
        <p className="koi-foot">Số liệu từ phiếu phỏng vấn và ghi chú size ly. Mức HOT trong ảnh cần đối chiếu bảng tại quầy.</p>
        <button className="koi-action" onClick={() => start(bank.cards.filter(c => c.group.startsWith('Định lượng') && c.value !== undefined), bank.cards.length)}>Tự kiểm tra các con số <ArrowRight size={17}/></button>
      </section>}
      {tab === 'check' && <section className="koi-panel">
        <h3>{bank.checks.length} câu cần xác nhận tại quầy</h3>
        <p>Các mục này phụ thuộc menu, máy tại cửa hàng hoặc ghi chú chưa đầy đủ. Mở từng câu để xem chính xác cần hỏi gì.</p>
        {bank.checks.map(check => <details key={check.prompt}><summary>{check.prompt}</summary><p>{check.note}</p>
          <label>Câu trả lời tại cửa hàng của bạn (giữ trong lượt mở này)
            <textarea rows={2} value={notes[check.prompt] || ''} onChange={e => setNotes({ ...notes, [check.prompt]: e.target.value })} />
          </label></details>)}
      </section>}
    </>}
  </main>;
}

function QuantityTable({ bank }: { bank: Bank }) {
  const [hidden, setHidden] = useState(false);
  return <>
    <button className="koi-link" aria-pressed={hidden} onClick={() => setHidden(!hidden)}>{hidden ? 'Hiện định lượng' : 'Che định lượng'}</button>
    <table><caption className="koi-foot">Thể tích ly và khối lượng topping theo size</caption>
      <thead><tr>{['Mức','S','M','L'].map(x => <th scope="col" key={x}>{x}</th>)}</tr></thead>
      <tbody>{bank.table.map(row => <tr key={row.label}><th scope="row">{row.label}</th>
        {row.values.map((v,i) => <td key={i}>{hidden ? '…' : v}</td>)}</tr>)}</tbody>
    </table>
  </>;
}

function Question({ card, record, last }: { card: Card; record: (correct: boolean) => void; last: boolean }) {
  const [input, setInput] = useState('');
  const [shown, setShown] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const numeric = card.value !== undefined;
  const right = !skipped && matchesValue(card, input);
  function submit(event: FormEvent) { event.preventDefault(); if (input.trim()) setShown(true); }
  return <>
    <h3 className="koi-prompt">{card.prompt}</h3>
    <form onSubmit={submit}>
      <label htmlFor="koi-answer">{numeric ? `Đáp số (${card.unit})` : 'Câu trả lời của bạn'}</label>
      {numeric ? <input id="koi-answer" autoComplete="off" inputMode="numeric" value={input} readOnly={shown} onChange={e => setInput(e.target.value)} /> :
        <textarea id="koi-answer" rows={3} value={input} readOnly={shown} onChange={e => setInput(e.target.value)} />}
      {!shown && <div className="koi-buttons">
        <button className="koi-action" disabled={!input.trim()}>{numeric ? 'Chấm đáp số' : 'Đối chiếu ý trả lời'}</button>
        <button type="button" className="koi-secondary" onClick={() => { setSkipped(true); setShown(true); }}>Chưa nhớ</button>
      </div>}
    </form>
    {shown && <div className="koi-feedback" aria-live="polite">
      <h4>{skipped ? 'Xem lại để nhớ' : numeric ? right ? 'Đúng định lượng' : 'Kiểm tra lại đáp số' : 'Bạn đã nêu đủ các ý này chưa?'}</h4>
      <ul>{card.points.map(point => <li key={point}>{point}</li>)}</ul>
      <p className="koi-foot">{card.source}</p>
      <div className="koi-buttons">
        {numeric || skipped ? <button className="koi-action" onClick={() => record(numeric && right)}>
          {last ? 'Xem kết quả' : 'Câu tiếp theo'} <ArrowRight size={16} /></button> : <>
          <button className="koi-action" onClick={() => record(true)}><Check size={16} /> Đủ ý</button>
          <button className="koi-secondary" onClick={() => record(false)}>Còn thiếu ý · ôn lại</button></>}
      </div>
    </div>}
  </>;
}
