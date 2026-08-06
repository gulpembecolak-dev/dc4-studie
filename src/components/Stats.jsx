import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Home as HomeIcon, Trash2 } from 'lucide-react';
import { QUESTIONS } from '../data/questions.js';
import { CHAPTERS, CH_HEX } from '../data/chapters.js';

const TYPE_LABEL = { flash: 'Woordkaarten', mcq: 'Meerkeuze', order: 'Volgorde', fill: 'Invullen' };

export default function Stats({ stats, onHome, onClear }) {
  const qs = stats.questions;
  const hasData = Object.keys(qs).length > 0;

  const totalCorrect = Object.values(qs).reduce((s, v) => s + v.correct, 0);
  const totalWrong   = Object.values(qs).reduce((s, v) => s + v.wrong, 0);
  const totalAnswered = totalCorrect + totalWrong;

  const chapterData = Object.keys(CHAPTERS).map(ch => {
    const pool = QUESTIONS.filter(q => q.ch === ch);
    const correct = pool.reduce((s, q) => s + (qs[q.id]?.correct || 0), 0);
    const wrong   = pool.reduce((s, q) => s + (qs[q.id]?.wrong || 0), 0);
    const total   = correct + wrong;
    return { ch, correct, wrong, total, pct: total > 0 ? Math.round(correct / total * 100) : 0 };
  });

  const typeData = ['flash', 'mcq', 'order', 'fill'].map(type => {
    const pool = QUESTIONS.filter(q => q.type === type);
    const correct = pool.reduce((s, q) => s + (qs[q.id]?.correct || 0), 0);
    const wrong   = pool.reduce((s, q) => s + (qs[q.id]?.wrong || 0), 0);
    const total   = correct + wrong;
    return { type, correct, wrong, total, pct: total > 0 ? Math.round(correct / total * 100) : 0 };
  });

  const top10 = QUESTIONS
    .map(q => ({ ...q, wrong: qs[q.id]?.wrong || 0, correct: qs[q.id]?.correct || 0 }))
    .filter(q => q.wrong > 0)
    .sort((a, b) => b.wrong - a.wrong)
    .slice(0, 10);

  function questionText(q) {
    return q.type === 'flash' ? q.front : q.q;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 className="disp" style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>Statistieken</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          {hasData && (
            <button className="btn" style={{ padding: '7px 10px', boxShadow: '2px 2px 0 var(--ink)' }} onClick={onClear} title="Wis statistieken">
              <Trash2 size={15} />
            </button>
          )}
          <button className="btn" style={{ padding: '7px 10px', boxShadow: '2px 2px 0 var(--ink)' }} onClick={onHome}>
            <HomeIcon size={15} />
          </button>
        </div>
      </div>

      {!hasData ? (
        <div className="box" style={{ padding: 32, textAlign: 'center', opacity: 0.7 }}>
          <p style={{ fontSize: 16 }}>Nog geen statistieken — begin met leren!</p>
        </div>
      ) : (
        <>
          {/* Totaal */}
          <div className="box" style={{ padding: 20, marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 12 }}>Totaal overzicht</div>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              <Stat label="Beantwoord" value={totalAnswered} color="var(--ink)" />
              <Stat label="Correct" value={totalCorrect} color="var(--green)" />
              <Stat label="Fout" value={totalWrong} color="var(--red)" />
              <Stat label="Score" value={`${totalAnswered > 0 ? Math.round(totalCorrect / totalAnswered * 100) : 0}%`} color="var(--blue)" />
            </div>
          </div>

          {/* Per hoofdstuk */}
          <div className="box" style={{ padding: 20, marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 16 }}>Per hoofdstuk (%correct)</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chapterData} margin={{ top: 0, right: 0, left: -28, bottom: 0 }}>
                <XAxis dataKey="ch" tick={{ fontFamily: 'Spline Sans, sans-serif', fontSize: 12, fill: 'var(--ink)' }} />
                <YAxis domain={[0, 100]} tick={{ fontFamily: 'Spline Sans, sans-serif', fontSize: 11, fill: 'var(--ink)' }} unit="%" />
                <Tooltip
                  formatter={(v, _, props) => [`${v}% (${props.payload.correct}/${props.payload.total})`, 'Correct']}
                  contentStyle={{ fontFamily: 'Spline Sans, sans-serif', fontSize: 12, border: '2px solid currentColor', borderRadius: 4 }}
                  cursor={{ fill: 'rgba(0,0,0,.06)' }}
                />
                <Bar dataKey="pct" radius={[3, 3, 0, 0]} maxBarSize={40}>
                  {chapterData.map(entry => (
                    <Cell key={entry.ch} fill={CH_HEX[entry.ch]} opacity={entry.total > 0 ? 1 : 0.2} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Per type */}
          <div className="box" style={{ padding: 20, marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 14 }}>Per vraagtype</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {typeData.map(t => (
                <div key={t.type} style={{ padding: '12px 14px', border: '2px solid var(--ink)', borderRadius: 4, background: 'var(--paper)' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 6, opacity: 0.65 }}>{TYPE_LABEL[t.type]}</div>
                  {t.total > 0 ? (
                    <>
                      <div style={{ fontSize: 26, fontWeight: 900, fontFamily: "'Fraunces', serif", color: t.pct >= 70 ? 'var(--green)' : t.pct >= 50 ? 'var(--yellow)' : 'var(--red)' }}>
                        {t.pct}%
                      </div>
                      <div style={{ fontSize: 12, opacity: 0.6 }}>{t.correct}/{t.total}</div>
                    </>
                  ) : (
                    <div style={{ fontSize: 13, opacity: 0.4 }}>—</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Top 10 fout */}
          {top10.length > 0 && (
            <div className="box" style={{ padding: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 14 }}>
                Top {top10.length} moeilijkste vragen
              </div>
              {top10.map((q, i) => (
                <div key={q.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', paddingBottom: 12, marginBottom: 12, borderBottom: i < top10.length - 1 ? '1.5px solid color-mix(in srgb, var(--ink) 12%, transparent)' : 'none' }}>
                  <span style={{ fontSize: 18, fontWeight: 900, fontFamily: "'Fraunces', serif", color: 'var(--red)', minWidth: 28, lineHeight: 1.2 }}>{i + 1}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span className="chip" style={{ marginBottom: 5, fontSize: 10 }}>{q.ch}</span>
                    <div style={{ fontSize: 14, lineHeight: 1.4, wordBreak: 'break-word' }}>{questionText(q)}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ color: 'var(--red)', fontWeight: 700, fontSize: 15 }}>×{q.wrong}</div>
                    <div style={{ fontSize: 11, opacity: 0.5 }}>fout</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Stat({ label, value, color }) {
  return (
    <div>
      <div style={{ fontSize: 28, fontWeight: 900, fontFamily: "'Fraunces', serif", color }}>{value}</div>
      <div style={{ fontSize: 12, opacity: 0.6, textTransform: 'uppercase', letterSpacing: '.04em' }}>{label}</div>
    </div>
  );
}
