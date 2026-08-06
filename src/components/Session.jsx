import React, { useState, useMemo } from 'react';
import { Home as HomeIcon, Trophy, RotateCcw, RefreshCw } from 'lucide-react';
import { QUESTIONS } from '../data/questions.js';
import { CHAPTERS, CH_COLOR } from '../data/chapters.js';
import FlashCard from './FlashCard.jsx';
import MCQ from './MCQ.jsx';
import OrderQ from './OrderQ.jsx';
import FillQ from './FillQ.jsx';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildDeck(config, stats) {
  const { mode, chapters } = config;
  let pool = QUESTIONS.filter(q => chapters.includes(q.ch));
  if (mode === 'flash') pool = pool.filter(q => q.type === 'flash');
  else if (mode === 'quiz') pool = pool.filter(q => q.type !== 'flash');
  else if (mode === 'wrong') pool = pool.filter(q => (stats.questions[q.id]?.wrong || 0) > 0);
  return shuffle(pool);
}

export default function Session({ config, stats, updateStats, onHome }) {
  const initial = useMemo(() => buildDeck(config, stats), []);

  const [phase, setPhase] = useState('playing'); // 'playing' | 'between-rounds' | 'complete'
  const [queue, setQueue] = useState(initial);
  const [qIdx, setQIdx] = useState(0);
  const [retryQueue, setRetryQueue] = useState([]);
  const [round, setRound] = useState(1);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalWrong, setTotalWrong] = useState(0);

  if (initial.length === 0) {
    return (
      <div className="box" style={{ padding: 30, textAlign: 'center' }}>
        <p style={{ fontSize: 16, marginBottom: 20 }}>Geen kaarten gevonden voor deze selectie.</p>
        <button className="btn" onClick={onHome}><HomeIcon size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />Terug</button>
      </div>
    );
  }

  function handleAnswer(correct) {
    const currentCard = queue[qIdx];
    updateStats(currentCard.id, correct);

    const newRetry = correct ? retryQueue : [...retryQueue, currentCard];
    const newCorrect = totalCorrect + (correct ? 1 : 0);
    const newWrong = totalWrong + (correct ? 0 : 1);
    setTotalCorrect(newCorrect);
    setTotalWrong(newWrong);

    if (qIdx + 1 < queue.length) {
      setRetryQueue(newRetry);
      setQIdx(i => i + 1);
    } else {
      if (newRetry.length === 0) {
        setPhase('complete');
      } else {
        setRetryQueue(newRetry);
        setPhase('between-rounds');
      }
    }
  }

  function startNextRound() {
    setQueue(shuffle(retryQueue));
    setRetryQueue([]);
    setQIdx(0);
    setRound(r => r + 1);
    setPhase('playing');
  }

  if (phase === 'complete') {
    return <CompleteScreen round={round} totalCorrect={totalCorrect} totalWrong={totalWrong} onHome={onHome} onRetry={() => {
      const newDeck = buildDeck(config, stats);
      setQueue(newDeck); setQIdx(0); setRetryQueue([]); setRound(1);
      setTotalCorrect(0); setTotalWrong(0); setPhase('playing');
    }} />;
  }

  if (phase === 'between-rounds') {
    return <BetweenRounds round={round} wrongCount={retryQueue.length} onContinue={startNextRound} onHome={onHome} />;
  }

  const q = queue[qIdx];
  const cardKey = `${q.id}-${qIdx}-${round}`;

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <button className="btn" style={{ padding: '6px 10px', boxShadow: '2px 2px 0 var(--ink)' }} onClick={onHome}>
            <HomeIcon size={15} />
          </button>
          <div style={{ textAlign: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{qIdx + 1} / {queue.length}</span>
            {round > 1 && <span style={{ fontSize: 11, opacity: 0.6, marginLeft: 8 }}>Ronde {round}</span>}
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, display: 'flex', gap: 10 }}>
            <span style={{ color: 'var(--green)' }}>✓ {totalCorrect}</span>
            {totalWrong > 0 && <span style={{ color: 'var(--red)' }}>✗ {totalWrong}</span>}
          </div>
        </div>
        <div className="bar">
          <div className="barfill" style={{ width: `${(qIdx / queue.length) * 100}%` }} />
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <span className="chip" style={{ background: CH_COLOR[q.ch], color: '#fff', borderColor: 'var(--ink)' }}>{q.ch}</span>
        <span style={{ fontSize: 12, marginLeft: 8, opacity: 0.6 }}>{CHAPTERS[q.ch]}</span>
      </div>

      {q.type === 'flash' && <FlashCard key={cardKey} q={q} onAnswer={handleAnswer} />}
      {q.type === 'mcq'   && <MCQ       key={cardKey} q={q} onAnswer={handleAnswer} />}
      {q.type === 'order' && <OrderQ    key={cardKey} q={q} onAnswer={handleAnswer} />}
      {q.type === 'fill'  && <FillQ     key={cardKey} q={q} onAnswer={handleAnswer} />}
    </div>
  );
}

function BetweenRounds({ round, wrongCount, onContinue, onHome }) {
  return (
    <div className="box" style={{ padding: 32, textAlign: 'center' }}>
      <div style={{ fontSize: 48 }}>🔄</div>
      <h2 className="disp" style={{ fontSize: 26, margin: '14px 0 8px' }}>Ronde {round} klaar</h2>
      <p style={{ fontSize: 15, opacity: 0.75, marginBottom: 24 }}>
        <strong style={{ color: 'var(--red)' }}>{wrongCount}</strong> kaart{wrongCount > 1 ? 'en' : ''} nog eens proberen
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="btn" onClick={onHome}><HomeIcon size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />Stop</button>
        <button className="btn" style={{ background: 'var(--ink)', color: 'var(--cream)' }} onClick={onContinue}>
          Doorgaan →
        </button>
      </div>
    </div>
  );
}

function CompleteScreen({ round, totalCorrect, totalWrong, onHome, onRetry }) {
  const total = totalCorrect + totalWrong;
  const pct = total > 0 ? Math.round((totalCorrect / total) * 100) : 100;
  return (
    <div className="box" style={{ padding: 32, textAlign: 'center' }}>
      <Trophy size={44} style={{ color: 'var(--yellow)' }} />
      <h2 className="disp" style={{ fontSize: 28, margin: '14px 0 6px' }}>Alles correct!</h2>
      <div style={{ fontSize: 44, fontWeight: 900, fontFamily: "'Fraunces',serif", color: pct >= 80 ? 'var(--green)' : 'var(--yellow)' }}>
        %{pct}
      </div>
      <p style={{ fontSize: 14, opacity: 0.65, margin: '10px 0 24px' }}>
        {round} ronde{round > 1 ? 's' : ''} · {totalCorrect} goed · {totalWrong} fout (totaal)
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="btn" onClick={onHome}><HomeIcon size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />Home</button>
        <button className="btn" style={{ background: 'var(--red)', color: '#fff' }} onClick={onRetry}>
          <RotateCcw size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />Nog een keer
        </button>
      </div>
    </div>
  );
}
