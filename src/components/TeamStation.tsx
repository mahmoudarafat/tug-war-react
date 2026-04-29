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
  side: 'left' | 'right';
  question: Question;
  score: number;
  onAnswer: (isCorrect: boolean) => void;
  status?: 'danger' | 'winning' | 'normal';
}

const TeamStation: React.FC<TeamStationProps> = ({ side, question, score, onAnswer, status = 'normal' }) => {
  const isLeft = side === 'left';
  const color = isLeft ? 'blue' : 'red';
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

  return (
    <div className={`w-[280px] sm:w-[300px] lg:w-[320px] flex flex-col items-center p-3 lg:p-4 rounded-[2rem] border-2 backdrop-blur-md relative overflow-hidden transition-shadow duration-500 shadow-2xl ${
      isLeft 
        ? 'bg-cyan-950/40 border-cyan-400/40 shadow-[0_0_50px_rgba(34,211,246,0.2)]' 
        : 'bg-rose-950/40 border-rose-400/40 shadow-[0_0_50px_rgba(244,63,94,0.2)]'
    }`}>
      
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
      <div className={`flex w-full items-center mb-3 lg:mb-4 ${isLeft ? 'justify-start' : 'justify-end'}`}>
        <div className={`flex items-center gap-3 px-4 py-2 rounded-full border shadow-lg ${
          isLeft ? 'border-cyan-400/40 bg-cyan-900/60 flex-row' : 'border-rose-400/40 bg-rose-900/60 flex-row-reverse'
        }`}>
           <span className="text-white/80 text-sm font-bold uppercase tracking-widest">Score:</span>
           <span className={`text-2xl font-black ${isLeft ? 'text-cyan-400' : 'text-rose-400'}`}>{score}</span>
           <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-xl overflow-hidden ${
             isLeft ? 'border-cyan-300 bg-cyan-950' : 'border-rose-300 bg-rose-950'
           }`}>
             {isLeft ? (
                <span>🧑‍🚀</span>
             ) : (
                <span>🥷</span>
             )}
           </div>
        </div>
      </div>

      {/* Screen Area */}
      <div className={`w-full h-28 sm:h-32 lg:h-36 rounded-2xl flex flex-col items-center justify-center relative border shadow-inner ${
        isLeft 
          ? 'bg-gradient-to-b from-cyan-900/60 to-cyan-950/80 border-cyan-500/40' 
          : 'bg-gradient-to-b from-rose-900/60 to-rose-950/80 border-rose-500/40'
      }`}>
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
                  ? isLeft ? 'bg-cyan-500/30 border border-cyan-400' : 'bg-rose-500/30 border border-rose-400' 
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
        color={color} 
        onInput={handleInput} 
        onDel={() => setInput(prev => prev.slice(0, -1))} 
        onSubmit={handleSubmit} 
      />
    </div>
  );
};

export default TeamStation;
