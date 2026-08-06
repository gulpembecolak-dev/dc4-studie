import React, { useState, useMemo } from 'react';
import { BookOpen, Brain, GraduationCap, Layers, AlertCircle } from 'lucide-react';
import { QUESTIONS } from '../data/questions.js';
import { CHAPTERS, CH_COLOR } from '../data/chapters.js';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Home({ stats, onStart }) {
  const [picked, setPicked] = useState(Object.keys(CHAPTERS));

  const counts = useMemo(() => {
    const pool = QUESTIONS.filter(q => picked.includes(q.ch));
    return {
      flash: pool.filter(q => q.type === 'flash').length,
      quiz: pool.filter(q => q.type !== 'flash').length,
      exam: pool.length,
      wrong: pool.filter(q => (stats.questions[q.id]?.wrong || 0) > 0).length,
    };
  }, [picked, stats]);

  function toggleCh(ch) {
    setPicked(p => p.includes(ch) ? p.filter(c => c !== ch) : [...p, ch]);
  }

  const modes = [
    { id: 'flash', icon: BookOpen, color: 'var(--blue)', title: 'Leren', desc: 'Woordkaarten — draai om, test jezelf', n: counts.flash },
    { id: 'quiz', icon: Brain, color: 'var(--red)', title: 'Oefenen', desc: 'MCQ · volgorde · invullen', n: counts.quiz },
    { id: 'exam', icon: GraduationCap, color: 'var(--yellow)', title: 'Examen', desc: 'Alle types gemengd, willekeurig', n: counts.exam },
    { id: 'wrong', icon: AlertCircle, color: 'var(--green)', title: 'Zayıflarım', desc: 'Alleen eerder fout beantwoord', n: counts.wrong },
  ];

  return (
    <div>
      <p style={{ fontSize: 15, lineHeight: 1.5, marginTop: 0, marginBottom: 22 }}>
        Selecteer hoofdstukken en kies een modus. Foute antwoorden komen automatisch terug tot je ze kent.
      </p>

      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Layers size={16} />
          <span style={{ fontWeight: 700, fontSize: 13, textTransform: 'uppercase', letterSpacing: '.05em' }}>Hoofdstukken</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {Object.keys(CHAPTERS).map(ch => {
            const on = picked.includes(ch);
            return (
              <button key={ch} className="chip" onClick={() => toggleCh(ch)}
                style={{ cursor: 'pointer', background: on ? CH_COLOR[ch] : 'transparent', color: on ? '#fff' : 'var(--ink)', transition: 'background .1s' }}>
                {ch}
              </button>
            );
          })}
          <button className="chip" onClick={() => setPicked(Object.keys(CHAPTERS))} style={{ cursor: 'pointer', borderStyle: 'dashed' }}>Alles</button>
          <button className="chip" onClick={() => setPicked([])} style={{ cursor: 'pointer', borderStyle: 'dashed' }}>Wis</button>
        </div>
        {picked.length > 0 && (
          <p style={{ fontSize: 12, opacity: 0.6, marginTop: 8 }}>
            {picked.length} hoofdstuk{picked.length > 1 ? 'ken' : ''} — {Object.entries(CHAPTERS).filter(([k]) => picked.includes(k)).map(([k, v]) => `${k} ${v}`).slice(0, 2).join(' · ')}{picked.length > 2 ? ' …' : ''}
          </p>
        )}
      </div>

      <div style={{ display: 'grid', gap: 14 }}>
        {modes.map(m => (
          <div key={m.id} className="box modecard"
            onClick={() => m.n > 0 && picked.length > 0 && onStart(m.id, picked)}
            style={{ opacity: m.n > 0 && picked.length > 0 ? 1 : 0.45, cursor: m.n > 0 && picked.length > 0 ? 'pointer' : 'default' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ background: m.color, border: '2.5px solid var(--ink)', borderRadius: 4, padding: 8, display: 'inline-flex', color: '#fff', flexShrink: 0 }}>
                <m.icon size={20} />
              </span>
              <div style={{ flex: 1 }}>
                <div className="disp" style={{ fontSize: 20, fontWeight: 700 }}>{m.title}</div>
                <div style={{ fontSize: 13, opacity: 0.7 }}>{m.desc}</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "'Fraunces',serif" }}>{m.n}</div>
                <div style={{ fontSize: 10, opacity: 0.6, textTransform: 'uppercase' }}>kaarten</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
