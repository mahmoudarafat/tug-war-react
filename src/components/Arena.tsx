import React from 'react';
import arenaBg from '../assets/tug_of_war_bg.png';

const Arena: React.FC = () => {
  return (
    <div className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden pointer-events-none">
       {/* Background Image */}
       <div 
         className="absolute inset-0 bg-cover bg-center opacity-30 blur-[1px]"
         style={{ backgroundImage: `url(${arenaBg})` }}
       ></div>
       
       {/* Dark Overlays */}
       <div className="absolute inset-0 bg-slate-950/40"></div>
       <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950"></div>

       {/* Lateral Edge Gradients (Team Bases) */}
       <div className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-cyan-900/40 to-transparent"></div>
       <div className="absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-rose-900/40 to-transparent"></div>

       {/* Horizontal Central Path / Track */}
       <div className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-white/10 to-transparent top-1/2 -translate-y-1/2"></div>
       
       {/* Edge Indicators (The "Finish Lines") */}
       <div className="absolute inset-y-0 left-[10%] w-[4px] bg-cyan-500/20 blur-[2px]"></div>
       <div className="absolute inset-y-0 left-[10%] w-[1px] bg-cyan-400/50"></div>
       
       <div className="absolute inset-y-0 right-[10%] w-[4px] bg-rose-500/20 blur-[2px]"></div>
       <div className="absolute inset-y-0 right-[10%] w-[1px] bg-rose-400/50"></div>

       {/* Ambient Particles */}
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
    </div>
  );
};

export default Arena;
