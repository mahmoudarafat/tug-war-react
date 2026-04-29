import React from 'react';
import arenaBg from '../assets/tug_of_war_bg.png';

const Arena: React.FC = () => {
  return (
    <div className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden pointer-events-none">
       {/* Background Image */}
       <div 
         className="absolute inset-0 bg-cover bg-center opacity-40 blur-[2px]"
         style={{ backgroundImage: `url(${arenaBg})` }}
       ></div>
       
       {/* Focus Light / Glow in center to darken bottom */}
       <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent"></div>
       <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-transparent to-transparent"></div>


       {/* Center Indicator Line */}
       <div className="absolute bottom-[10%] w-full flex justify-center z-10">
         <div className="flex flex-col items-center">
           <span className="text-white/50 text-xs sm:text-sm font-bold uppercase tracking-widest mb-2 bg-black/60 px-4 py-1.5 rounded-full backdrop-blur-sm border border-white/10">Current Rope Position</span>
           <div className="w-1 h-12 sm:h-20 bg-white/30 rounded-full blur-[1px]"></div>
         </div>
       </div>
    </div>
  );
};

export default Arena;
