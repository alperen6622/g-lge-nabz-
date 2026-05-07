/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GameState, CameraMode, MapType, PlayerStats, AbilityType, CharacterForm, Difficulty } from './types.ts';
import Menu from './components/Menu.tsx';
import HUD from './components/HUD.tsx';
import LevelUp from './components/LevelUp.tsx';
import GameEngine from './game/Engine.tsx';
import TouchControls from './components/TouchControls.tsx';
import { Language, translations } from './translations.ts';

const INITIAL_STATS: PlayerStats = {
  level: 1,
  xp: 0,
  maxXp: 100,
  hp: 100,
  maxHp: 100,
  energy: 100,
  maxEnergy: 100,
  unlockedAbilities: [AbilityType.QUICK_ATTACK, AbilityType.DOUBLE_JUMP],
  form: CharacterForm.HUMAN,
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.STORY);
  const [cameraMode, setCameraMode] = useState<CameraMode>(CameraMode.THIRD_PERSON);
  const [mapType, setMapType] = useState<MapType>(MapType.RUINED_DOJO);
  const [playerStats, setPlayerStats] = useState<PlayerStats>(INITIAL_STATS);
  const [language, setLanguage] = useState<Language>('tr');
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);

  const t = translations[language];

  const startGame = useCallback((selectedDifficulty: Difficulty) => {
    setDifficulty(selectedDifficulty);
    setGameState(GameState.PLAYING);
  }, []);

  const handleGameOver = useCallback(() => {
    setGameState(GameState.GAMEOVER);
  }, []);

  const handleLevelUp = useCallback((newStats: PlayerStats) => {
    let newForm = newStats.form;
    if (newStats.level >= 16) {
      newForm = CharacterForm.GOD;
    } else if (newStats.level >= 11) {
      newForm = CharacterForm.SPIRIT;
    } else if (newStats.level >= 6) {
      newForm = CharacterForm.SHADOW;
    }
    setPlayerStats({ ...newStats, form: newForm });
    setGameState(GameState.LEVEL_UP);
  }, []);

  const resumeGame = useCallback(() => {
    setGameState(GameState.PLAYING);
  }, []);

  const toggleCamera = useCallback(() => {
    setCameraMode(prev => prev === CameraMode.THIRD_PERSON ? CameraMode.FIRST_PERSON : CameraMode.THIRD_PERSON);
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans text-white">
      <AnimatePresence mode="wait">
        {gameState === GameState.STORY && (
          <motion.div 
            key="story"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black flex flex-col items-center justify-center p-12 text-center"
          >
             <div className="absolute top-8 right-8 flex gap-4 z-50">
               <button 
                 onClick={() => setLanguage('en')}
                 className={`font-mono text-sm tracking-widest uppercase transition-colors ${language === 'en' ? 'text-blue-500 font-bold' : 'text-gray-600 hover:text-white'}`}
               >
                 EN
               </button>
               <button 
                 onClick={() => setLanguage('tr')}
                 className={`font-mono text-sm tracking-widest uppercase transition-colors ${language === 'tr' ? 'text-blue-500 font-bold' : 'text-gray-600 hover:text-white'}`}
               >
                 TR
               </button>
             </div>
             <motion.p 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 2 }}
               className="text-xl md:text-3xl lg:text-4xl text-gray-300 font-serif leading-relaxed max-w-4xl"
             >
               {t.storyIntro}
             </motion.p>
             
             <motion.button
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               transition={{ delay: 30, duration: 1 }}
               onClick={() => setGameState(GameState.MENU)}
               className="mt-16 px-8 py-4 bg-transparent border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white uppercase tracking-widest font-bold transition-colors"
             >
               {language === 'tr' ? 'GÖLGELERE GİR' : 'ENTER THE SHADOWS'}
             </motion.button>
          </motion.div>
        )}

        {gameState === GameState.MENU && (
          <Menu 
            key="menu"
            onStart={startGame} 
            onSettings={() => {}} 
            onExit={() => setGameState(GameState.STORY)}
            language={language}
            onLanguageChange={setLanguage}
          />
        )}

        {(gameState === GameState.PLAYING || gameState === GameState.PAUSED || gameState === GameState.GAMEOVER) && (
          <motion.div 
            key="game-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full relative"
          >
            <GameEngine 
              gameState={gameState}
              cameraMode={cameraMode}
              mapType={mapType}
              playerStats={playerStats}
              difficulty={difficulty}
              onGameOver={handleGameOver}
              onLevelUp={handleLevelUp}
              onXpGain={(gain) => {
                setPlayerStats(prev => {
                  const newXp = prev.xp + gain;
                  if (newXp >= prev.maxXp) {
                    // Trigger level up logic
                    return { ...prev, xp: newXp };
                  }
                  return { ...prev, xp: newXp };
                });
              }}
            />
            
            <HUD 
              stats={playerStats} 
              cameraMode={cameraMode}
              onToggleCamera={toggleCamera}
              onPause={() => setGameState(GameState.PAUSED)}
              language={language}
            />

            {gameState === GameState.PLAYING && <TouchControls />}

            {gameState === GameState.PAUSED && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-50">
                <h1 className="text-5xl font-bold text-white mb-8 tracking-widest">{language === 'tr' ? 'DURAKLATILDI' : 'PAUSED'}</h1>
                <div className="flex flex-col gap-4 w-64">
                  <button 
                    onClick={() => setGameState(GameState.PLAYING)}
                    className="py-3 bg-white text-black font-bold tracking-widest uppercase hover:bg-gray-200 transition-colors"
                  >
                    {language === 'tr' ? 'DEVAM ET' : 'RESUME'}
                  </button>
                  <button 
                    onClick={() => {
                      setPlayerStats(INITIAL_STATS);
                      setGameState(GameState.MENU);
                    }}
                    className="py-3 bg-red-600 text-white font-bold tracking-widest uppercase hover:bg-red-700 transition-colors"
                  >
                    {t.returnToMenu}
                  </button>
                </div>
              </div>
            )}

            {gameState === GameState.GAMEOVER && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-50">
                <motion.h1 
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-7xl font-bold text-red-600 mb-8 tracking-tighter"
                >
                  {t.defeated}
                </motion.h1>
                <button 
                  onClick={() => {
                    setPlayerStats(INITIAL_STATS);
                    setGameState(GameState.MENU);
                  }}
                  className="px-8 py-3 bg-red-600 hover:bg-red-700 transition-colors text-white uppercase tracking-widest font-bold"
                >
                  {t.returnToMenu}
                </button>
              </div>
            )}
          </motion.div>
        )}

        {gameState === GameState.LEVEL_UP && (
          <LevelUp 
            key="levelup"
            stats={playerStats}
            onComplete={resumeGame}
            language={language}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

