import React from 'react';

interface NumpadProps {
  onInput: (val: string) => void;
  onDel: () => void;
  onSubmit: () => void;
  color: 'blue' | 'red' | 'green' | 'yellow';
}

const Numpad: React.FC<NumpadProps> = ({ onInput, onDel, onSubmit, color }) => {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '✕', '0', '✓'];
  
  const submitColors = {
    blue: 'bg-blue-500 hover:bg-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.6)]',
    red: 'bg-rose-500 hover:bg-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.6)]',
    green: 'bg-emerald-500 hover:bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.6)]',
    yellow: 'bg-amber-500 hover:bg-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.6)]'
  };

  return (
    <div className="grid grid-cols-3 gap-2 w-full mt-3">
      {keys.map((key, i) => (
        <button
          key={i}
          onPointerDown={(e) => {
            e.preventDefault(); 
            if (key === '✕') onDel();
            else if (key === '✓') onSubmit();
            else onInput(key);
          }}
          className={`h-10 sm:h-12 lg:h-14 text-xl sm:text-2xl lg:text-3xl font-bold rounded-xl backdrop-blur-md transition-all active:scale-95 flex items-center justify-center ${
            key === '✓' 
              ? `${submitColors[color]} text-white`
              : key === '✕'
              ? 'bg-red-500/80 text-white border border-red-500/30 hover:bg-red-500/40'
              : 'bg-white/20 text-white border border-white/20 hover:bg-white/30 shadow-[0_4px_10px_rgba(0,0,0,0.6)]'
          }`}
        >
          {key}
        </button>
      ))}
    </div>
  );
};

export default Numpad;
