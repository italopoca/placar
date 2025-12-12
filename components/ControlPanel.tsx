import React from 'react';
import { Skull, Plus, Minus, Sword, ShieldAlert } from 'lucide-react';
import { PointValue } from '../types';

interface ControlPanelProps {
  isRemovalMode: boolean;
  onToggleMode: () => void;
  onPointAction: (points: PointValue) => void;
  hasSelectedTeam: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  isRemovalMode, 
  onToggleMode, 
  onPointAction,
  hasSelectedTeam
}) => {
  const points: PointValue[] = [25, 50, 100];

  return (
    // Adicionado mb-4 (margem inferior) e rounded-2xl para criar o efeito "cápsula"
    <div className="w-full max-w-md mx-auto mb-2 relative">
      
      {/* Warning/Instruction overlay if no team selected */}
      {!hasSelectedTeam && (
        <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-md text-amber-500 border border-amber-500/30 px-3 py-1 rounded-full font-game text-[10px] tracking-widest flex items-center gap-1 animate-bounce shadow-lg z-50 whitespace-nowrap">
          <ShieldAlert size={12} />
          <span>SELECIONE UMA EQUIPE</span>
        </div>
      )}

      {/* Main HUD Container - Capsule Style */}
      <div className={`
        relative glass-panel rounded-2xl p-2
        flex flex-row items-center justify-between gap-2 md:gap-4
        border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)]
        transition-all duration-300
        ${!hasSelectedTeam ? 'opacity-50 grayscale' : 'opacity-100'}
      `}>
        
        {/* Mode Toggle - Compact */}
        <div className="flex-shrink-0">
          <button
            onClick={onToggleMode}
            className={`
              group relative w-12 h-12 md:w-14 md:h-14 rounded-xl flex flex-col items-center justify-center
              border transition-all duration-300 btn-game
              ${isRemovalMode 
                ? 'bg-red-950/80 border-red-500/50 shadow-[0_0_15px_rgba(220,38,38,0.2)] hover:bg-red-900' 
                : 'bg-emerald-950/80 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:bg-emerald-900'
              }
            `}
          >
            <div className={`absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')]`}></div>
            
            {isRemovalMode ? (
              <Skull className="w-5 h-5 text-red-400 group-hover:scale-110 transition-transform mb-0.5" />
            ) : (
              <Sword className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform mb-0.5" />
            )}
            
            <span className={`font-game text-[6px] uppercase tracking-widest font-bold ${isRemovalMode ? 'text-red-400' : 'text-emerald-400'}`}>
              {isRemovalMode ? 'Punir' : 'Apoiar'}
            </span>
          </button>
        </div>

        {/* Separator */}
        <div className="block w-px h-8 bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>

        {/* Action Buttons - Compact */}
        <div className="flex-1 flex gap-1.5 justify-center w-full">
          {points.map((value) => (
            <button
              key={value}
              onClick={() => onPointAction(value)}
              disabled={!hasSelectedTeam}
              className={`
                flex-1 btn-game relative py-2 px-1 rounded-lg border border-white/5
                flex flex-col items-center justify-center gap-0.5 group
                transition-all duration-200
                ${!hasSelectedTeam 
                  ? 'cursor-not-allowed bg-slate-900/50' 
                  : isRemovalMode
                    ? 'bg-gradient-to-b from-slate-800 to-red-950/50 hover:border-red-500/50 hover:shadow-[0_0_15px_rgba(220,38,38,0.3)]'
                    : 'bg-gradient-to-b from-slate-800 to-amber-950/50 hover:border-amber-500/50 hover:shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                }
              `}
            >
              <div className="flex items-center gap-0.5 font-game text-base md:text-lg font-bold">
                 {isRemovalMode ? (
                   <Minus className="w-3 h-3 text-red-500" />
                 ) : (
                   <Plus className="w-3 h-3 text-emerald-500" />
                 )}
                 <span className="text-white group-hover:text-glow">{value}</span>
              </div>
              <span className="text-[7px] text-white/40 uppercase tracking-wider font-game group-hover:text-white/70">
                PTS
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;