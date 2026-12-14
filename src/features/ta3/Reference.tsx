import { useState } from 'react';
import { Download, Search } from 'lucide-react';
import { ta3 } from '../../data/ta3';
import { statusLabels } from './practice';
import type { StudyCard } from './types';

export function AnswerReference({ cards }: { cards: StudyCard[] }) {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLocaleLowerCase();
  const matches = cards.filter((card) => `${card.label} ${card.prompt} ${card.answer}`.toLocaleLowerCase().includes(needle));
  return <section className="ta3-reference">
    <label className="ta3-search" htmlFor="ta3-search"><Search size={18} />Tìm trong đáp án đang chọn</label>
    <input id="ta3-search" type="search" placeholder="Ví dụ: Bài 7, guitar, Jessica…" value={query} onChange={(event) => setQuery(event.target.value)} />
    <p className="ta3-muted">{matches.length} câu · Mở từng câu để tự nhớ trước khi xem đáp án.</p>
    {matches.map((card) => <details key={card.id} className="ta3-reference-row">
      <summary><span>{card.label}</span><span className="ta3-reference-prompt">{card.prompt}</span></summary>
      <span className={`ta3-status ${card.status}`}>{statusLabels[card.status]}</span>
      <p className="ta3-answer-text">{card.answer}</p><p>{card.explanation}</p>
      {card.source && <p className="ta3-muted">{card.source}</p>}
    </details>)}
    {!matches.length && <p className="ta3-empty">Không có câu phù hợp. Thử từ khóa khác hoặc đổi nhóm.</p>}
    <details className="ta3-source-note"><summary>2 ghi chú cần bổ sung đề gốc</summary>{ta3.pending.map((item) => <p key={item.label}><strong>{item.label}: {item.answer}</strong><br />{item.reason}</p>)}</details>
  </section>;
}

export function GrammarReference() {
  const [unit, setUnit] = useState('');
  return <section className="ta3-grammar-reference">
    <div className="ta3-reference-toolbar"><div><h2>24 mục ngữ pháp, đọc là dùng</h2><p className="ta3-muted">Khi dùng → công thức → ví dụ → lỗi dễ nhầm.</p></div><a className="btn btn-outline" href="./ta3/speakout-grammar.pdf" download><Download size={17} />Tải bản 4 trang</a></div>
    <label htmlFor="ta3-grammar-unit">Chọn Unit</label><select id="ta3-grammar-unit" value={unit} onChange={(event) => setUnit(event.target.value)}><option value="">Tất cả 12 Unit</option>{ta3.grammar.map((topic) => <option key={topic.unit} value={topic.unit}>Unit {topic.unit} · {topic.name}</option>)}</select>
    <p className="ta3-muted">S = chủ ngữ; V = nguyên mẫu; V2 = quá khứ; V3 = phân từ; N = danh từ; adj = tính từ.</p>
    {ta3.grammar.filter((topic) => !unit || String(topic.unit) === unit).map((topic) => <section key={topic.unit} className="ta3-grammar-unit"><h3>Unit {topic.unit} · {topic.name}<small>Language Bank, trang {topic.page}</small></h3>{topic.items.map((item) => <details key={item.title} className="ta3-reference-row"><summary>{item.title}</summary><p>{item.use}</p><p className="ta3-formula">{item.formula}</p><p><strong>Ví dụ:</strong> {item.example}</p><p className="ta3-muted"><strong>Dễ nhầm:</strong> {item.pitfall}</p></details>)}<p className="ta3-muted"><strong>{topic.talkTitle}:</strong> {topic.talk}</p></section>)}
  </section>;
}
