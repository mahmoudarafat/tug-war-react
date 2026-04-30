import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Numpad from './Numpad';

type Operator = '+' | '-' | '×' | '÷';

interface Question {
  n1: number;
  n2: number;
  op: Operator;
  ans: number;
  id: number;
}

interface TeamStationProps {
  colorTheme: 'cyan' | 'rose' | 'emerald' | 'amber';
  pos: string;
  icon: string;
  question: Question;
  score: number;
  onAnswer: (isCorrect: boolean) => void;
  status?: 'danger' | 'winning' | 'normal';
}

const TeamStation: React.FC<TeamStationProps> = ({ colorTheme, pos, icon, question, score, onAnswer, status = 'normal' }) => {
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const handleSubmit = () => {
    if (!input) return;
    const isCorrect = parseInt(input) === question.ans;
    
    setFeedback(isCorrect ? 'correct' : 'wrong');
    setTimeout(() => setFeedback(null), 1000);
    
    onAnswer(isCorrect);
    setInput('');
  };

  const handleInput = (val: string) => {
    if (input.length < 4) setInput(prev => prev + val);
  };

  // Define color maps
  const colorMap = {
    cyan: {
      bg: 'bg-cyan-950/40', border: 'border-cyan-400/40', shadow: 'shadow-[0_0_50px_rgba(34,211,246,0.2)]',
      scoreBg: 'bg-cyan-900/60', text: 'text-cyan-400', iconBg: 'bg-cyan-950', iconBorder: 'border-cyan-300',
      screenBg: 'from-cyan-900/60 to-cyan-950/80', screenBorder: 'border-cyan-500/40',
      feedbackCorrect: 'bg-cyan-500/30 border-cyan-400', numpadColor: 'blue'
    },
    rose: {
      bg: 'bg-rose-950/40', border: 'border-rose-400/40', shadow: 'shadow-[0_0_50px_rgba(244,63,94,0.2)]',
      scoreBg: 'bg-rose-900/60', text: 'text-rose-400', iconBg: 'bg-rose-950', iconBorder: 'border-rose-300',
      screenBg: 'from-rose-900/60 to-rose-950/80', screenBorder: 'border-rose-500/40',
      feedbackCorrect: 'bg-rose-500/30 border-rose-400', numpadColor: 'red'
    },
    emerald: {
      bg: 'bg-emerald-950/40', border: 'border-emerald-400/40', shadow: 'shadow-[0_0_50px_rgba(16,185,129,0.2)]',
      scoreBg: 'bg-emerald-900/60', text: 'text-emerald-400', iconBg: 'bg-emerald-950', iconBorder: 'border-emerald-300',
      screenBg: 'from-emerald-900/60 to-emerald-950/80', screenBorder: 'border-emerald-500/40',
      feedbackCorrect: 'bg-emerald-500/30 border-emerald-400', numpadColor: 'green'
    },
    amber: {
      bg: 'bg-amber-950/40', border: 'border-amber-400/40', shadow: 'shadow-[0_0_50px_rgba(245,158,11,0.2)]',
      scoreBg: 'bg-amber-900/60', text: 'text-amber-400', iconBg: 'bg-amber-950', iconBorder: 'border-amber-300',
      screenBg: 'from-amber-900/60 to-amber-950/80', screenBorder: 'border-amber-500/40',
      feedbackCorrect: 'bg-amber-500/30 border-amber-400', numpadColor: 'yellow'
    }
  };

  const theme = colorMap[colorTheme] || colorMap.cyan;
  
  // Determine if it should be flipped (top positions)
  const isTop = pos.includes('top');
  const isRightLayout = pos.includes('right') || pos === 'right'; // For the score header layout

  return (
    <div className={`w-[260px] sm:w-[280px] lg:w-[320px] flex flex-col items-center p-3 lg:p-4 rounded-[2rem] border-2 backdrop-blur-md relative overflow-hidden transition-shadow duration-500 shadow-2xl ${theme.bg} ${theme.border} ${theme.shadow} ${isTop ? 'rotate-180' : ''}`}>
      
      {/* Status Indicators */}
      {status !== 'normal' && (
        <div className={`absolute inset-0 z-0 pointer-events-none rounded-[2rem] border-4 animate-pulse ${
          status === 'danger' ? 'border-red-500 shadow-[inset_0_0_50px_rgba(239,68,68,0.3)]' : 'border-yellow-400 shadow-[inset_0_0_50px_rgba(250,204,21,0.3)]'
        }`}></div>
      )}
      {status !== 'normal' && (
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 rounded-b-xl px-6 py-1 font-black text-xs sm:text-sm tracking-widest z-20 shadow-lg animate-bounce ${
          status === 'danger' ? 'bg-red-600 text-white' : 'bg-yellow-400 text-yellow-950'
        }`}>
          {status === 'danger' ? '⚠️ DANGER!' : '🏆 MATCH POINT!'}
        </div>
      )}

      {/* Header */}
      <div className={`flex w-full items-center mb-3 lg:mb-4 ${!isRightLayout ? 'justify-start' : 'justify-end'}`}>
        <div className={`flex items-center gap-3 px-4 py-2 rounded-full border shadow-lg ${theme.scoreBg} ${theme.border} ${!isRightLayout ? 'flex-row' : 'flex-row-reverse'}`}>
           <span className="text-white/80 text-sm font-bold uppercase tracking-widest">Score:</span>
           <span className={`text-2xl font-black ${theme.text}`}>{score}</span>
           <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-xl overflow-hidden ${theme.iconBg} ${theme.iconBorder}`}>
             <span>{icon}</span>
           </div>
        </div>
      </div>

      {/* Screen Area */}
      <div className={`w-full h-28 sm:h-32 lg:h-36 rounded-2xl flex flex-col items-center justify-center relative border shadow-inner bg-gradient-to-b ${theme.screenBg} ${theme.screenBorder}`}>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-wider drop-shadow-md">
          {question.n1} <span className="text-white/60">{question.op}</span> {question.n2} <span className="text-white/60">=</span> ?
        </h2>
        
        {/* Input Line */}
        <div className="h-10 mt-1 text-2xl sm:text-3xl lg:text-4xl font-bold text-white drop-shadow-md">
          {input}
        </div>

        {/* Correct/Wrong Overlay */}
        <AnimatePresence>
          {feedback && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className={`absolute inset-0 rounded-2xl flex flex-col items-center justify-center z-10 backdrop-blur-md ${
                feedback === 'correct' 
                  ? theme.feedbackCorrect
                  : 'bg-red-500/40 border border-red-500'
              }`}
            >
              <div className="text-6xl mb-2 drop-shadow-lg">{feedback === 'correct' ? '✅' : '❌'}</div>
              <div className={`text-xl font-black tracking-widest uppercase drop-shadow-lg ${
                feedback === 'correct' ? 'text-green-400' : 'text-red-400'
              }`}>
                {feedback === 'correct' ? 'CORRECT!' : 'WRONG!'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Numpad 
        color={theme.numpadColor as 'blue' | 'red' | 'green' | 'yellow'} 
        onInput={handleInput} 
        onDel={() => setInput(prev => prev.slice(0, -1))} 
        onSubmit={handleSubmit} 
      />
    </div>
  );
};

export default TeamStation;
