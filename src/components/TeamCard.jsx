import { motion, AnimatePresence } from 'framer-motion';

export const TeamCard = ({ side, question, score, onAnswer }) => {
  const isBlue = side === 'left';
  
  return (
    <div className={`w-1/4 ${isBlue ? 'bg-blue-600' : 'bg-red-600'} p-8 flex flex-col items-center justify-center shadow-2xl z-10`}>
      <div className="text-white/70 font-bold tracking-widest mb-2 uppercase text-sm">Score: {score}</div>
      
      <motion.div 
        key={question.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-8 w-full shadow-inner flex flex-col items-center border-b-8 border-slate-200"
      >
        <div className="text-5xl font-black text-slate-800 mb-8 tabular-nums">
          {question.n1} <span className="text-blue-400">×</span> {question.n2}
        </div>
        
        <input 
          type="number"
          autoFocus={isBlue}
          className="w-full text-center text-4xl p-4 bg-slate-100 rounded-2xl border-none focus:ring-4 focus:ring-blue-400 outline-none transition-all"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              onAnswer(e.target.value);
              e.target.value = '';
            }
          }}
        />
      </motion.div>
    </div>
  );
};