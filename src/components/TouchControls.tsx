import React, { useCallback } from 'react';

export default function TouchControls() {
  const triggerKey = useCallback((code: string, isDown: boolean) => {
    const eventType = isDown ? 'keydown' : 'keyup';
    window.dispatchEvent(new KeyboardEvent(eventType, { code }));
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none z-50 flex flex-col justify-end pb-8 px-4 lg:hidden">
      {/* Mobile Controls only visible on small screens */}
      
      <div className="flex justify-between items-end w-full">
        {/* Left Side: Movement D-Pad */}
        <div className="flex gap-4 pointer-events-auto">
          <button 
            onPointerDown={(e) => { e.preventDefault(); triggerKey('ArrowLeft', true); }}
            onPointerUp={(e) => { e.preventDefault(); triggerKey('ArrowLeft', false); }}
            onPointerOut={(e) => { e.preventDefault(); triggerKey('ArrowLeft', false); }}
            className="w-16 h-16 sm:w-20 sm:h-20 bg-black/40 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white/70 active:bg-blue-600/50 transition-colors"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button 
            onPointerDown={(e) => { e.preventDefault(); triggerKey('ArrowRight', true); }}
            onPointerUp={(e) => { e.preventDefault(); triggerKey('ArrowRight', false); }}
            onPointerOut={(e) => { e.preventDefault(); triggerKey('ArrowRight', false); }}
            className="w-16 h-16 sm:w-20 sm:h-20 bg-black/40 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white/70 active:bg-blue-600/50 transition-colors"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>

        {/* Right Side: Actions */}
        <div className="flex flex-col items-end gap-2 pointer-events-auto">
          <div className="flex gap-4 mb-2 pr-8">
            <button 
              onPointerDown={(e) => { e.preventDefault(); triggerKey('KeyQ', true); }}
              onPointerUp={(e) => { e.preventDefault(); triggerKey('KeyQ', false); }}
              onPointerOut={(e) => { e.preventDefault(); triggerKey('KeyQ', false); }}
              className="w-14 h-14 bg-black/40 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white/70 text-xs font-bold active:bg-cyan-600/50 transition-colors"
            >
              RNG
            </button>
            <button 
              onPointerDown={(e) => { e.preventDefault(); triggerKey('KeyF', true); }}
              onPointerUp={(e) => { e.preventDefault(); triggerKey('KeyF', false); }}
              onPointerOut={(e) => { e.preventDefault(); triggerKey('KeyF', false); }}
              className="w-16 h-16 bg-black/40 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white/70 text-xs font-bold active:bg-red-600/50 transition-colors"
            >
              ATK
            </button>
          </div>
          <div className="flex gap-4">
            <button 
              onPointerDown={(e) => { e.preventDefault(); triggerKey('ShiftLeft', true); }}
              onPointerUp={(e) => { e.preventDefault(); triggerKey('ShiftLeft', false); }}
              onPointerOut={(e) => { e.preventDefault(); triggerKey('ShiftLeft', false); }}
              className="w-14 h-14 bg-black/40 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white/70 text-xs font-bold active:bg-purple-600/50 transition-colors"
            >
              DSH
            </button>
            <button 
              onPointerDown={(e) => { e.preventDefault(); triggerKey('ArrowUp', true); }}
              onPointerUp={(e) => { e.preventDefault(); triggerKey('ArrowUp', false); }}
              onPointerOut={(e) => { e.preventDefault(); triggerKey('ArrowUp', false); }}
              className="w-16 h-16 sm:w-20 sm:h-20 bg-black/40 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white/70 text-xs font-bold active:bg-blue-600/50 transition-colors"
            >
              JUMP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
