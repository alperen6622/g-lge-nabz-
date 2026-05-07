import { motion } from 'motion/react';
import { Play, Settings, Info, Skull, Keyboard, Languages } from 'lucide-react';
import { audioSystem } from '../game/AudioSystem';
import { useState } from 'react';
import { Language, translations } from '../translations.ts';
import { Difficulty } from '../types.ts';

interface MenuProps {
  onStart: (difficulty: Difficulty) => void;
  onSettings: () => void;
  onExit: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export default function Menu({ onStart, onSettings, onExit, language, onLanguageChange }: MenuProps) {
  const [showHowTo, setShowHowTo] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const t = translations[language];

  // Settings State
  const [graphics, setGraphics] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA'>('ULTRA');
  const [volume, setVolume] = useState<number>(100);
  const [controlsType, setControlsType] = useState<'KEYBOARD' | 'TOUCH'>('KEYBOARD');
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);

  const cycleGraphics = () => {
    const levels: ('LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA')[] = ['LOW', 'MEDIUM', 'HIGH', 'ULTRA'];
    const nextIndex = (levels.indexOf(graphics) + 1) % levels.length;
    setGraphics(levels[nextIndex]);
  };

  const cycleVolume = () => {
    let nextVol = volume + 25;
    if (nextVol > 100) nextVol = 0;
    setVolume(nextVol);
    audioSystem.setVolume(nextVol);
  };

  const cycleControls = () => {
    setControlsType(prev => prev === 'KEYBOARD' ? 'TOUCH' : 'KEYBOARD');
  };

  const cycleDifficulty = () => {
    const diffs: Difficulty[] = [Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD];
    const nextIndex = (diffs.indexOf(difficulty) + 1) % diffs.length;
    setDifficulty(diffs[nextIndex]);
  };

