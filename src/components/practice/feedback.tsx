import type { Feedback } from '@/lib/feedback';
import type { WfdToken } from '@/lib/wfd';
import { LivePip } from '../ui';

export function Panel({ good, title, score, children }: { good: boolean; title: string; score?: string; children?: React.ReactNode }) {
  return <div className={`feedback ${good ? '' : 'feedback-demo'}`}><div className="reaction"><LivePip mode={good ? 'nod' : 'think'} /><h3>{title}</h3>{score && <strong className="big-score">{score}</strong>}</div>{children}</div>;
}

export const FeedbackPanel = ({ f }: { f: Feedback }) => <Panel good={f.score / f.max >= 0.7} title={f.title} score={`${Math.round(f.score)}/${f.max}`}>
  {f.text && <p>{f.text}</p>}
  <div className="score-rows">{f.rows.map(r => <div key={r.name}><div className="row-between"><strong>{r.name}</strong><span>{Math.round(r.score)}/{r.max}</span></div><div className="tiny-progress"><i style={{ width: `${(r.score / r.max) * 100}%` }} /></div>{r.comment && <p>{r.comment}</p>}</div>)}</div>
  {f.lists.map(l => <section key={l.name}><h4>{l.name}</h4><ul>{l.items.map((x, i) => <li key={i}>{x}</li>)}</ul></section>)}
  {f.notes.map(n => <section key={n.name}><h4>{n.name}</h4><p className="note-text">{n.text}</p></section>)}
</Panel>;

const NAMES = { correct: 'right', missing: 'missing word', incorrect: 'wrong word', misspelled: 'spelling', extra: 'extra word', order: 'wrong place' };
export const Words = ({ list }: { list: WfdToken[] }) => <div className="words">{list.map((t, i) => <span key={i} className={t.kind === 'correct' ? 'right' : 'wrong'}>
  {t.actual && (t.kind === 'correct' ? t.actual : <del>{t.actual}</del>)}{t.kind !== 'correct' && t.expected && <ins> {t.expected}</ins>}{t.kind !== 'correct' && <small>{NAMES[t.kind]}</small>}</span>)}</div>;
