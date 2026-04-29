import React from 'react';

interface NumpadProps {
  onInput: (val: string) => void;
  onDel: () => void;
  onSubmit: () => void;
  color: 'blue' | 'red';
}

const Numpad: React.FC<NumpadProps> = ({ onInput, onDel, onSubmit, color }) => {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '✕', '0', '✓'];
  
  return (
    <div className="grid grid-cols-3 gap-2 w-full mt-3">
      {keys.map((key, i) => (
        <button
          key={i}
          onPointerDown={(e) => {
            e.preventDefault(); // Prevents gesture conflicts and enables multi-touch
            if (key === '✕') onDel();
            else if (key === '✓') onSubmit();
            else onInput(key);
          }}
          className={`h-10 sm:h-12 lg:h-14 text-xl sm:text-2xl lg:text-3xl font-bold rounded-xl backdrop-blur-md transition-all active:scale-95 flex items-center justify-center ${
            key === '✓' 
              ? color === 'blue' 
                ? 'bg-blue-500 hover:bg-blue-400 text-white shadow-[0_0_15px_rgba(59,130,246,0.6)]' 
                : 'bg-rose-500 hover:bg-rose-400 text-white shadow-[0_0_15px_rgba(244,63,94,0.6)]'
              : key === '✕'
              ? 'bg-red-500/80 text-red-400 border border-red-500/30 hover:bg-red-500/40'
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
