import { motion } from 'motion/react';
import { PlayerStats, AbilityType } from '../types.ts';
import { Sparkles, TrendingUp } from 'lucide-react';
import { Language, translations } from '../translations.ts';

interface LevelUpProps {
  stats: PlayerStats;
  onComplete: () => void;
  language: Language;
}

export default function LevelUp({ stats, onComplete, language }: LevelUpProps) {
  const t = translations[language];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/95 p-8"
    >
      <div className="max-w-2xl w-full text-center">
        <motion.div
           initial={{ scale: 0.5, y: 50 }}
           animate={{ scale: 1, y: 0 }}
           className="mb-8"
        >
          <Sparkles className="w-20 h-20 text-blue-400 mx-auto mb-6" />
          <h2 className="text-6xl font-black italic tracking-tighter uppercase mb-2">{t.ascensionComplete}</h2>
          <p className="text-red-500 font-mono tracking-widest uppercase">{t.currentRank} {stats.level}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12 text-left">
          <StatChange label={t.maxVitality} value="+10" />
          <StatChange label={t.shadowEnergy} value="+15" />
          <StatChange label={t.agility} value="+2%" />
          <StatChange label={t.critMultiplier} value="x1.5" />
        </div>

        <div className="bg-gray-900/50 border border-gray-800 p-6 mb-12 flex items-start gap-6 text-left">
           <div className="w-16 h-16 bg-blue-600 flex items-center justify-center shrink-0">
             <TrendingUp className="w-8 h-8 text-white" />
           </div>
           <div>
             <h3 className="text-blue-400 font-bold uppercase tracking-widest text-sm mb-1">{t.newAbilityUnlocked}</h3>
             <p className="text-white text-lg font-bold uppercase">{t.shadowDash}</p>
             <p className="text-gray-500 text-sm">{t.shadowDashDesc}</p>
           </div>
        </div>

        <button 
          onClick={onComplete}
          className="w-full py-4 bg-white text-black font-black uppercase tracking-[1em] hover:bg-blue-500 hover:text-white transition-all transform hover:scale-105 active:scale-95"
        >
          {t.continueAscension}
        </button>
      </div>
    </motion.div>
  );
}

function StatChange({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex justify-between items-center p-4 bg-gray-900 border border-gray-800">
      <span className="text-xs text-gray-500 uppercase font-mono">{label}</span>
      <span className="text-blue-400 font-bold">{value}</span>
    </div>
  );
}
