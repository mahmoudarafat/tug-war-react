import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import TeamStation from './components/TeamStation';
import Arena from './components/Arena';

export default function App() {
  const [ropePos, setRopePos] = useState(0); // -100 to 100
  const [scores, setScores] = useState({ left: 0, right: 0 });
  const [winner, setWinner] = useState<string | null>(null);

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

  const WIN_THRESHOLD = 100;

  const handleLogic = (side: 'left' | 'right', isCorrect: boolean) => {
    if (isCorrect) {
      setRopePos(prev => side === 'left' ? prev - 10 : prev + 10);
      setScores(s => ({ ...s, [side]: s[side] + 1 }));
      setQuestions(prev => ({ ...prev, [side]: genQ() }));
    } else {
      setRopePos(prev => side === 'left' ? prev + 5 : prev - 5);
      // Wait 1 second before giving a new question on penalty
      setTimeout(() => setQuestions(prev => ({ ...prev, [side]: genQ() })), 1000); 
    }
  };

  useEffect(() => {
    if (Math.abs(ropePos) >= WIN_THRESHOLD && !winner) {
      const isBlue = ropePos < 0;
      setWinner(isBlue ? 'CYAN SQUAD' : 'ROSE SQUAD');
      confetti({ 
        particleCount: 300, 
        spread: 100, 
        colors: isBlue ? ['#06b6d4', '#ffffff'] : ['#f43f5e', '#ffffff'],
        origin: { y: 0.4 }
      });
    }
  }, [ropePos, winner]);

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
      </header>

      {/* Main Game Stage */}
      <main className="flex-1 w-full flex flex-col sm:flex-row items-center justify-between px-4 sm:px-10 relative z-20 pb-4 sm:pb-6 gap-10 sm:gap-0 mt-4 sm:mt-0">
        
        {/* Left Team */}
        <TeamStation 
          side="left" 
          question={questions.left} 
          score={scores.left} 
          onAnswer={(res) => handleLogic('left', res)} 
          status={ropePos <= -80 ? 'winning' : ropePos >= 80 ? 'danger' : 'normal'}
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
                   ropePos <= -80 ? 'shadow-[0_0_40px_rgba(250,204,21,1)] bg-yellow-400/50 animate-pulse' : 
                   ropePos >= 80 ? 'shadow-[0_0_40px_rgba(239,68,68,1)] bg-red-500/50 animate-pulse' : ''
                 }`}></div>

                 {/* Right Half Glow */}
                 <div className={`absolute right-0 top-0 bottom-0 w-1/2 rounded-r-full transition-colors duration-500 z-0 ${
                   ropePos >= 80 ? 'shadow-[0_0_40px_rgba(250,204,21,1)] bg-yellow-400/50 animate-pulse' : 
                   ropePos <= -80 ? 'shadow-[0_0_40px_rgba(239,68,68,1)] bg-red-500/50 animate-pulse' : ''
                 }`}></div>
                 
                 {/* Moving Center Marker (Bomb) */}
                 <motion.div 
                   animate={{ left: `${50 + ropePos / 2.2}%` }}
                   transition={{ type: "spring", stiffness: 100, damping: 20 }}
                   className="absolute -translate-x-1/2 flex flex-col items-center justify-center z-30"
                 >
                    {/* Bomb emoji */}
                    <div className="text-5xl lg:text-7xl drop-shadow-[0_0_20px_rgba(220,38,38,1)] hover:scale-110 transition-transform">💣</div>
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
          status={ropePos >= 80 ? 'winning' : ropePos <= -80 ? 'danger' : 'normal'}
        />
        
      </main>

      {/* Victory Overlay */}
      <AnimatePresence>
        {winner && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex flex-col items-center justify-center"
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
              onClick={() => window.location.reload()}
              className="px-10 sm:px-16 py-4 sm:py-6 bg-white/10 text-white border-2 border-white/30 text-2xl sm:text-3xl font-bold rounded-full hover:bg-white hover:text-black transition-all active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
            >
              PLAY NEXT ROUND
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}