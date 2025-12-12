import React from 'react';
import { Team } from '../types';
import { Crown } from 'lucide-react';

interface TeamTotemProps {
  team: Team;
  isSelected: boolean;
  onSelect: (id: string) => void;
  rank: number;
}

const TeamTotem: React.FC<TeamTotemProps> = ({ team, isSelected, onSelect, rank }) => {
  
  const isLeader = rank === 1 && team.score > 0;

  return (
    <div 
      onClick={() => onSelect(team.id)}
      className={`
        relative group cursor-pointer transition-all duration-500 ease-out
        w-full landscape:w-auto landscape:flex-1 md:w-auto md:flex-1 max-w-[320px] 
        min-h-[200px] landscape:min-h-[160px] md:min-h-[320px] 
        ${isLeader ? 'md:scale-105 z-30' : 'z-10'}
        ${isSelected ? 'transform -translate-y-2 scale-[1.02] z-40' : 'hover:-translate-y-1'}
      `}
    >
      {/* Crown - Adjusted position for landscape */}
      {isLeader && (
        <div className="absolute -top-5 -right-2 md:-top-6 md:-right-3 landscape:-top-4 landscape:-right-2 z-50 flex flex-col items-center animate-bounce-slow">
           <div className="bg-gradient-to-b from-yellow-300 via-yellow-500 to-yellow-700 p-2 landscape:p-1.5 rounded-full shadow-[0_0_30px_rgba(234,179,8,0.8)] border-2 border-yellow-100 ring-4 ring-black/50">
             <Crown className="w-5 h-5 landscape:w-4 landscape:h-4 md:w-6 md:h-6 text-yellow-950 fill-current" />
           </div>
        </div>
      )}

      {/* Glow Behind */}
      <div 
        className={`absolute inset-0 rounded-3xl blur-xl md:blur-2xl transition-opacity duration-500 -z-10
          ${isSelected ? 'opacity-60' : isLeader ? 'opacity-40' : 'opacity-0 group-hover:opacity-20'}
        `}
        style={{ backgroundColor: isLeader ? '#fbbf24' : team.primaryColor }}
      ></div>

      {/* Card Body */}
      <div className={`
        h-full w-full rounded-3xl overflow-hidden relative flex flex-col
        border-2 transition-colors duration-300
        ${isLeader ? 'border-yellow-500/50 shadow-[0_0_20px_rgba(234,179,8,0.3)]' : ''}
        ${isSelected 
          ? `border-white/50 shadow-[0_0_20px_${team.primaryColor}40] md:shadow-[0_0_30px_${team.primaryColor}50]` 
          : `border-white/5 shadow-lg bg-game-panel`
        }
      `}>
        
        {/* Animated Background */}
        <div className={`absolute inset-0 bg-gradient-to-b ${team.bgGradient} opacity-90`}></div>
        
        {/* Subtle Scanline/Texture */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 mix-blend-overlay"></div>

        {/* Header Section - Compact in Landscape */}
        <div className="relative z-10 p-3 landscape:p-2 md:p-5 flex flex-col items-center border-b border-white/10 bg-black/20 backdrop-blur-sm">
          {/* Rank Number */}
          {rank > 0 && (
             <div className={`absolute top-2 left-3 landscape:top-1 landscape:left-2 font-game font-bold text-xl landscape:text-sm md:text-2xl italic
               ${isLeader ? 'text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]' : 'text-white opacity-20'}
             `}>
               #{rank}
             </div>
          )}
          
          {/* Custom Image Avatar - Much Smaller in Landscape */}
          <div className={`
            relative w-12 h-12 landscape:w-8 landscape:h-8 md:w-20 md:h-20 mb-2 landscape:mb-1 md:mb-3 rounded-full overflow-hidden border-2 md:border-4 shadow-lg
            transform transition-transform duration-500 
            ${isLeader ? 'border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.5)]' : 'border-white/10'}
            ${isSelected ? 'scale-110 border-white/30' : 'group-hover:scale-105'}
          `}>
             <img 
               src={team.imageUrl} 
               alt={team.name}
               className="w-full h-full object-cover"
             />
          </div>
          
          {/* Team Name - Smaller text in Landscape */}
          <h2 
            className={`text-lg landscape:text-sm md:text-2xl text-center tracking-wide drop-shadow-md font-bold leading-tight px-1
              ${isLeader ? 'text-yellow-100' : 'text-white'}
            `}
            style={{ fontFamily: 'Tahoma, sans-serif' }}
          >
            {team.name}
          </h2>
        </div>

        {/* Content Section - Compact */}
        <div className="relative z-10 flex-grow flex flex-col justify-center items-center py-2 landscape:py-1 md:py-6">
          
          <div className="text-center relative">
            <span className={`font-game font-black text-5xl landscape:text-4xl md:text-7xl tracking-tight leading-none block drop-shadow-2xl
              bg-clip-text text-transparent 
              ${isLeader 
                ? 'bg-gradient-to-b from-yellow-100 via-yellow-300 to-yellow-600' 
                : 'bg-gradient-to-b from-white via-gray-200 to-gray-500'
              }
            `}>
              {team.score}
            </span>
            <span className="font-game text-[8px] landscape:text-[6px] md:text-xs uppercase tracking-[0.3em] md:tracking-[0.5em] text-white/50 block mt-1">
              Pontos
            </span>
          </div>
        </div>

        {/* Footer / Status Bar */}
        <div className={`h-1.5 landscape:h-1 w-full mt-auto relative overflow-hidden bg-black/50`}>
           <div 
             className="h-full transition-all duration-1000 ease-out"
             style={{ 
               width: `${Math.min(team.score / 10, 100)}%`, 
               backgroundColor: isLeader ? '#fbbf24' : team.primaryColor,
               boxShadow: `0 0 10px ${team.primaryColor}`
             }}
           ></div>
        </div>

        {/* Selection Overlay */}
        {isSelected && (
          <div className="absolute inset-0 border-[3px] border-white/30 rounded-3xl pointer-events-none animate-pulse"></div>
        )}
      </div>
    </div>
  );
};

export default TeamTotem;