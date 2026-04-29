import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import TeamStation from './components/TeamStation';
import Arena from './components/Arena';

export default function App() {
  const [ropePos, setRopePos] = useState(0); // dynamic scale based on WIN_THRESHOLD
  const [scores, setScores] = useState({ left: 0, right: 0 });
  const [winner, setWinner] = useState<string | null>(null);
  const [gameMode, setGameMode] = useState<'gift' | 'bomb'>('bomb'); // default to bomb but logic will vary
  const [gameState, setGameState] = useState<'setup' | 'playing'>('setup');
  const [targetSteps, setTargetSteps] = useState(10);

  const genQ = () => {
    const ops: ('+' | '-' | '×' | '÷')[] = ['+', '-', '×', '÷'];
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
  
  const [questions, setQuestions] = useState({ left: genQ(), right: genQ() });

  const WIN_THRESHOLD = targetSteps * 10;
  const DANGER_THRESHOLD = WIN_THRESHOLD * 0.8;

  const handleLogic = (side: 'left' | 'right', isCorrect: boolean) => {
    if (isCorrect) {
      setRopePos(prev => {
        if (gameMode === 'gift') return side === 'left' ? prev - 10 : prev + 10;
        else return side === 'left' ? prev + 10 : prev - 10;
      });
      setScores(s => ({ ...s, [side]: s[side] + 1 }));
      setQuestions(prev => ({ ...prev, [side]: genQ() }));
    } else {
      setRopePos(prev => {
        if (gameMode === 'gift') return side === 'left' ? prev + 5 : prev - 5;
        else return side === 'left' ? prev - 5 : prev + 5;
      });
      // Wait 1 second before giving a new question on penalty
      setTimeout(() => setQuestions(prev => ({ ...prev, [side]: genQ() })), 1000); 
    }
  };

  const resetGame = () => {
    setRopePos(0);
    setScores({ left: 0, right: 0 });
    setWinner(null);
    setQuestions({ left: genQ(), right: genQ() });
  };

  useEffect(() => {
    if (Math.abs(ropePos) >= WIN_THRESHOLD && !winner) {
      const isBlue = gameMode === 'gift' ? ropePos < 0 : ropePos > 0;
      setWinner(isBlue ? 'CYAN SQUAD' : 'ROSE SQUAD');
      confetti({ 
        particleCount: 300, 
        spread: 100, 
        colors: isBlue ? ['#06b6d4', '#ffffff'] : ['#f43f5e', '#ffffff'],
        origin: { y: 0.4 }
      });
    }
  }, [ropePos, winner, gameMode]);

  const isLeftWinning = gameMode === 'gift' ? ropePos <= -DANGER_THRESHOLD : ropePos >= DANGER_THRESHOLD;
  const isLeftDanger = gameMode === 'gift' ? ropePos >= DANGER_THRESHOLD : ropePos <= -DANGER_THRESHOLD;
  const isRightWinning = gameMode === 'gift' ? ropePos >= DANGER_THRESHOLD : ropePos <= -DANGER_THRESHOLD;
  const isRightDanger = gameMode === 'gift' ? ropePos <= -DANGER_THRESHOLD : ropePos >= DANGER_THRESHOLD;

  return (
    <div className="min-h-screen w-full flex flex-col overflow-hidden font-sans select-none bg-slate-950 relative">
      
      {/* Background Visuals */}
      <Arena />

      {/* Header */}
      <header className="relative z-20 w-full text-center py-1 pt-2 sm:py-2 sm:pt-4 px-4">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 drop-shadow-[0_0_15px_rgba(6,182,212,0.6)] mb-0 sm:mb-1 leading-none">
          MATH ARENA: TUG-OF-WAR
        </h1>
        <h2 className="text-lg sm:text-xl lg:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-rose-500 drop-shadow-[0_0_15px_rgba(244,63,94,0.6)] tracking-widest uppercase mt-1">
          Mixed Math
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
      <main className="flex-1 w-full flex flex-col sm:flex-row items-center justify-between px-4 sm:px-10 relative z-20 pb-4 sm:pb-6 gap-10 sm:gap-0 mt-4 sm:mt-0">
        
        {/* Left Team */}
        <TeamStation 
          side="left" 
          question={questions.left} 
          score={scores.left} 
          onAnswer={(res) => handleLogic('left', res)} 
          status={isLeftWinning ? 'winning' : isLeftDanger ? 'danger' : 'normal'}
        />

        {/* The Rope Area */}
        <div className="flex-1 w-full h-16 sm:h-20 relative flex items-center justify-center mx-2 sm:mx-8 mt-4 sm:mt-0">
           
           <div className="relative flex items-center justify-center w-full drop-shadow-2xl z-10">
              {/* Left Character */}
              <div className="text-5xl lg:text-6xl absolute right-[100%] translate-x-[10px] drop-shadow-[0_5px_10px_rgba(6,182,212,0.8)] z-20">🧑‍🚀</div>

              {/* The Static Rope */}
              <div className="w-full h-4 sm:h-6 bg-[#d4a373] shadow-[0_10px_20px_rgba(0,0,0,0.8)] flex items-center rounded-full bg-[repeating-linear-gradient(45deg,transparent,transparent_8px,rgba(0,0,0,0.15)_8px,rgba(0,0,0,0.15)_16px)] relative border-y border-[#b08960] z-10">
                 
                 {/* Rope End Caps (Vertical Borders) */}
                 <div className="absolute left-0 w-3 h-10 sm:h-12 bg-slate-800 border-2 border-slate-600 rounded-full z-20 shadow-lg"></div>
                 <div className="absolute right-0 w-3 h-10 sm:h-12 bg-slate-800 border-2 border-slate-600 rounded-full z-20 shadow-lg"></div>

                 {/* Left Half Glow */}
                 <div className={`absolute left-0 top-0 bottom-0 w-1/2 rounded-l-full transition-colors duration-500 z-0 ${
                   isLeftWinning ? 'shadow-[0_0_40px_rgba(250,204,21,1)] bg-yellow-400/50 animate-pulse' : 
                   isLeftDanger ? 'shadow-[0_0_40px_rgba(239,68,68,1)] bg-red-500/50 animate-pulse' : ''
                 }`}></div>

                 {/* Right Half Glow */}
                 <div className={`absolute right-0 top-0 bottom-0 w-1/2 rounded-r-full transition-colors duration-500 z-0 ${
                   isRightWinning ? 'shadow-[0_0_40px_rgba(250,204,21,1)] bg-yellow-400/50 animate-pulse' : 
                   isRightDanger ? 'shadow-[0_0_40px_rgba(239,68,68,1)] bg-red-500/50 animate-pulse' : ''
                 }`}></div>
                 
                 {/* Moving Center Marker (Bomb/Gift) */}
                 <motion.div 
                   animate={{ left: `${50 + (ropePos / WIN_THRESHOLD) * 45}%` }}
                   transition={{ type: "spring", stiffness: 100, damping: 20 }}
                   className="absolute -translate-x-1/2 flex flex-col items-center justify-center z-30"
                 >
                    <div className="text-5xl lg:text-7xl drop-shadow-[0_0_20px_rgba(255,255,255,0.5)] hover:scale-110 transition-transform">
                      {gameMode === 'bomb' ? '💣' : '🏆'}
                    </div>
                 </motion.div>

              </div>

              {/* Right Character */}
              <div className="text-5xl lg:text-6xl absolute left-[100%] translate-x-[-10px] scale-x-[-1] drop-shadow-[0_5px_10px_rgba(244,63,94,0.8)] z-20">🥷</div>
           </div>

        </div>

        {/* Right Team */}
        <TeamStation 
          side="right" 
          question={questions.right} 
          score={scores.right} 
          onAnswer={(res) => handleLogic('right', res)} 
          status={isRightWinning ? 'winning' : isRightDanger ? 'danger' : 'normal'}
        />
        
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
              className={`text-6xl sm:text-[8rem] font-black mb-8 drop-shadow-[0_0_40px_currentColor] text-center ${
                winner.includes('CYAN') ? 'text-cyan-400' : 'text-rose-400'
              }`}
            >
              {winner} WINS!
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
              className="bg-slate-900 border border-slate-700 p-6 sm:p-8 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8)] max-w-md w-full flex flex-col gap-8"
            >
              <h2 className="text-3xl font-black text-center text-white mb-2 tracking-wide drop-shadow-md">GAME SETTINGS</h2>
              
              {/* Mode Selection */}
              <div className="flex flex-col gap-3">
                <label className="text-slate-400 font-bold uppercase tracking-wider text-xs">Game Mode</label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => { setGameMode('bomb'); resetGame(); }}
                    className={`py-4 rounded-xl font-bold border-2 transition-all flex flex-col items-center gap-2 shadow-lg ${
                      gameMode === 'bomb' 
                        ? 'bg-red-500/20 border-red-500 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]' 
                        : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-500'
                    }`}
                  >
                    <span className="text-4xl drop-shadow-lg">💣</span>
                    <span className="tracking-wide">Danger</span>
                  </button>
                  <button 
                    onClick={() => { setGameMode('gift'); resetGame(); }}
                    className={`py-4 rounded-xl font-bold border-2 transition-all flex flex-col items-center gap-2 shadow-lg ${
                      gameMode === 'gift' 
                        ? 'bg-yellow-400/20 border-yellow-400 text-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.3)]' 
                        : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-500'
                    }`}
                  >
                    <span className="text-4xl drop-shadow-lg">🏆</span>
                    <span className="tracking-wide">Reward</span>
                  </button>
                </div>
              </div>

              {/* Steps Selection */}
              <div className="flex flex-col gap-3">
                <label className="text-slate-400 font-bold uppercase tracking-wider text-xs">Winning Steps (Difficulty)</label>
                <div className="grid grid-cols-3 gap-3">
                  {[5, 10, 15].map(step => (
                    <button
                      key={step}
                      onClick={() => { setTargetSteps(step); resetGame(); }}
                      className={`py-3 rounded-xl font-black text-lg border-2 transition-all shadow-lg ${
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