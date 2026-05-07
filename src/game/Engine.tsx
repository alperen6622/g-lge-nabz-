import React, { useRef, useEffect, useState, useCallback } from 'react';
import { GameState, CameraMode, MapType, PlayerStats, AbilityType, Difficulty, GAME_WIDTH, GAME_HEIGHT } from '../types.ts';

interface GameEngineProps {
  gameState: GameState;
  cameraMode: CameraMode;
  mapType: MapType;
  playerStats: PlayerStats;
  difficulty: Difficulty;
  onGameOver: () => void;
  onLevelUp: (stats: PlayerStats) => void;
  onXpGain: (gain: number) => void;
}

// Internal Game Classes
class Vector {
  constructor(public x: number, public y: number) {}
}

class Entity {
  pos: Vector;
  vel: Vector;
  width: number;
  height: number;
  id: string;

  constructor(x: number, y: number, w: number, h: number) {
    this.pos = new Vector(x, y);
    this.vel = new Vector(0, 0);
    this.width = w;
    this.height = h;
    this.id = Math.random().toString(36).substr(2, 9);
  }

  update() {
    this.pos.x += this.vel.x;
    this.pos.y += this.vel.y;
  }
}

class Ninja extends Entity {
  hp: number;
  energy: number;
  isJumping: boolean = false;
  isWallRunning: boolean = false;
  dashCooldown: number = 0;
  level: number;
  
  // Animation frames
  frame: number = 0;
  state: 'idle' | 'run' | 'jump' | 'attack' | 'wall' = 'idle';

  constructor(x: number, y: number, stats: PlayerStats) {
    super(x, y, 40, 60);
    this.hp = stats.hp;
    this.energy = stats.energy;
    this.level = stats.level;
  }
}

class Trap extends Entity {
  type: 'spikes' | 'laser' | 'arrow';
  active: boolean = true;
  timer: number = 0;

  constructor(x: number, y: number, w: number, h: number, type: 'spikes' | 'laser' | 'arrow') {
    super(x, y, w, h);
    this.type = type;
  }
}

class Enemy extends Entity {
  type: 'fire' | 'ice' | 'shadow' | 'boss';
  hp: number;
  
  constructor(x: number, y: number, type: 'fire' | 'ice' | 'shadow' | 'boss', difficulty: Difficulty = Difficulty.MEDIUM) {
    super(x, y, 40, 60);
    this.type = type;
    const mult = difficulty === Difficulty.EASY ? 0.5 : difficulty === Difficulty.HARD ? 2 : 1;
    this.hp = (type === 'boss' ? 300 : type === 'ice' ? 40 : type === 'fire' ? 60 : 30) * mult;
    
    // Boss is bigger
    if (type === 'boss') {
      this.width = 80;
      this.height = 120;
    }
  }
}

class Projectile {
  pos: Vector;
  vel: Vector;
  isEnemy: boolean;
  type: 'shuriken' | 'energy';

  constructor(x: number, y: number, dirX: number, isEnemy: boolean, type: 'shuriken' | 'energy' = 'shuriken') {
    this.pos = new Vector(x, y);
    this.vel = new Vector(dirX * 12, 0); // speed
    this.isEnemy = isEnemy;
    this.type = type;
  }

  update() {
    this.pos.x += this.vel.x;
    this.pos.y += this.vel.y;
  }
}

class Particle {
  pos: Vector;
  vel: Vector;
  life: number;
  color: string;
  size: number;

