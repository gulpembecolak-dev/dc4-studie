import React from 'react';
import { Check, X, ArrowRight } from 'lucide-react';

export default function Feedback({ ok, exp, onNext }) {
  return (
    <div className="box" style={{
      marginTop: 16, padding: 16,
      borderColor: ok ? 'var(--green)' : 'var(--red)',
      boxShadow: `5px 5px 0 ${ok ? 'var(--green)' : 'var(--red)'}`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 6, color: ok ? 'var(--green)' : 'var(--red)' }}>
        {ok ? <Check size={18} /> : <X size={18} />}
        {ok ? 'Correct!' : 'Fout — onthoud dit'}
      </div>
      <p style={{ fontSize: 14, lineHeight: 1.5, margin: 0 }}>{exp}</p>
      <button className="btn" style={{ marginTop: 14, width: '100%', background: 'var(--ink)', color: 'var(--cream)' }} onClick={onNext}>
        Volgende <ArrowRight size={15} style={{ verticalAlign: '-2px', marginLeft: 4 }} />
      </button>
    </div>
  );
}
