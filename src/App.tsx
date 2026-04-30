import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import TeamStation from './components/TeamStation';
import Arena from './components/Arena';

type Operator = '+' | '-' | '×' | '÷';

interface Question {
  n1: number;
  n2: number;
  op: Operator;
  ans: number;
  id: number;
}

const TEAMS_CONFIG: Record<number, any[]> = {
  2: [
    { id: 't1', color: 'cyan', angle: 180, name: 'CYAN SQUAD', icon: '🧑‍🚀', pos: 'left' },
    { id: 't2', color: 'rose', angle: 0, name: 'ROSE SQUAD', icon: '🥷', pos: 'right' }
  ],
  3: [
    { id: 't1', color: 'cyan', angle: 270, name: 'CYAN SQUAD', icon: '🧑‍🚀', pos: 'top' }, 
    { id: 't2', color: 'rose', angle: 30, name: 'ROSE SQUAD', icon: '🥷', pos: 'bottom-right' },
    { id: 't3', color: 'emerald', angle: 150, name: 'EMERALD SQUAD', icon: '🧙‍♂️', pos: 'bottom-left' }
  ],
  4: [
    { id: 't1', color: 'cyan', angle: 135, name: 'CYAN SQUAD', icon: '🧑‍🚀', pos: 'top-left' },
    { id: 't2', color: 'rose', angle: 45, name: 'ROSE SQUAD', icon: '🥷', pos: 'top-right' },
    { id: 't3', color: 'emerald', angle: 225, name: 'EMERALD SQUAD', icon: '🧙‍♂️', pos: 'bottom-left' },
    { id: 't4', color: 'amber', angle: 315, name: 'AMBER SQUAD', icon: '🦁', pos: 'bottom-right' }
  ]
};