  constructor(x: number, y: number, color: string) {
    this.pos = new Vector(x, y);
    this.vel = new Vector((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    this.life = 1.0;
    this.color = color;
    this.size = Math.random() * 4 + 2;
  }

  update() {
    this.pos.x += this.vel.x;
    this.pos.y += this.vel.y;
    this.life -= 0.02;
  }
}

export default function GameEngine({ 
  gameState, 
  cameraMode, 
  mapType, 
  playerStats, 
  difficulty,
  onGameOver,
  onLevelUp,
  onXpGain 
}: GameEngineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [debug, setDebug] = useState(false);
  
  // Game State Refs (not in React state for performance)
  const ninjaRef = useRef<Ninja>(new Ninja(100, 500, playerStats));
  const enemiesRef = useRef<Enemy[]>([]);
  const platformsRef = useRef<{x: number, y: number, w: number, h: number}[]>([]);
  const trapsRef = useRef<Trap[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const offsetRef = useRef(0);
  const timeRef = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});
  const lastFireTimeRef = useRef(0);
  const statsRef = useRef<PlayerStats>(playerStats);

  // Update statsRef whenever playerStats changes
  useEffect(() => {
    statsRef.current = playerStats;
  }, [playerStats]);

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => keysRef.current[e.code] = true;
    const handleKeyUp = (e: KeyboardEvent) => keysRef.current[e.code] = false;
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const initLevel = useCallback(() => {
    // Basic Layout Strategy
    platformsRef.current = [
      { x: 0, y: 650, w: 2000, h: 70 }, // Starting area
      { x: 2300, y: 650, w: 1000, h: 70 }, // Gap to jump
      { x: 400, y: 500, w: 200, h: 20 },
      { x: 700, y: 400, w: 200, h: 20 },
      { x: 1000, y: 250, w: 200, h: 200 }, // Wall run obstacle
    ];
    
    enemiesRef.current = [
      new Enemy(800, 340, 'fire', difficulty),
      new Enemy(1100, 190, 'shadow', difficulty),
      new Enemy(2500, 590, 'ice', difficulty),
      new Enemy(3500, 530, 'boss', difficulty),
    ];

    trapsRef.current = [
      new Trap(500, 630, 100, 20, 'spikes') // Spikes on the ground
    ];
  }, [difficulty]);

  useEffect(() => {
    initLevel();
  }, [initLevel]);

  useEffect(() => {
    if (gameState !== GameState.PLAYING) return;

    let animId: number;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    const gameLoop = () => {
      // 1. UPDATE LOGIC
      const ninja = ninjaRef.current;
      const keys = keysRef.current;
      const now = Date.now();
      const dirX = ninja.vel.x >= 0 ? 1 : -1;
      
      // Horizontal Movement
      if (keys['ArrowRight'] || keys['KeyD']) {
        ninja.vel.x = 8;
        ninja.state = 'run';
      } else if (keys['ArrowLeft'] || keys['KeyA']) {
        ninja.vel.x = -8;
        ninja.state = 'run';
      } else {
        ninja.vel.x *= 0.8;
        if (Math.abs(ninja.vel.x) < 0.1) ninja.state = 'idle';
      }

      // Jump
      if ((keys['ArrowUp'] || keys['KeyW'] || keys['Space']) && !ninja.isJumping) {
        ninja.vel.y = -15;
        ninja.isJumping = true;
        ninja.state = 'jump';
      }

      // Gravity & Physics
      if (!ninja.isWallRunning) {
        ninja.vel.y += 0.8;
      }
      ninja.update();

      // Combat Input: Melee
      if (keys['KeyF'] || keys['KeyE'] || keys['ControlLeft']) {
        ninja.state = 'attack';
        // Attack logic
        enemiesRef.current.forEach((enemy, index) => {
          const dist = Math.abs(ninja.pos.x - enemy.pos.x);
          if (dist < 80 && Math.abs(ninja.pos.y - enemy.pos.y) < 50) {
            enemy.hp -= 20;
            // Blood/Spark Particles
            for(let i=0; i<10; i++) particlesRef.current.push(new Particle(enemy.pos.x, enemy.pos.y, '#f00'));
            
            if (enemy.hp <= 0) {
               enemiesRef.current.splice(index, 1);
               onXpGain(enemy.type === 'boss' ? 250 : 35);
               // Level up check
               if (statsRef.current.xp + 35 >= statsRef.current.maxXp) {
                 onLevelUp({...statsRef.current, level: statsRef.current.level + 1, maxXp: statsRef.current.maxXp + 150});
               }
            }
          }
        });
      }
      
      // Combat Input: Ranged
      if (keys['KeyQ'] || keys['ShiftLeft']) {
         if (now - lastFireTimeRef.current > 300) { // basic cooldown
            projectilesRef.current.push(new Projectile(ninja.pos.x + ninja.width/2, ninja.pos.y + 20, dirX, false, statsRef.current.form === 'spirit' || statsRef.current.form === 'god' ? 'energy' : 'shuriken'));
            lastFireTimeRef.current = now;
         }
      }

      // Update Projectiles
      projectilesRef.current.forEach((proj, pIndex) => {
         proj.update();
         
         // Collision with enemies
         if (!proj.isEnemy) {
            enemiesRef.current.forEach((enemy, eIndex) => {
               if (proj.pos.x > enemy.pos.x && proj.pos.x < enemy.pos.x + enemy.width && Math.abs(proj.pos.y - enemy.pos.y) < enemy.height) {
                  enemy.hp -= proj.type === 'energy' ? 40 : 20;
                  projectilesRef.current.splice(pIndex, 1);
                  for(let i=0; i<5; i++) particlesRef.current.push(new Particle(proj.pos.x, proj.pos.y, '#fff'));
                  
                  if (enemy.hp <= 0) {
                     enemiesRef.current.splice(eIndex, 1);
                     onXpGain(enemy.type === 'boss' ? 250 : 35);
                     if (statsRef.current.xp + 35 >= statsRef.current.maxXp) {
                       onLevelUp({...statsRef.current, level: statsRef.current.level + 1, maxXp: statsRef.current.maxXp + 150});
                     }
                  }
               }
            });
         }
      });

      // Platform Collision & Wall Run
      ninja.isJumping = true;
      ninja.isWallRunning = false;
      platformsRef.current.forEach(p => {
        // Floor Collision
        if (
          ninja.pos.x < p.x + p.w &&
          ninja.pos.x + ninja.width > p.x &&
          ninja.pos.y + ninja.height > p.y &&
          ninja.pos.y + ninja.height < p.y + p.h &&
          ninja.vel.y >= 0
        ) {
          ninja.pos.y = p.y - ninja.height;
          ninja.vel.y = 0;
          ninja.isJumping = false;
        }

        // Wall Run Logic (Side collision)
        if (
          Math.abs(ninja.pos.y - p.y) < p.h &&
          ((ninja.pos.x + ninja.width > p.x && ninja.pos.x < p.x && ninja.vel.x > 0) ||
           (ninja.pos.x < p.x + p.w && ninja.pos.x + ninja.width > p.x + p.w && ninja.vel.x < 0))
        ) {
           if (ninja.isJumping && Math.abs(ninja.vel.x) > 2) {
             ninja.isWallRunning = true;
             ninja.vel.y = -2; // Sticky to wall, slide slowly up or down
             ninja.state = 'wall';
           }
        }
      });

      // Trap Logic
      trapsRef.current.forEach(t => {
        if (
          ninja.pos.x < t.pos.x + t.width &&
          ninja.pos.x + ninja.width > t.pos.x &&
          ninja.pos.y + ninja.height > t.pos.y &&
          ninja.pos.y + ninja.height < t.pos.y + t.height
        ) {
          // Trap hit
          ninja.vel.y = -10;
          ninja.vel.x = -10;
          for(let i=0; i<10; i++) particlesRef.current.push(new Particle(ninja.pos.x, ninja.pos.y, '#f00'));
          
          const dmgMult = difficulty === Difficulty.EASY ? 0.5 : difficulty === Difficulty.HARD ? 2 : 1;
          ninja.hp -= 10 * dmgMult;
        }
      });

      // Enemy Damage to Ninja
      enemiesRef.current.forEach(e => {
        const dist = Math.sqrt(Math.pow(ninja.pos.x - e.pos.x, 2) + Math.pow(ninja.pos.y - e.pos.y, 2));
        if (dist < 40) {
          // Take damage
          for(let i=0; i<5; i++) particlesRef.current.push(new Particle(ninja.pos.x, ninja.pos.y, '#2563eb'));
          ninja.vel.x = (ninja.pos.x - e.pos.x) * 0.5;
          ninja.vel.y = -5;
          
          const dmgMult = difficulty === Difficulty.EASY ? 0.5 : difficulty === Difficulty.HARD ? 2 : 1;
          ninja.hp -= (e.type === 'boss' ? 20 : 10) * dmgMult;
        }
      });

      // Check Death
      if (ninja.pos.y > GAME_HEIGHT + 200 || ninja.hp <= 0) {
        onGameOver();
      }

      // Camera Follow
      offsetRef.current = ninja.pos.x - 300;

      // Particles update
      particlesRef.current.forEach((p, i) => {
        p.update();
        if (p.life <= 0) particlesRef.current.splice(i, 1);
      });

      // Spawn more platforms/enemies as we move
      if (ninja.pos.x > platformsRef.current[platformsRef.current.length-1].x - 1000) {
        const lastP = platformsRef.current[platformsRef.current.length-1];
        platformsRef.current.push({
          x: lastP.x + 400 + Math.random() * 200,
          y: Math.max(200, Math.min(600, lastP.y + (Math.random() - 0.5) * 300)),
          w: 150 + Math.random() * 200,
          h: 20
        });
        
        if (Math.random() > 0.5) {
           enemiesRef.current.push(new Enemy(platformsRef.current[platformsRef.current.length-1].x + 50, platformsRef.current[platformsRef.current.length-1].y - 60, 'shadow', difficulty));
        }
      }

      // 2. DRAWING
      ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      
      // Draw Grid / Background Effect
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 1;
      for (let x = -offsetRef.current % 100; x < GAME_WIDTH; x += 100) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, GAME_HEIGHT);
        ctx.stroke();
      }

      // Draw Platforms
      ctx.fillStyle = '#0a0a0a';
      ctx.strokeStyle = mapType === MapType.NEON_ROOFTOPS ? '#2563eb' : '#dc2626';
      ctx.lineWidth = 2;
      platformsRef.current.forEach(p => {
        const drawX = p.x - offsetRef.current;
        if (drawX > -p.w && drawX < GAME_WIDTH) {
          ctx.fillRect(drawX, p.y, p.w, p.h);
          ctx.strokeRect(drawX, p.y, p.w, p.h);
          
          // Glow effect
          ctx.shadowBlur = 10;
          ctx.shadowColor = ctx.strokeStyle;
          ctx.strokeRect(drawX, p.y, p.w, 1);
          ctx.shadowBlur = 0;
        }
      });

      // Draw Particles
      particlesRef.current.forEach(p => {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.pos.x - offsetRef.current, p.pos.y, p.size, p.size);
        ctx.globalAlpha = 1.0;
      });

      // Draw Projectiles
      projectilesRef.current.forEach(proj => {
         const drawX = proj.pos.x - offsetRef.current;
         if (drawX > -100 && drawX < GAME_WIDTH) {
            if (proj.type === 'shuriken') {
               ctx.fillStyle = '#ccc';
               ctx.beginPath();
               ctx.arc(drawX, proj.pos.y, 5, 0, Math.PI * 2);
               ctx.fill();
            } else {
               ctx.fillStyle = '#06b6d4'; // energy color
               ctx.fillRect(drawX - 10, proj.pos.y - 3, 20, 6);
               ctx.shadowBlur = 10;
               ctx.shadowColor = '#06b6d4';
               ctx.fillStyle = '#fff';
               ctx.fillRect(drawX - 5, proj.pos.y - 2, 10, 4);
               ctx.shadowBlur = 0;
            }
         }
      });

      // Draw Traps
      ctx.fillStyle = '#666';
      trapsRef.current.forEach(t => {
        const drawX = t.pos.x - offsetRef.current;
        if (drawX > -t.width && drawX < GAME_WIDTH) {
          if (t.type === 'spikes') {
            // Draw triangles for spikes
            ctx.beginPath();
            for (let i = 0; i < t.width; i += 10) {
              ctx.moveTo(drawX + i, t.pos.y + t.height);
              ctx.lineTo(drawX + i + 5, t.pos.y);
              ctx.lineTo(drawX + i + 10, t.pos.y + t.height);
            }
            ctx.fill();
            ctx.strokeStyle = '#999';
            ctx.stroke();
          }
        }
      });

      // Draw Enemies
      enemiesRef.current.forEach(e => {
        const drawX = e.pos.x - offsetRef.current;
        if (drawX > -100 && drawX < GAME_WIDTH) {
          // Color based on type
          ctx.fillStyle = e.type === 'fire' ? '#dc2626' : e.type === 'ice' ? '#0ea5e9' : e.type === 'shadow' ? '#333' : '#a855f7';
          ctx.fillRect(drawX, e.pos.y, e.width, e.height);
          ctx.strokeStyle = '#fff';
          ctx.strokeRect(drawX, e.pos.y, e.width, e.height);
          
          if (e.type === 'boss') {
             ctx.fillStyle = '#fff';
             ctx.fillText('CLAN LEADER', drawX, e.pos.y - 10);
          } else {
             // Red Eyes
            ctx.fillStyle = '#f00';
            ctx.fillRect(drawX + 10, e.pos.y + 15, 5, 2);
            ctx.fillRect(drawX + 25, e.pos.y + 15, 5, 2);
          }
        }
      });

      // Draw Ninja
      const ninjaX = ninja.pos.x - offsetRef.current;
      
      // Perspective Shift Simulation
      if (cameraMode === CameraMode.FIRST_PERSON) {
         ctx.save();
         ctx.translate(GAME_WIDTH/2, GAME_HEIGHT/2);
         ctx.scale(1.5, 1.5);
         ctx.translate(-ninjaX - ninja.width/2, -ninja.pos.y - ninja.height/2);
      }

      // Shadow trail based on Form
      let trailColor = '#2563eb'; // blue for human
      if (statsRef.current.form === 'shadow') trailColor = '#a855f7'; // purple
      if (statsRef.current.form === 'spirit') trailColor = '#06b6d4'; // cyan
      if (statsRef.current.form === 'god') trailColor = '#eab308'; // yellow

      ctx.globalAlpha = 0.3;
      ctx.fillStyle = trailColor;
      ctx.fillRect(ninjaX - ninja.vel.x * 2, ninja.pos.y - ninja.vel.y, ninja.width, ninja.height);
      ctx.globalAlpha = 1.0;

      // Body (Black)
      ctx.fillStyle = '#000';
      ctx.fillRect(ninjaX, ninja.pos.y, ninja.width, ninja.height);
      ctx.strokeStyle = trailColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(ninjaX, ninja.pos.y, ninja.width, ninja.height);
      
      // Mask Color
      ctx.fillStyle = trailColor;
      ctx.fillRect(ninjaX + 5, ninja.pos.y + 10, ninja.width - 10, 15);
      
      // Eye slit
      ctx.fillStyle = '#fff';
      if (statsRef.current.form === 'god') ctx.fillStyle = '#000'; // reverse eyes for god form
      ctx.fillRect(ninjaX + 10, ninja.pos.y + 15, 5, 2);
      ctx.fillRect(ninjaX + 25, ninja.pos.y + 15, 5, 2);

      if (cameraMode === CameraMode.FIRST_PERSON) {
         ctx.restore();
      }

      timeRef.current += 1;
      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animId);
  }, [gameState, cameraMode, mapType, onGameOver]);

  return (
    <div ref={containerRef} className="w-full h-full bg-[#030303] flex items-center justify-center">
      <canvas 
        ref={canvasRef}
        width={GAME_WIDTH}
        height={GAME_HEIGHT}
        className="w-full h-auto max-h-screen object-contain shadow-2xl"
        style={{ filter: 'contrast(1.2) brightness(1.1)' }}
      />
      
      {/* Cinematic Overlays */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 w-full h-16 bg-gradient-to-b from-black to-transparent opacity-60" />
        <div className="absolute bottom-0 w-full h-16 bg-gradient-to-t from-black to-transparent opacity-60" />
        
        {/* Grain/Static effect placeholder */}
        <div className="absolute inset-0 opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] pointer-events-none" />
      </div>
    </div>
  );
}