  const handleStart = () => {
    audioSystem.init();
    audioSystem.startEpicLoop();
    onStart(difficulty);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Background Cinematic Visuals */}
      <div className="absolute inset-0 bg-[#050505]">
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.2)_0%,transparent_70%)] blur-3xl animate-pulse" />
          <div className="absolute top-1/4 left-1/4 w-[100%] h-[100%] bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.1)_0%,transparent_60%)] blur-3xl" />
        </div>
      </div>

      {!showHowTo && !showSettings ? (
        <div className="relative z-10 flex flex-col items-center max-w-4xl px-6 text-center">
          <motion.div
             initial={{ y: -50, opacity: 0 }}
             animate={{ y: 0, opacity: 1 }}
             transition={{ delay: 0.2 }}
             className="mb-2"
          >
            <Skull className="w-16 h-16 text-blue-500 mb-4" />
          </motion.div>

          <motion.h1 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-5xl sm:text-7xl md:text-9xl font-black tracking-tighter mb-2 flex items-center justify-center flex-wrap"
          >
            <span className="text-white">{t.gameTitle.split(' ')[0]}</span>
            <span className="text-blue-500 italic ml-2 md:ml-4">{t.gameTitle.split(' ')[1]}</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-red-600 font-mono text-sm md:text-xl tracking-[0.2em] md:tracking-[0.5em] uppercase mb-8 md:mb-16"
          >
            {t.gameSubtitle}
          </motion.p>

          <div className="flex flex-col gap-4 w-full max-w-sm">
            <MenuButton 
              icon={<Play className="w-5 h-5" />} 
              label={t.initializeMission} 
              onClick={handleStart}
              primary
            />
            <MenuButton 
              icon={<Keyboard className="w-5 h-5" />} 
              label={t.operationalIntel} 
              onClick={() => setShowHowTo(true)} 
            />
            <MenuButton 
              icon={<Settings className="w-5 h-5" />} 
              label={t.neuralSettings} 
              onClick={() => setShowSettings(true)} 
            />
            <MenuButton 
              icon={<Skull className="w-5 h-5" />} 
              label={t.exit} 
              onClick={onExit} 
            />
            
            {/* Language Switcher */}
            <div className="flex gap-2">
              <button 
                onClick={() => onLanguageChange('en')}
                className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest border transition-all ${language === 'en' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-transparent border-gray-800 text-gray-500'}`}
              >
                EN
              </button>
              <button 
                onClick={() => onLanguageChange('tr')}
                className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest border transition-all ${language === 'tr' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-transparent border-gray-800 text-gray-500'}`}
              >
                TR
              </button>
            </div>
          </div>
        </div>
      ) : showHowTo ? (
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative z-10 w-full max-w-2xl bg-black/90 border border-gray-800 p-6 md:p-12 text-left max-h-screen overflow-y-auto"
        >
          <h2 className="text-3xl md:text-4xl font-black italic uppercase mb-6 md:mb-8 border-b border-blue-500 pb-4">{t.operationalIntel}</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8 mb-8 md:mb-12">
            <div>
              <h3 className="text-blue-400 font-bold uppercase tracking-widest text-xs mb-4">{t.movement}</h3>
              <ul className="space-y-2 text-xs md:text-sm font-mono">
                <li><span className="text-white">WASD / ARROWS:</span> {t.navigate}</li>
                <li><span className="text-white">SPACE:</span> {t.doubleJump}</li>
                <li><span className="text-white">WALLS:</span> {t.wallRun}</li>
              </ul>
            </div>
            <div>
              <h3 className="text-red-600 font-bold uppercase tracking-widest text-xs mb-4">{t.combat}</h3>
              <ul className="space-y-2 text-xs md:text-sm font-mono">
                <li><span className="text-white">F / E:</span> {t.strike}</li>
                <li><span className="text-white">Q / SHIFT:</span> {t.ranged}</li>
                <li><span className="text-white">SHIFT:</span> {t.dash}</li>
                <li><span className="text-white">C:</span> {t.toggleCamera}</li>
              </ul>
            </div>
          </div>

          <button 
            onClick={() => setShowHowTo(false)}
            className="w-full py-4 bg-gray-900 hover:bg-white hover:text-black font-bold uppercase tracking-widest transition-all"
          >
            {t.acknowledgeProtocols}
          </button>
        </motion.div>
      ) : (
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative z-10 w-full max-w-2xl bg-black/90 border border-gray-800 p-6 md:p-12 text-left max-h-screen overflow-y-auto"
        >
          <h2 className="text-3xl md:text-4xl font-black italic uppercase mb-6 md:mb-8 border-b border-blue-500 pb-4">{t.neuralSettings}</h2>
          
          <div className="flex flex-col gap-4 mb-12 cursor-pointer">
            <div onClick={cycleGraphics} className="flex justify-between items-center p-4 bg-gray-900 border border-gray-800 hover:border-blue-500 transition-colors">
              <span className="font-bold uppercase tracking-widest text-sm text-gray-300">{t.settingsGraphics}</span>
              <span className="text-xs font-mono text-blue-500">{graphics}</span>
            </div>
            <div onClick={cycleVolume} className="flex justify-between items-center p-4 bg-gray-900 border border-gray-800 hover:border-blue-500 transition-colors cursor-pointer">
              <span className="font-bold uppercase tracking-widest text-sm text-gray-300">{t.settingsAudio}</span>
              <span className="text-xs font-mono text-blue-500">{volume}%</span>
            </div>
            <div onClick={cycleControls} className="flex justify-between items-center p-4 bg-gray-900 border border-gray-800 hover:border-blue-500 transition-colors cursor-pointer">
              <span className="font-bold uppercase tracking-widest text-sm text-gray-300">{t.settingsControls}</span>
              <span className="text-xs font-mono text-blue-500">{controlsType}</span>
            </div>
            <div onClick={cycleDifficulty} className="flex justify-between items-center p-4 bg-gray-900 border border-gray-800 hover:border-blue-500 transition-colors cursor-pointer">
              <span className="font-bold uppercase tracking-widest text-sm text-gray-300">{t.settingsDifficulty}</span>
              <span className="text-xs font-mono text-blue-500">{t[`diff${difficulty}` as keyof typeof t] || difficulty}</span>
            </div>
          </div>

          <button 
            onClick={() => setShowSettings(false)}
            className="w-full py-4 bg-gray-900 hover:bg-white hover:text-black font-bold uppercase tracking-widest transition-all"
          >
            {t.acknowledgeProtocols}
          </button>
        </motion.div>
      )}

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ delay: 1 }}
        className="mt-20 text-xs font-mono text-gray-500 uppercase tracking-widest"
      >
        {t.clanProtocol}
      </motion.div>

      {/* Decorative lines */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-600 to-transparent opacity-50" />
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-600 to-transparent opacity-50" />
    </motion.div>
  );
}

function MenuButton({ icon, label, onClick, primary = false }: { icon: React.ReactNode, label: string, onClick: () => void, primary?: boolean }) {
  return (
    <motion.button
      whileHover={{ scale: 1.05, x: 10 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`
        flex items-center gap-4 px-8 py-4 w-full border font-bold uppercase tracking-widest transition-all
        ${primary 
          ? 'bg-blue-600 border-blue-500 text-white hover:bg-blue-700 shadow-[0_0_20px_rgba(37,99,235,0.4)]' 
          : 'bg-transparent border-gray-800 text-gray-400 hover:border-red-600 hover:text-red-500'
        }
      `}
    >
      {icon}
      {label}
    </motion.button>
  );
}