export default function App() {
  const [teamCount, setTeamCount] = useState<2 | 3 | 4>(2);
  const [targetPos, setTargetPos] = useState({ x: 0, y: 0 }); // dynamic scale based on WIN_THRESHOLD
  const [scores, setScores] = useState<Record<string, number>>({});
  const [questions, setQuestions] = useState<Record<string, Question>>({});
  const [winner, setWinner] = useState<string | null>(null);
  const [gameMode, setGameMode] = useState<'gift' | 'bomb'>('bomb');
  const [gameState, setGameState] = useState<'setup' | 'playing'>('setup');
  const [targetSteps, setTargetSteps] = useState(10);

  const genQ = (): Question => {
    const ops: Operator[] = ['+', '-', '×', '÷'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let n1, n2, ans;

    if (op === '+') {
      n1 = Math.floor(Math.random() * 20) + 1;
      n2 = Math.floor(Math.random() * 20) + 1;
      ans = n1 + n2;
    } else if (op === '-') {
      n1 = Math.floor(Math.random() * 20) + 1;
      n2 = Math.floor(Math.random() * 20) + 1;
      if (n1 < n2) { let temp = n1; n1 = n2; n2 = temp; }
      ans = n1 - n2;
    } else if (op === '×') {
      n1 = Math.floor(Math.random() * 12) + 1;
      n2 = Math.floor(Math.random() * 12) + 1;
      ans = n1 * n2;
    } else { // '÷'
      n2 = Math.floor(Math.random() * 12) + 1;
      ans = Math.floor(Math.random() * 12) + 1;
      n1 = n2 * ans;
    }

    return { n1, n2, op, ans, id: Math.random() };
  };
  
  const WIN_THRESHOLD = targetSteps * 10;
  const DANGER_THRESHOLD = WIN_THRESHOLD * 0.8;

  const resetGame = (count = teamCount) => {
    setTargetPos({ x: 0, y: 0 });
    setWinner(null);
    const activeTeams = TEAMS_CONFIG[count];
    const newScores: Record<string, number> = {};
    const newQs: Record<string, Question> = {};
    activeTeams.forEach(t => {
      newScores[t.id] = 0;
      newQs[t.id] = genQ();
    });
    setScores(newScores);
    setQuestions(newQs);
  };

  useEffect(() => {
    // Initialize questions if empty
    if (Object.keys(questions).length === 0) {
      resetGame(teamCount);
    }
  }, [teamCount]);

  const handleLogic = (teamId: string, isCorrect: boolean) => {
    const team = TEAMS_CONFIG[teamCount].find(t => t.id === teamId)!;
    const angleRad = (team.angle * Math.PI) / 180;
    
    if (isCorrect) {
      const strength = gameMode === 'gift' ? 10 : -10;
      setTargetPos(prev => ({
        x: prev.x + Math.cos(angleRad) * strength,
        y: prev.y + Math.sin(angleRad) * strength, // Y in standard math coordinates
      }));
      setScores(s => ({ ...s, [teamId]: (s[teamId] || 0) + 1 }));
      setQuestions(prev => ({ ...prev, [teamId]: genQ() }));
    } else {
      const penalty = gameMode === 'gift' ? -5 : 5;
      setTargetPos(prev => ({
        x: prev.x + Math.cos(angleRad) * penalty,
        y: prev.y + Math.sin(angleRad) * penalty,
      }));
      // Wait 1 second before giving a new question on penalty
      setTimeout(() => setQuestions(prev => ({ ...prev, [teamId]: genQ() })), 1000); 
    }
  };

  useEffect(() => {
    const dist = Math.sqrt(targetPos.x * targetPos.x + targetPos.y * targetPos.y);
    if (dist >= WIN_THRESHOLD && !winner) {
      let objAngleRad = Math.atan2(targetPos.y, targetPos.x);
      let objAngleDeg = (objAngleRad * 180) / Math.PI;
      if (objAngleDeg < 0) objAngleDeg += 360;

      const activeTeams = TEAMS_CONFIG[teamCount];
      let closestTeam = activeTeams[0];
      let minDiff = 360;

      activeTeams.forEach(t => {
        let diff = Math.abs(t.angle - objAngleDeg);
        if (diff > 180) diff = 360 - diff;
        if (diff < minDiff) {
          minDiff = diff;
          closestTeam = t;
        }
      });

      const winMessage = gameMode === 'gift' ? `${closestTeam.name} WINS!` : `${closestTeam.name} EXPLODED!`;
      setWinner(winMessage);
      
      const isBlue = closestTeam.color === 'cyan';
      confetti({ 
        particleCount: 300, 
        spread: 100, 
        colors: isBlue ? ['#06b6d4', '#ffffff'] : ['#f43f5e', '#ffffff'],
        origin: { y: 0.4 }
      });
    }
  }, [targetPos, winner, teamCount, gameMode, WIN_THRESHOLD]);

  const getTeamStatus = (teamId: string) => {
    const team = TEAMS_CONFIG[teamCount].find(t => t.id === teamId)!;
    const angleRad = (team.angle * Math.PI) / 180;
    
    // Calculate distance of object along this team's vector
    const dotProduct = targetPos.x * Math.cos(angleRad) + targetPos.y * Math.sin(angleRad);
    
    if (gameMode === 'gift') {
      if (dotProduct >= DANGER_THRESHOLD) return 'winning';
      if (dotProduct <= -DANGER_THRESHOLD) return 'danger';
    } else {
      // Danger Mode
      if (dotProduct >= DANGER_THRESHOLD) return 'danger';
      if (dotProduct <= -DANGER_THRESHOLD) return 'winning';
    }
    return 'normal';
  };

  const renderTeamPositions = () => {
    return TEAMS_CONFIG[teamCount].map(t => {
      let positionClass = '';
      if (t.pos === 'left') positionClass = 'absolute left-2 sm:left-6 top-1/2 -translate-y-1/2';
      if (t.pos === 'right') positionClass = 'absolute right-2 sm:right-6 top-1/2 -translate-y-1/2';
      if (t.pos === 'top') positionClass = 'absolute top-2 sm:top-6 left-1/2 -translate-x-1/2';
      if (t.pos === 'top-left') positionClass = 'absolute top-2 sm:top-6 left-2 sm:left-6';
      if (t.pos === 'top-right') positionClass = 'absolute top-2 sm:top-6 right-2 sm:right-6';
      if (t.pos === 'bottom-left') positionClass = 'absolute bottom-2 sm:bottom-6 left-2 sm:left-6';
      if (t.pos === 'bottom-right') positionClass = 'absolute bottom-2 sm:bottom-6 right-2 sm:right-6';
      
      // If questions are not initialized yet, don't render this station
      if (!questions[t.id]) return null;

      return (
        <div key={t.id} className={`${positionClass} z-20`}>
          <TeamStation 
            colorTheme={t.color}
            pos={t.pos}
            icon={t.icon}
            question={questions[t.id]} 
            score={scores[t.id] || 0} 
            onAnswer={(res) => handleLogic(t.id, res)} 
            status={getTeamStatus(t.id)}
          />
        </div>
      );
    });
  };

  const renderRopes = () => {
    // Map math coordinates (y is UP) to DOM coordinates (y is DOWN). Center is 50%, 50%.
    const objX = 50 + (targetPos.x / WIN_THRESHOLD) * 45; // 45% is max extent to keep it on screen
    const objY = 50 - (targetPos.y / WIN_THRESHOLD) * 45; 
    
    return (
      <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
        {/* Draw lines from each team to the central object */}
        <svg className="absolute inset-0 w-full h-full">
          <defs>
             <linearGradient id="ropeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
               <stop offset="0%" stopColor="#8B5A2B" />
               <stop offset="100%" stopColor="#CD853F" />
             </linearGradient>
          </defs>
          {TEAMS_CONFIG[teamCount].map(t => {
            // Screen position of team's anchor roughly corresponding to corners
            let startX = 50;
            let startY = 50;
            if (t.pos.includes('left')) startX = 5;
            if (t.pos.includes('right')) startX = 95;
            if (t.pos.includes('top')) startY = 5;
            if (t.pos.includes('bottom')) startY = 95;
            if (t.pos === 'left') { startX = 5; startY = 50; }
            if (t.pos === 'right') { startX = 95; startY = 50; }
            if (t.pos === 'top') { startX = 50; startY = 5; }

            return (
              <line 
                key={t.id}
                x1={`${startX}%`} y1={`${startY}%`} 
                x2={`${objX}%`} y2={`${objY}%`} 
                stroke="url(#ropeGrad)" 
                strokeWidth="10" 
                strokeLinecap="round"
                className="drop-shadow-[0_10px_10px_rgba(0,0,0,0.8)]"
              />
            );
          })}
        </svg>

        {/* Moving Center Marker (Bomb/Gift) */}
        <motion.div 
          animate={{ left: `${objX}%`, top: `${objY}%` }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center z-30"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-800 rounded-full border-4 border-slate-600 shadow-[0_10px_30px_rgba(0,0,0,0.8)] flex items-center justify-center relative">
            <div className="absolute inset-0 rounded-full bg-black/50 blur-sm"></div>
            <div className="text-4xl sm:text-5xl drop-shadow-[0_0_20px_rgba(255,255,255,0.8)] hover:scale-110 transition-transform relative z-10">
              {gameMode === 'bomb' ? '💣' : '🏆'}
            </div>
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full overflow-hidden font-sans select-none bg-slate-950 relative flex flex-col">
      
      {/* Background Visuals */}
      <Arena />

      {/* Header */}
      <header className="relative z-20 w-full text-center py-2 sm:py-4 px-4 pointer-events-auto">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 drop-shadow-[0_0_15px_rgba(6,182,212,0.6)] mb-0 sm:mb-1 leading-none">
          MATH ARENA: MULTIVERSE
        </h1>
        <h2 className="text-lg sm:text-xl lg:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-rose-500 drop-shadow-[0_0_15px_rgba(244,63,94,0.6)] tracking-widest uppercase mt-1">
          {teamCount} Teams Battle
        </h2>

        {/* Rules Info & New Game */}
        <div className="flex flex-wrap items-center justify-center mt-3 sm:mt-4 gap-2 sm:gap-4">
          <div className="px-4 py-2 rounded-full text-xs sm:text-sm font-bold border bg-slate-900/50 border-slate-700 text-slate-400 flex items-center gap-3 backdrop-blur-md">
            <span className="flex items-center gap-1 text-slate-300">
              {gameMode === 'bomb' ? '💣 Danger Mode' : '🏆 Reward Mode'}
            </span>
            <span className="w-px h-4 bg-slate-700"></span>
            <span className="flex items-center gap-1 text-slate-300">
              🎯 {targetSteps * 2} Pts
            </span>
          </div>

          <button 
            onClick={() => { setGameState('setup'); resetGame(); }}
            className="px-5 py-2 rounded-full font-bold text-xs sm:text-sm transition-all border bg-cyan-500/20 border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/40 hover:text-white shadow-[0_0_15px_rgba(6,182,212,0.3)] flex items-center gap-2 backdrop-blur-md"
          >
            <span>🔄</span> NEW GAME
          </button>
        </div>
      </header>

      {/* Main Game Stage */}
      <main className="flex-1 w-full relative z-10">
        {renderRopes()}
        {renderTeamPositions()}
      </main>

      {/* Victory Overlay */}
      <AnimatePresence>
        {winner && gameState === 'playing' && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-[60] bg-slate-950/90 backdrop-blur-xl flex flex-col items-center justify-center"
          >
            <motion.h1 
              initial={{ scale: 0.5, y: 50 }} 
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", bounce: 0.5 }}
              className="text-5xl sm:text-[6rem] font-black mb-8 drop-shadow-[0_0_40px_rgba(255,255,255,0.5)] text-center text-white px-4 leading-tight"
            >
              {winner}
            </motion.h1>
            <button 
              onClick={() => resetGame()}
              className="px-10 sm:px-16 py-4 sm:py-6 bg-white/10 text-white border-2 border-white/30 text-2xl sm:text-3xl font-bold rounded-full hover:bg-white hover:text-black transition-all active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
            >
              PLAY NEXT ROUND
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Setup Rules Overlay */}
      <AnimatePresence>
        {gameState === 'setup' && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-slate-900 border border-slate-700 p-6 sm:p-8 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8)] max-w-lg w-full flex flex-col gap-6"
            >
              <h2 className="text-3xl font-black text-center text-white mb-2 tracking-wide drop-shadow-md">GAME SETTINGS</h2>
              
              {/* Teams Selection */}
              <div className="flex flex-col gap-2">
                <label className="text-slate-400 font-bold uppercase tracking-wider text-xs">Number of Teams</label>
                <div className="grid grid-cols-3 gap-3">
                  {[2, 3, 4].map(count => (
                    <button
                      key={count}
                      onClick={() => { setTeamCount(count as 2|3|4); resetGame(count as 2|3|4); }}
                      className={`py-3 rounded-xl font-black text-lg border-2 transition-all shadow-lg flex flex-col items-center ${
                        teamCount === count
                          ? 'bg-purple-500/20 border-purple-500 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                          : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-500'
                      }`}
                    >
                      <span>{count}</span>
                      <span className="text-xs font-bold uppercase tracking-widest opacity-80">Teams</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mode Selection */}
              <div className="flex flex-col gap-2">
                <label className="text-slate-400 font-bold uppercase tracking-wider text-xs">Game Mode</label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => { setGameMode('bomb'); resetGame(); }}
                    className={`py-3 rounded-xl font-bold border-2 transition-all flex flex-col items-center gap-1 shadow-lg ${
                      gameMode === 'bomb' 
                        ? 'bg-red-500/20 border-red-500 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]' 
                        : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-500'
                    }`}
                  >
                    <span className="text-3xl drop-shadow-lg">💣</span>
                    <span className="tracking-wide text-sm">Danger</span>
                  </button>
                  <button 
                    onClick={() => { setGameMode('gift'); resetGame(); }}
                    className={`py-3 rounded-xl font-bold border-2 transition-all flex flex-col items-center gap-1 shadow-lg ${
                      gameMode === 'gift' 
                        ? 'bg-yellow-400/20 border-yellow-400 text-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.3)]' 
                        : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-500'
                    }`}
                  >
                    <span className="text-3xl drop-shadow-lg">🏆</span>
                    <span className="tracking-wide text-sm">Reward</span>
                  </button>
                </div>
              </div>

              {/* Steps Selection */}
              <div className="flex flex-col gap-2">
                <label className="text-slate-400 font-bold uppercase tracking-wider text-xs">Winning Steps (Difficulty)</label>
                <div className="grid grid-cols-3 gap-3">
                  {[5, 10, 15].map(step => (
                    <button
                      key={step}
                      onClick={() => { setTargetSteps(step); resetGame(); }}
                      className={`py-2 rounded-xl font-black text-lg border-2 transition-all shadow-lg ${
                        targetSteps === step
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                          : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-500'
                      }`}
                    >
                      {step*2}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={() => setGameState('playing')}
                className="mt-2 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xl rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.6)] transition-all active:scale-95 tracking-widest"
              >
                START BATTLE
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}