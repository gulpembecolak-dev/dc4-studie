import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import Feedback from './Feedback.jsx';
import useKeyboard from '../hooks/useKeyboard.js';

export default function MCQ({ q, onAnswer }) {
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState(false);
  const ok = sel === q.correct;

  function confirm() {
    if (sel !== null && !done) setDone(true);
  }

  useKeyboard({
    '1': () => !done && setSel(0),
    '2': () => !done && setSel(1),
    '3': () => !done && setSel(2),
    '4': () => !done && setSel(3),
    'Enter':      () => { if (!done && sel !== null) confirm(); else if (done) onAnswer(ok); },
    'ArrowRight': () => done && onAnswer(ok),
  });

  return (
    <div>
      <div className="box" style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.4 }}>{q.q}</div>
      </div>

      {q.options.map((opt, i) => {
        let bg = 'var(--paper)', color = 'var(--ink)';
        if (done && i === q.correct) { bg = 'var(--green)'; color = '#fff'; }
        else if (done && i === sel)   { bg = 'var(--red)';   color = '#fff'; }
        else if (!done && i === sel)  { bg = 'var(--blue)';  color = '#fff'; }
        return (
          <button key={i} className="opt" disabled={done} onClick={() => !done && setSel(i)}
            style={{ background: bg, color, borderColor: 'var(--ink)', position: 'relative' }}>
            <span style={{ fontWeight: 700, marginRight: 8, opacity: done ? 1 : 0.5 }}>
              {i + 1}.
            </span>
            {opt}
            {done && i === q.correct && <Check size={15} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)' }} />}
            {done && i === sel && i !== q.correct && <X size={15} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)' }} />}
          </button>
        );
      })}

      {!done && sel !== null && (
        <button className="btn" style={{ width: '100%', marginTop: 4 }} onClick={confirm}>
          Bevestig <span style={{ opacity: .5, fontSize: 12 }}>Enter</span>
        </button>
      )}

      {done && <Feedback ok={ok} exp={q.exp} onNext={() => onAnswer(ok)} />}

      {!done && (
        <div className="kbd-hint">
          <span><span className="kbd">1–{q.options.length}</span> selecteer</span>
          <span><span className="kbd">Enter</span> bevestig</span>
        </div>
      )}
    </div>
  );
}
