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

       {/* Central Nexus Glow */}
       <div className="absolute inset-0 flex items-center justify-center">
         <div className="w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[100px] animate-pulse"></div>
         <div className="w-[300px] h-[300px] bg-purple-500/5 rounded-full blur-[80px] animate-pulse delay-700"></div>
       </div>

       {/* Ambient Particles / Dust */}
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px]"></div>
    </div>
  );
};

export default Arena;
