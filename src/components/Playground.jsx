import { motion } from 'framer-motion';

export const Playground = ({ ropePos }) => {
  return (
    <div className="flex-1 bg-slate-50 relative flex items-center justify-center overflow-hidden">
      {/* Visual Depth Markers */}
      <div className="absolute inset-0 flex justify-between px-20 opacity-20 pointer-events-none">
        {[...Array(5)].map((_, i) => <div key={i} className="w-1 h-full bg-slate-300" />)}
      </div>

      {/* The Physics-Based Rope */}
      <motion.div 
        animate={{ x: `${ropePos * 5}%` }}
        transition={{ type: "spring", stiffness: 100, damping: 15 }}
        className="relative flex items-center"
      >
        <span className="text-7xl drop-shadow-lg">🏃‍♂️🏃‍♂️</span>
        <div className="w-80 h-5 bg-gradient-to-r from-amber-800 via-amber-600 to-amber-800 rounded-full shadow-xl flex items-center justify-center">
          <motion.div 
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-2 h-14 bg-red-600 shadow-[0_0_15px_red]" 
          />
        </div>
        <span className="text-7xl drop-shadow-lg scale-x-[-1]">🏃‍♀️🏃‍♀️</span>
      </motion.div>
    </div>
  );
};