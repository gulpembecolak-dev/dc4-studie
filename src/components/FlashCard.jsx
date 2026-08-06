import React, { useState } from 'react';
import { RotateCcw, Check } from 'lucide-react';
import useKeyboard from '../hooks/useKeyboard.js';

export default function FlashCard({ q, onAnswer }) {
  const [flip, setFlip] = useState(false);

  useKeyboard({
    ' ':           () => setFlip(f => !f),
    'Enter':       () => setFlip(f => !f),
    'ArrowRight':  () => flip && onAnswer(true),
    'ArrowLeft':   () => flip && onAnswer(false),
  });

  return (
    <div>
      <div className="flip" onClick={() => setFlip(f => !f)}>
        <div className={`flipinner box${flip ? ' flipped' : ''}`}>
          <div className="face">
            <span style={{ fontSize: 12, opacity: 0.5, marginBottom: 10 }}>Nederlands · tik of Space ↻</span>
            <div className="disp" style={{ fontSize: 34, fontWeight: 700 }}>{q.front}</div>
          </div>
          <div className="face faceback">
            <span style={{ fontSize: 12, opacity: 0.5, marginBottom: 8 }}>Türkçe</span>
            <div className="disp" style={{ fontSize: 30, fontWeight: 600, color: 'var(--red)' }}>{q.back}</div>
            {q.note && <p style={{ fontSize: 13, opacity: 0.65, marginTop: 12 }}>{q.note}</p>}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <button className="btn" style={{ flex: 1 }} onClick={() => { setFlip(false); onAnswer(false); }}>
          <RotateCcw size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />Tekrar <span style={{ opacity: .5, fontSize: 12 }}>←</span>
        </button>
        <button className="btn" style={{ flex: 1, background: 'var(--green)', color: '#fff' }} onClick={() => { setFlip(false); onAnswer(true); }}>
          <Check size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />Biliyorum <span style={{ opacity: .7, fontSize: 12 }}>→</span>
        </button>
      </div>

      <div className="kbd-hint">
        <span><span className="kbd">Space</span> omdraaien</span>
        <span><span className="kbd">←</span> tekrar</span>
        <span><span className="kbd">→</span> biliyorum</span>
      </div>
    </div>
  );
}
