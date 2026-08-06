import React, { useState, useRef, useEffect } from 'react';
import Feedback from './Feedback.jsx';
import useKeyboard from '../hooks/useKeyboard.js';

export default function FillQ({ q, onAnswer }) {
  const [val, setVal] = useState('');
  const [done, setDone] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const ok = q.answers.some(a => a.toLowerCase().trim() === val.toLowerCase().trim());

  function confirm() {
    if (val.trim() && !done) setDone(true);
  }

  useKeyboard({
    'ArrowRight': () => done && onAnswer(ok),
    'Enter':      () => done && onAnswer(ok),
  });

  return (
    <div>
      <div className="box" style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.45 }}>{q.q}</div>
      </div>

      <input
        ref={inputRef}
        className="inp"
        value={val}
        disabled={done}
        placeholder="Typ je antwoord…"
        onChange={e => setVal(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && val.trim() && !done) confirm(); }}
      />

      {!done && (
        <button className="btn" style={{ marginTop: 12, width: '100%' }} disabled={!val.trim()} onClick={confirm}>
          Controleer <span style={{ opacity: .5, fontSize: 12 }}>Enter</span>
        </button>
      )}

      {done && !ok && (
        <div style={{ marginTop: 12, fontSize: 14, padding: '10px 14px', border: '2px solid var(--ink)', borderRadius: 4, background: 'var(--paper)' }}>
          Correct antwoord: <strong style={{ color: 'var(--green)' }}>{q.answers[0]}</strong>
        </div>
      )}

      {done && <Feedback ok={ok} exp={q.exp} onNext={() => onAnswer(ok)} />}
    </div>
  );
}
