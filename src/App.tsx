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

interface Player {
  id: string;
  side: 'left' | 'right';
  color: 'cyan' | 'rose' | 'emerald' | 'amber';
  icon: string;
  name: string;
}

export default function App() {
  const [leftCount, setLeftCount] = useState<1 | 2>(1);
  const [rightCount, setRightCount] = useState<1 | 2>(1);
  const [ropePos, setRopePos] = useState(0); // -100 to 100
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
    if (op === '+') { n1 = Math.floor(Math.random() * 20) + 1; n2 = Math.floor(Math.random() * 20) + 1; ans = n1 + n2; }
    else if (op === '-') { n1 = Math.floor(Math.random() * 20) + 1; n2 = Math.floor(Math.random() * 20) + 1; if (n1 < n2) { let temp = n1; n1 = n2; n2 = temp; } ans = n1 - n2; }
    else if (op === '×') { n1 = Math.floor(Math.random() * 12) + 1; n2 = Math.floor(Math.random() * 12) + 1; ans = n1 * n2; }
    else { n2 = Math.floor(Math.random() * 12) + 1; ans = Math.floor(Math.random() * 12) + 1; n1 = n2 * ans; }
    return { n1, n2, op, ans, id: Math.random() };
  };
  
  const WIN_THRESHOLD = targetSteps * 10;
  const DANGER_THRESHOLD = WIN_THRESHOLD * 0.8;

  const getActivePlayers = (): Player[] => {
    const players: Player[] = [];
    for (let i = 1; i <= leftCount; i++) {
      players.push({ id: `L${i}`, side: 'left', color: i === 1 ? 'cyan' : 'emerald', icon: i === 1 ? '🧑‍🚀' : '🧙‍♂️', name: `LEFT ${i}` });
    }
    for (let i = 1; i <= rightCount; i++) {
      players.push({ id: `R${i}`, side: 'right', color: i === 1 ? 'rose' : 'amber', icon: i === 1 ? '🥷' : '🦁', name: `RIGHT ${i}` });
    }
    return players;
  };

  const resetGame = () => {
    setRopePos(0);
    setWinner(null);
    const players = getActivePlayers();
    const newScores: Record<string, number> = {};
    const newQs: Record<string, Question> = {};
    players.forEach(p => {
      newScores[p.id] = 0;
      newQs[p.id] = genQ();
    });
    setScores(newScores);
    setQuestions(newQs);
  };

  useEffect(() => {
    if (Object.keys(questions).length === 0) resetGame();
  }, [leftCount, rightCount]);

  const handleLogic = (playerId: string, isCorrect: boolean) => {
    const player = getActivePlayers().find(p => p.id === playerId)!;
    const isLeft = player.side === 'left';
    
    if (isCorrect) {
      setRopePos(prev => {
        const move = gameMode === 'gift' ? (isLeft ? -10 : 10) : (isLeft ? 10 : -10);
        return prev + move;
      });
      setScores(s => ({ ...s, [playerId]: (s[playerId] || 0) + 1 }));
      setQuestions(prev => ({ ...prev, [playerId]: genQ() }));
    } else {
      setRopePos(prev => {
        const move = gameMode === 'gift' ? (isLeft ? 5 : -5) : (isLeft ? -5 : 5);
        return prev + move;
      });
      setTimeout(() => setQuestions(prev => ({ ...prev, [playerId]: genQ() })), 1000); 
    }
  };

  useEffect(() => {
    if (Math.abs(ropePos) >= WIN_THRESHOLD && !winner) {
      const leftWins = gameMode === 'gift' ? ropePos <= -WIN_THRESHOLD : ropePos >= WIN_THRESHOLD;
      setWinner(leftWins ? 'LEFT TEAM' : 'RIGHT TEAM');
      confetti({ 
        particleCount: 300, 
        spread: 100, 
        colors: leftWins ? ['#06b6d4', '#10b981'] : ['#f43f5e', '#f59e0b'],
        origin: { y: 0.4 }
      });
    }
  }, [ropePos, winner, gameMode, WIN_THRESHOLD]);

  return (
    <div className="min-h-screen w-full overflow-hidden font-sans select-none bg-slate-950 relative flex flex-col">
      <Arena />

      {/* Header */}
      <header className="relative z-20 w-full text-center py-2 sm:py-4 px-4">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-rose-500 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] leading-none uppercase">
          Math Arena: Team Tug
        </h1>
        <div className="flex items-center justify-center mt-3 gap-4">
           <div className="px-4 py-1.5 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300 font-bold text-sm backdrop-blur-md">
             {leftCount} VS {rightCount}
           </div>
           <button onClick={() => setGameState('setup')} className="text-cyan-400 font-bold text-sm hover:underline">⚙️ SETTINGS</button>
        </div>
      </header>

      {/* Game Stage */}
      <main className="flex-1 w-full relative z-10 flex flex-col justify-between py-6 overflow-hidden">
        
        {/* Top Row (Second Players if any) */}
        <div className="flex justify-between px-6 sm:px-12 items-start h-1/4">
           <div className="w-[320px]">
             {leftCount === 2 && questions['L2'] && (
               <TeamStation 
                 colorTheme="emerald" 
                 pos="top-left" 
                 icon="🧙‍♂️" 
                 question={questions['L2']} 
                 score={scores['L2']||0} 
                 onAnswer={(res)=>handleLogic('L2', res)} 
                 status={ropePos <= -DANGER_THRESHOLD ? (gameMode==='gift'?'winning':'danger') : (ropePos >= DANGER_THRESHOLD ? (gameMode==='gift'?'danger':'winning') : 'normal')} 
               />
             )}
           </div>
           <div className="w-[320px] flex justify-end">
             {rightCount === 2 && questions['R2'] && (
               <TeamStation 
                 colorTheme="amber" 
                 pos="top-right" 
                 icon="🦁" 
                 question={questions['R2']} 
                 score={scores['R2']||0} 
                 onAnswer={(res)=>handleLogic('R2', res)} 
                 status={ropePos >= DANGER_THRESHOLD ? (gameMode==='gift'?'winning':'danger') : (ropePos <= -DANGER_THRESHOLD ? (gameMode==='gift'?'danger':'winning') : 'normal')} 
               />
             )}
           </div>
        </div>

        {/* Middle Row (The Rope) */}
        <div className="flex-1 flex flex-col items-center justify-center relative">
          {/* Track/Background for rope */}
          <div className="w-[80%] h-4 bg-black/40 rounded-full border border-white/5 relative shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
             {/* Center marker */}
             <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-8 bg-white/20"></div>
             
             {/* The Rope/Cord */}
             <motion.div 
               animate={{ x: `${(ropePos / WIN_THRESHOLD) * 45}%` }}
               transition={{ type: "spring", stiffness: 120, damping: 25 }}
               className="absolute inset-y-0 left-0 right-0 m-auto w-full h-full pointer-events-none"
             >
                {/* Classic Twisted Rope Visual */}
                <div className="absolute top-1/2 left-[-200%] right-[-200%] h-3 bg-[#8B5A2B] shadow-2xl flex items-center" style={{ backgroundImage: 'repeating-linear-gradient(45deg, rgba(0,0,0,0.1) 0, rgba(0,0,0,0.1) 10px, transparent 10px, transparent 20px)' }}>
                   <div className="w-full h-1 bg-white/10 mt-[-1px]"></div>
                </div>
                
                {/* The Central Object (Bomb/Gift) */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                  {/* Decorative Knot */}
                  <div className="w-4 h-12 bg-amber-900/80 rounded-full blur-[2px] absolute -z-10"></div>
                  
                  <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-900 rounded-full border-4 border-slate-700 shadow-[0_0_40px_rgba(0,0,0,0.9)] flex items-center justify-center relative group">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-black/40 to-white/10"></div>
                    <span className="text-5xl drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]">
                      {gameMode === 'bomb' ? '💣' : '🏆'}
                    </span>
                  </div>
                </div>
             </motion.div>
          </div>

          {/* Winning Indicator Markers */}
          <div className="w-[80%] flex justify-between mt-4 px-2">
             <div className={`text-xs font-black tracking-widest ${ropePos <= -DANGER_THRESHOLD ? 'text-cyan-400 animate-pulse' : 'text-slate-600'}`}>WIN ZONE</div>
             <div className={`text-xs font-black tracking-widest ${ropePos >= DANGER_THRESHOLD ? 'text-rose-400 animate-pulse' : 'text-slate-600'}`}>WIN ZONE</div>
          </div>
        </div>

        {/* Bottom Row (First Players) */}
        <div className="flex justify-between px-6 sm:px-12 items-end h-1/4">
           <div className="w-[320px]">
             {questions['L1'] && (
               <TeamStation 
                 colorTheme="cyan" 
                 pos="bottom-left" 
                 icon="🧑‍🚀" 
                 question={questions['L1']} 
                 score={scores['L1']||0} 
                 onAnswer={(res)=>handleLogic('L1', res)} 
                 status={ropePos <= -DANGER_THRESHOLD ? (gameMode==='gift'?'winning':'danger') : (ropePos >= DANGER_THRESHOLD ? (gameMode==='gift'?'danger':'winning') : 'normal')} 
               />
             )}
           </div>
           <div className="w-[320px] flex justify-end">
             {questions['R1'] && (
               <TeamStation 
                 colorTheme="rose" 
                 pos="bottom-right" 
                 icon="🥷" 
                 question={questions['R1']} 
                 score={scores['R1']||0} 
                 onAnswer={(res)=>handleLogic('R1', res)} 
                 status={ropePos >= DANGER_THRESHOLD ? (gameMode==='gift'?'winning':'danger') : (ropePos <= -DANGER_THRESHOLD ? (gameMode==='gift'?'danger':'winning') : 'normal')} 
               />
             )}
           </div>
        </div>

      </main>

      {/* Victory Overlay */}
      <AnimatePresence>
        {winner && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex flex-col items-center justify-center p-4">
             <h2 className="text-6xl sm:text-8xl font-black text-white mb-8 text-center drop-shadow-2xl">{winner} WINS!</h2>
             <button onClick={() => { setGameState('setup'); resetGame(); }} className="px-12 py-4 bg-cyan-500 text-white rounded-full font-bold text-2xl shadow-xl hover:bg-cyan-400">PLAY AGAIN</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Setup Overlay */}
      <AnimatePresence>
        {gameState === 'setup' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[100] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
             <div className="bg-slate-900 border border-slate-700 p-8 rounded-3xl w-full max-w-xl flex flex-col gap-6">
                <h2 className="text-3xl font-black text-white text-center">BATTLE CONFIG</h2>
                
                <div className="grid grid-cols-2 gap-8">
                  <div className="flex flex-col gap-3">
                    <label className="text-cyan-400 font-bold text-xs uppercase">Left Team</label>
                    <div className="flex gap-2">
                       {[1, 2].map(n => (
                         <button key={n} onClick={() => setLeftCount(n as 1|2)} className={`flex-1 py-3 rounded-xl border-2 font-bold ${leftCount === n ? 'border-cyan-500 bg-cyan-500/20 text-white' : 'border-slate-700 text-slate-500'}`}>{n} Player</button>
                       ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-3">
                    <label className="text-rose-400 font-bold text-xs uppercase">Right Team</label>
                    <div className="flex gap-2">
                       {[1, 2].map(n => (
                         <button key={n} onClick={() => setRightCount(n as 1|2)} className={`flex-1 py-3 rounded-xl border-2 font-bold ${rightCount === n ? 'border-rose-500 bg-rose-500/20 text-white' : 'border-slate-700 text-slate-500'}`}>{n} Player</button>
                       ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <label className="text-slate-400 font-bold text-xs uppercase">Game Mode</label>
                  <div className="flex gap-3">
                    <button onClick={() => setGameMode('bomb')} className={`flex-1 py-3 rounded-xl border-2 font-bold ${gameMode === 'bomb' ? 'border-red-500 bg-red-500/20 text-white' : 'border-slate-700 text-slate-500'}`}>💣 Danger</button>
                    <button onClick={() => setGameMode('gift')} className={`flex-1 py-3 rounded-xl border-2 font-bold ${gameMode === 'gift' ? 'border-yellow-500 bg-yellow-500/20 text-white' : 'border-slate-700 text-slate-500'}`}>🏆 Reward</button>
                  </div>
                </div>

                <button onClick={() => { setGameState('playing'); resetGame(); }} className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-xl rounded-xl shadow-lg mt-4">START BATTLE</button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}