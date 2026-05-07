import { motion } from 'motion/react';
import { PlayerStats, CameraMode, CharacterForm } from '../types.ts';
import { Shield, Zap, Eye, Target, Map as MapIcon } from 'lucide-react';
import { Language, translations } from '../translations.ts';

interface HUDProps {
  stats: PlayerStats;
  cameraMode: CameraMode;
  onToggleCamera: () => void;
  onPause: () => void;
  language: Language;
}

export default function HUD({ stats, cameraMode, onToggleCamera, onPause, language }: HUDProps) {
  const t = translations[language];

  // Visuals based on form
  let formColor = 'blue';
  let formName = 'Human';
  if (stats.form === CharacterForm.SHADOW) {
    formColor = 'purple';
    formName = 'Shadow';
  } else if (stats.form === CharacterForm.SPIRIT) {
    formColor = 'cyan';
    formName = 'Spirit';
  } else if (stats.form === CharacterForm.GOD) {
    formColor = 'yellow';
    formName = 'Shadow God';
  }

  return (
    <div className="absolute inset-0 pointer-events-none p-4 sm:p-8 z-40">
      {/* Top Left: Vitals */}
      <div className="flex flex-col gap-2 sm:gap-4 max-w-[200px] sm:max-w-xs">
        <div className="flex items-center gap-2 sm:gap-4">
          <div className={`w-8 h-8 sm:w-12 sm:h-12 bg-black border-2 border-${formColor}-500 rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(var(--color-${formColor}-500),0.5)]`}>
            <span className="font-black text-sm sm:text-xl italic">{stats.level}</span>
          </div>
          <div className="flex-1">
             <div className={`flex justify-between text-[8px] sm:text-[10px] font-mono uppercase tracking-widest text-${formColor}-400 mb-1`}>
               <span className="truncate max-w-[80%]">{t.ninjaRank} [{formName}]</span>
               <span>LVL {stats.level}</span>
             </div>
             <div className="h-1 w-full bg-gray-900 overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${(stats.xp / stats.maxXp) * 100}%` }}
                 className={`h-full bg-${formColor}-500`}
               />
             </div>
          </div>
        </div>

        {/* Health Bar */}
        <div className="relative">
          <div className="flex items-center gap-1 sm:gap-2 mb-1">
             <Shield className="w-2 h-2 sm:w-3 sm:h-3 text-red-500" />
             <span className="text-[8px] sm:text-[10px] uppercase tracking-tighter text-gray-500 font-bold">{t.vitality}</span>
          </div>
          <div className="h-3 sm:h-5 w-32 sm:w-64 bg-gray-900/50 border border-gray-800 skew-x-[-15deg] overflow-hidden">
            <motion.div 
              animate={{ width: `${(stats.hp / stats.maxHp) * 100}%` }}
              className={`h-full ${stats.hp < 30 ? 'bg-red-800 animate-pulse' : 'bg-red-600'} transition-all duration-300`}
            />
          </div>
        </div>

        {/* Energy Bar */}
        <div className="relative">
          <div className="flex items-center gap-1 sm:gap-2 mb-1">
             <Zap className="w-2 h-2 sm:w-3 sm:h-3 text-blue-500" />
             <span className="text-[8px] sm:text-[10px] uppercase tracking-tighter text-gray-500 font-bold">{t.shadowEnergy}</span>
          </div>
          <div className="h-2 sm:h-3 w-24 sm:w-48 bg-gray-900/50 border border-gray-800 skew-x-[-15deg] overflow-hidden">
            <motion.div 
              animate={{ width: `${(stats.energy / stats.maxEnergy) * 100}%` }}
              className="h-full bg-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Top Right: Controls/Context */}
      <div className="absolute top-4 right-4 sm:top-8 sm:right-8 flex flex-col gap-2 sm:gap-4 pointer-events-auto">
        <button 
          onClick={onToggleCamera}
          className="flex items-center gap-2 sm:gap-3 px-2 py-1 sm:px-4 sm:py-2 bg-black/50 border border-gray-800 hover:border-blue-500 text-[10px] sm:text-xs uppercase tracking-widest font-bold transition-all group"
        >
          {cameraMode === CameraMode.THIRD_PERSON ? <Eye className="w-3 h-3 sm:w-4 sm:h-4 group-hover:text-blue-500" /> : <Target className="w-3 h-3 sm:w-4 sm:h-4 group-hover:text-red-500" />}
          <span className="hidden sm:inline">{cameraMode === CameraMode.THIRD_PERSON ? t.thirdPerson : t.firstPerson}</span>
        </button>

        <button 
          onClick={onPause}
          className="px-2 py-1 sm:px-4 sm:py-2 bg-black/50 border border-gray-800 hover:border-white text-[10px] sm:text-xs uppercase tracking-widest font-bold transition-all"
        >
          {t.systemPause}
        </button>
      </div>

      {/* Bottom: Abilites Shortcut */}
      <div className="absolute bottom-32 sm:bottom-8 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-4 lg:bottom-8">
        {stats.unlockedAbilities.map((ability) => (
          <div 
            key={ability}
            className="w-8 h-8 sm:w-12 sm:h-12 bg-black/80 border border-gray-800 flex items-center justify-center hover:border-blue-500 transition-colors"
          >
             <div className="text-[6px] sm:text-[8px] font-mono text-gray-600 uppercase text-center leading-none px-1">
               {ability.replace('_', '\n')}
             </div>
          </div>
        ))}
      </div>
      
      {/* Dynamic Damage Overlay */}
      {stats.hp < 30 && (
        <div className="absolute inset-0 border-[20px] border-red-900/20 animate-pulse pointer-events-none" />
      )}
    </div>
  );
}
