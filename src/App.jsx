import React, { useState } from 'react';
import { Sun, Moon, BarChart2, Home as HomeIcon } from 'lucide-react';
import useLocalStorage from './hooks/useLocalStorage.js';
import { CHAPTERS } from './data/chapters.js';
import Home from './components/Home.jsx';
import Session from './components/Session.jsx';
import Stats from './components/Stats.jsx';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [sessionConfig, setSessionConfig] = useState(null);
  const [dark, setDark] = useLocalStorage('dc4_dark', false);
  const [stats, setStats] = useLocalStorage('dc4_stats_v1', { questions: {} });

  function updateStats(id, correct) {
    setStats(prev => {
      const q = prev.questions[id] || { correct: 0, wrong: 0 };
      return {
        ...prev,
        questions: {
          ...prev.questions,
          [id]: {
            correct: q.correct + (correct ? 1 : 0),
            wrong: q.wrong + (correct ? 0 : 1),
          },
        },
      };
    });
  }

  function startSession(mode, chapters) {
    setSessionConfig({ mode, chapters });
    setScreen('session');
  }

  return (
    <div className={`dc4${dark ? ' dark' : ''}`}>
      <div className="wrap">
        <header style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 20, borderBottom: '2.5px solid var(--ink)', paddingBottom: 12 }}>
          <h1
            style={{ fontSize: 26, margin: 0, fontWeight: 900, letterSpacing: '-0.01em', cursor: 'pointer' }}
            onClick={() => setScreen('home')}
          >
            DC4 <span style={{ color: 'var(--red)' }}>·</span> Studie
          </h1>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              className="btn"
              style={{ padding: '7px 10px', boxShadow: '2px 2px 0 var(--ink)', opacity: screen === 'stats' ? 1 : 0.7 }}
              onClick={() => setScreen(screen === 'stats' ? 'home' : 'stats')}
              title="Statistieken"
            >
              <BarChart2 size={16} />
            </button>
            <button
              className="btn"
              style={{ padding: '7px 10px', boxShadow: '2px 2px 0 var(--ink)' }}
              onClick={() => setDark(d => !d)}
              title={dark ? 'Licht thema' : 'Donker thema'}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        {screen === 'home' && (
          <Home stats={stats} onStart={startSession} />
        )}
        {screen === 'session' && (
          <Session
            key={JSON.stringify(sessionConfig)}
            config={sessionConfig}
            stats={stats}
            updateStats={updateStats}
            onHome={() => setScreen('home')}
          />
        )}
        {screen === 'stats' && (
          <Stats
            stats={stats}
            onHome={() => setScreen('home')}
            onClear={() => {
              if (confirm('Alle statistieken wissen?')) setStats({ questions: {} });
            }}
          />
        )}
      </div>
    </div>
  );
}
