import React, { useState, useEffect, useRef } from 'react';
import { Player } from './components/Player';
import { Block, FloatingNote, NOTE_PATHS } from './components/GameEntity';
import { VisualizerBackground } from './components/VisualizerBackground';
import { audioManager } from './utils/audio';
import { COLORS, GAME_CONFIG } from './constants';
import { Play, RotateCcw, Music, Sparkles, Volume2, Home } from 'lucide-react';

// --- Types ---
interface GameState {
  isPlaying: boolean;
  score: number;
  gameWon: boolean;
}

interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  isGrounded: boolean;
  facingRight: boolean;
}

interface BlockData {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  isHit: boolean;
  hasPrize: boolean;
  type: 'normal' | 'music';
}

interface Particle {
  id: number;
  x: number;
  y: number;
  life: number;
}

// --- Level Generation ---
const BLOCK_SIZE = 50;
const LEVEL_LENGTH = 6000;
const FINISH_LINE_X = LEVEL_LENGTH - 400;

const generateLevel = (groundY: number): BlockData[] => {
  const blocks: BlockData[] = [];
  const TOTAL_NOTES = 20;
  const START_X = 600; 
  const END_X = FINISH_LINE_X - 600; 
  const AREA_LENGTH = END_X - START_X;
  const spacing = AREA_LENGTH / TOTAL_NOTES;
  const heights = [100, 160, 210]; 

  for (let i = 0; i < TOTAL_NOTES; i++) {
      const baseX = START_X + (i * spacing);
      const randomOffset = (Math.random() - 0.5) * 100; 
      const x = baseX + randomOffset;
      const heightTier = heights[Math.floor(Math.random() * heights.length)];
      const y = groundY - heightTier - BLOCK_SIZE + (Math.random() * 20 - 10);

      blocks.push({
          id: i + 1,
          x: x,
          y: y,
          width: BLOCK_SIZE,
          height: BLOCK_SIZE,
          isHit: false,
          hasPrize: true,
          type: 'music'
      });
  }

  return blocks;
};

// Helper to calculate dimensions safely
const calculateDimensions = () => {
  if (typeof window === 'undefined') return { width: 1000, height: 600 };
  
  const aspect = 1.5; // 3:2 ratio
  let w = window.innerWidth;
  let h = w / aspect;
  
  if (h > window.innerHeight) {
    h = window.innerHeight;
    w = h * aspect;
  }
  return { width: w, height: h };
};

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState(calculateDimensions());
  
  useEffect(() => {
    const handleResize = () => {
      setDimensions(calculateDimensions());
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getGroundY = () => {
    const h = dimensions.height || 600; 
    return h - GAME_CONFIG.groundHeight + 30; 
  };

  const [gameState, setGameState] = useState<GameState>({ isPlaying: false, score: 0, gameWon: false });
  const [blocks, setBlocks] = useState<BlockData[]>([]); 
  const [particles, setParticles] = useState<Particle[]>([]);
  const [playingNoteId, setPlayingNoteId] = useState<number>(-1); 
  
  const playerRef = useRef<PlayerState>({
    x: 100,
    y: 0,
    vx: 0,
    vy: 0,
    isGrounded: false,
    facingRight: true
  });

  const cameraRef = useRef({ x: 0 });
  const keys = useRef<{ [key: string]: boolean }>({});
  const requestRef = useRef<number>(0);

  // Initialize game on mount/resize
  useEffect(() => {
    if (dimensions.height > 0) {
      // Don't auto-reset if already playing/won, just adjust visual dims?
      // Ideally we only reset on initial load.
      if (!gameState.isPlaying && !gameState.gameWon && blocks.length === 0) {
          resetGame(false); 
          audioManager.init();
      }
    }
  }, [dimensions.height]);

  const resetGame = (shouldPlay: boolean = true) => {
    const groundY = getGroundY();
    setGameState({ isPlaying: shouldPlay, score: 0, gameWon: false });
    setBlocks(generateLevel(groundY));
    setParticles([]);
    setPlayingNoteId(-1);
    
    playerRef.current = {
      x: 100,
      y: groundY - 60, 
      vx: 0,
      vy: 0,
      isGrounded: true,
      facingRight: true
    };
    cameraRef.current = { x: 0 };
    
    // Only init audio if we are actually starting to interact
    if (shouldPlay) {
      audioManager.init();
      // audioManager.startBGM(); // REMOVED BGM
    } else {
      // audioManager.stopBGM(); // REMOVED BGM
    }
  };

  const handlePlayMelody = () => {
    const collectedIds = blocks.filter(b => b.isHit).map(b => b.id);
    audioManager.playCollectedMelody(collectedIds, (noteId) => {
        setPlayingNoteId(noteId);
    });
  };

  const spawnParticle = (x: number, y: number) => {
    const newParticle = { id: Date.now() + Math.random(), x, y, life: 1.0 };
    setParticles(prev => [...prev, newParticle]);
  };

  const update = (time: number) => {
    if (!gameState.isPlaying || gameState.gameWon) return;

    const player = playerRef.current;
    const containerWidth = dimensions.width;
    const groundY = getGroundY();
    const playerSize = 50;

    // --- Physics ---
    if (keys.current['ArrowRight'] || keys.current['d']) {
      player.vx += 1;
      player.facingRight = true;
    } else if (keys.current['ArrowLeft'] || keys.current['a']) {
      player.vx -= 1;
      player.facingRight = false;
    } else {
      player.vx *= GAME_CONFIG.friction;
    }
    player.vx = Math.max(Math.min(player.vx, GAME_CONFIG.moveSpeed), -GAME_CONFIG.moveSpeed);
    if (Math.abs(player.vx) < 0.1) player.vx = 0;
    player.x += player.vx;

    if (player.x < 0) { player.x = 0; player.vx = 0; }
    
    if (player.x > FINISH_LINE_X && !gameState.gameWon) {
        setGameState(prev => ({ ...prev, gameWon: true, isPlaying: false }));
        audioManager.playWinSound();
        // audioManager.stopBGM(); // REMOVED BGM
        return; 
    }

    player.vy += GAME_CONFIG.gravity;
    player.y += player.vy;

    if (player.y + playerSize > groundY) {
      player.y = groundY - playerSize;
      player.vy = 0;
      player.isGrounded = true;
    } else {
      player.isGrounded = false;
    }

    let newBlocks = [...blocks];
    let scoreIncrement = 0;
    let hitBlockId = -1;

    for (let i = 0; i < newBlocks.length; i++) {
      const b = newBlocks[i];
      if (Math.abs(b.x - player.x) > 200) continue;

      if (
        !b.isHit && 
        player.x < b.x + b.width &&
        player.x + playerSize > b.x &&
        player.y < b.y + b.height &&
        player.y + playerSize > b.y
      ) {
          b.isHit = true;
          hitBlockId = b.id;
          scoreIncrement += 1;
          spawnParticle(b.x, b.y);
          audioManager.playNote(i);
      }
    }

    if (hitBlockId !== -1) {
        setBlocks(newBlocks);
        setGameState(prev => ({ ...prev, score: prev.score + scoreIncrement }));
    }

    const targetCamX = player.x - containerWidth / 3;
    cameraRef.current.x = Math.max(0, Math.min(targetCamX, LEVEL_LENGTH - containerWidth));

    setParticles(prev => prev.map(p => ({ ...p, life: p.life - 0.05 })).filter(p => p.life > 0));

    requestRef.current = requestAnimationFrame(() => update(time));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault();
      }

      keys.current[e.key] = true;
      if ([' ', 'ArrowUp', 'w'].includes(e.key)) {
        if (playerRef.current.isGrounded && gameState.isPlaying) {
           playerRef.current.vy = GAME_CONFIG.jumpForce;
           playerRef.current.isGrounded = false;
           audioManager.playJumpSound();
        }
      } else if (e.key === ' ' && !gameState.isPlaying && !gameState.gameWon) {
        resetGame(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => keys.current[e.key] = false;
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState.isPlaying, gameState.gameWon]);

  const [, setTick] = useState(0);
  useEffect(() => {
    if (gameState.isPlaying) {
        const loop = (time: number) => {
            update(time);
            setTick(t => t + 1);
        };
        requestRef.current = requestAnimationFrame(loop);
    } 
    else if (gameState.gameWon && playingNoteId !== -1) {
        const activeBlock = blocks.find(b => b.id === playingNoteId);
        if (activeBlock) {
             const targetCamX = activeBlock.x - dimensions.width / 2;
             const diff = targetCamX - cameraRef.current.x;
             if (Math.abs(diff) > 5) {
                cameraRef.current.x += diff * 0.1;
                setTick(t => t + 1); 
                requestRef.current = requestAnimationFrame(() => {});
             }
        }
    }
    return () => cancelAnimationFrame(requestRef.current!);
  }, [gameState.isPlaying, blocks, gameState.gameWon, dimensions, playingNoteId]);

  return (
    <div className="w-full h-screen bg-black flex items-center justify-center">
      {/* Defined Custom Keyframes for the Blink effect */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.1; transform: scale(0.6); }
          50% { opacity: 1; transform: scale(1.4); box-shadow: 0 0 6px 1px rgba(255, 255, 255, 0.9); }
        }
        @keyframes jitter {
          0% { transform: translate(0, 0); }
          25% { transform: translate(-2px, 2px); }
          50% { transform: translate(2px, -2px); }
          75% { transform: translate(-2px, -2px); }
          100% { transform: translate(0, 0); }
        }
        .hover-jitter:hover {
          animation: jitter 0.5s linear infinite;
        }
      `}</style>
      
      <div 
        ref={containerRef}
        className="relative overflow-hidden font-sans select-none shadow-2xl"
        style={{
          width: dimensions.width,
          height: dimensions.height,
          background: `linear-gradient(to bottom, ${COLORS.skyStart}, ${COLORS.skyEnd})`
        }}
      >
        <VisualizerBackground />

        {/* UI Layer */}
        {gameState.isPlaying && (
            <div className="absolute top-8 left-8 z-50 flex gap-4">
            <div className="bg-white/20 backdrop-blur-md px-6 py-2 rounded-full border border-white/50 text-xl font-bold flex items-center gap-2" style={{ color: '#fff' }}>
                <Music size={20} className="text-[#FFEC8F]" />
                {gameState.score}
            </div>
            </div>
        )}

        {/* Title Screen / Start Menu - High Z-Index, Direct Rendering */}
        {!gameState.isPlaying && !gameState.gameWon && (
          <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center">
            {/* Background Overlay - Updated to specific gradient based on image */}
            <div 
                className="absolute inset-0 opacity-100"
                style={{
                     background: `linear-gradient(135deg, ${COLORS.startGradientTop} 0%, ${COLORS.startGradientMid} 50%, ${COLORS.startGradientBot} 100%)`
                }}
            >
                {/* Optional noise or texture could be added here, sticking to clean gradient for now */}
            </div>

            {/* CD Container (Record Player Style) */}
            <div className="relative z-10 bg-white/10 backdrop-blur-md rounded-full border-[6px] border-white/30 shadow-[0_0_60px_rgba(255,255,255,0.2)] flex flex-col items-center justify-center text-center overflow-hidden aspect-square h-[min(90vh,650px)] w-[min(90vh,650px)]">
              
              {/* --- Spinning Background Effects (The CD Spinning) --- */}
              <div className="absolute inset-0 rounded-full animate-[spin_8s_linear_infinite]">
                  {/* Tracks / Grooves */}
                  <div className="absolute inset-0 rounded-full border-[80px] border-white/5 opacity-50"></div>
                  <div className="absolute inset-0 rounded-full opacity-30" 
                       style={{ background: 'repeating-radial-gradient(transparent 0, transparent 4px, rgba(255,255,255,0.1) 5px, transparent 6px)' }}>
                  </div>

                  {/* Shimmer / Bling Effect - Oil Sheen */}
                  <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,255,255,0.3)_60deg,transparent_120deg,rgba(255,255,255,0.3)_240deg,transparent_360deg)] opacity-40 mix-blend-overlay"></div>
                  
                  {/* Star River Effect (星河闪烁) - True Twinkle Animation */}
                  <div className="absolute inset-0 rounded-full">
                     {Array.from({ length: 80 }).map((_, i) => {
                         // Distribute stars in a band around the center (15% to 48% radius)
                         const r = 15 + Math.random() * 33; 
                         const theta = Math.random() * 2 * Math.PI;
                         
                         const x = 50 + r * Math.cos(theta);
                         const y = 50 + r * Math.sin(theta);
                         
                         // Varied sizes for depth
                         const size = Math.random() < 0.2 ? Math.random() * 2 + 1.5 : Math.random() * 1.5;
                         
                         // Varied duration for natural feeling
                         const duration = 0.8 + Math.random() * 1.5; // 0.8s to 2.3s
                         
                         // Negative delay ensures they are already twinkling at different phases on load
                         const delay = -(Math.random() * 2);
                         
                         return (
                             <div
                                key={i}
                                className="absolute bg-white rounded-full"
                                style={{
                                    top: `${y}%`,
                                    left: `${x}%`,
                                    width: `${size}px`,
                                    height: `${size}px`,
                                    animation: `twinkle ${duration}s ease-in-out infinite alternate`,
                                    animationDelay: `${delay}s`
                                }}
                             />
                         )
                     })}
                  </div>
              </div>

              {/* Central Hole Area (Static visual anchor) */}
              <div className="absolute w-[15%] h-[15%] rounded-full bg-[#8579ec]/20 backdrop-blur-xl border-4 border-white/20 z-0 shadow-inner"></div>

              {/* --- Static Content Wrapper (Text doesn't spin) --- */}
              <div className="relative z-20 flex flex-col items-center justify-center w-full h-full px-12 gap-6">

                <div className="text-center relative transform hover:scale-105 transition-transform duration-500">
                    <h1 className="text-6xl font-black text-white mb-2 drop-shadow-[0_4px_0_rgba(133,121,236,1)] tracking-tight hover-jitter hover:drop-shadow-[0_0_15px_#ACEADE] cursor-default transition-all">
                    此地此声
                    </h1>
                    {/* Subtitle with custom color and margin-top */}
                    <div 
                        className="flex items-center justify-center gap-3 font-bold tracking-[0.3em] text-lg uppercase mt-8 hover-jitter hover:drop-shadow-[0_0_8px_#ACEADE] cursor-default transition-all" 
                        style={{ color: COLORS.startText }}
                    >
                        <span className="w-8 h-[2px]" style={{ backgroundColor: COLORS.startText }}></span>
                        听细岗的声音
                        <span className="w-8 h-[2px]" style={{ backgroundColor: COLORS.startText }}></span>
                    </div>
                </div>

                <div className="bg-black/20 rounded-2xl p-4 w-full max-w-sm border border-white/10 backdrop-blur-sm">
                    <h3 className="text-white/80 text-xs font-bold uppercase tracking-widest mb-3 text-center">收集音符碎片</h3>
                    {/* Note Sequence: 𝄞 ♪ ♫ ♬ 𝄢 - Using custom color */}
                    <div className="flex justify-center items-center gap-4" style={{ color: COLORS.startText }}>
                        {['treble', 'eighth', 'beamed8', 'beamed16', 'bass'].map((key) => {
                            const path = NOTE_PATHS[key as keyof typeof NOTE_PATHS];
                            return (
                                <div 
                                    key={key} 
                                    className="w-10 h-10 flex items-center justify-center bg-white/10 rounded-full border border-white/10 shadow-sm hover-jitter hover:drop-shadow-[0_0_8px_#ACEADE] hover:scale-110 transition-all cursor-pointer"
                                >
                                    <svg width="24" height="24" viewBox="0 0 60 60" overflow="visible">
                                        <g transform="scale(0.8) translate(5,5)">
                                        {path}
                                        </g>
                                    </svg>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Control Hints */}
                <div className="flex gap-8 text-white/90 text-sm font-bold">
                    <div className="flex flex-col items-center gap-1 hover-jitter hover:drop-shadow-[0_0_8px_#ACEADE] transition-all cursor-default">
                        <div className="flex gap-2">
                            <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/30 flex items-center justify-center shadow-sm">←</div>
                            <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/30 flex items-center justify-center shadow-sm">→</div>
                        </div>
                        <span className="opacity-70 text-[10px] uppercase">Move</span>
                    </div>
                    <div className="flex flex-col items-center gap-1 hover-jitter hover:drop-shadow-[0_0_8px_#ACEADE] transition-all cursor-default">
                        <div className="h-10 px-6 rounded-lg bg-white/10 border border-white/30 flex items-center justify-center shadow-sm min-w-[80px]">SPACE</div>
                        <span className="opacity-70 text-[10px] uppercase">Jump</span>
                    </div>
                </div>

                <button 
                    onClick={() => resetGame(true)}
                    className="group relative px-10 py-3 bg-[#FFEC8F] text-[#8579ec] font-black text-xl rounded-full shadow-[0_4px_0_#d8c66a] hover:shadow-[0_0_20px_rgba(255,236,143,0.8)] hover:translate-y-[2px] active:shadow-none active:translate-y-[4px] transition-all flex items-center gap-2 overflow-hidden mt-2 hover-jitter"
                >
                    <Play className="fill-current group-hover:scale-110 transition-transform" size={24} />
                    <span>开始游戏</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Victory Screen */}
        {gameState.gameWon && (
          <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-[#98BDEA]/80 backdrop-blur-md animate-in fade-in duration-500">
            <div className="bg-white/90 p-12 rounded-[2rem] shadow-2xl text-center border-4 border-[#FFEC8F] transform animate-bounce-in max-w-md w-full mx-4">
              <div className="flex justify-center mb-6">
                  <Sparkles size={64} color="#FFEC8F" className="animate-spin-slow" />
              </div>
              <h1 className="text-5xl font-bold mb-2 text-[#8579ec] tracking-wider">旅程完成</h1>
              <p className="text-xl text-[#98BDEA] mb-6 font-medium">旋律已重构</p>
              
              <div className="bg-[#8579ec]/10 rounded-2xl p-6 mb-8 border border-[#8579ec]/20 flex flex-col items-center">
                  <p className="text-[#8579ec] text-xs uppercase tracking-widest font-bold mb-1">收集进度</p>
                  <p className="text-7xl font-black text-[#8579ec] drop-shadow-sm">{gameState.score} / 20</p>
              </div>

              <div className="flex flex-col gap-3 w-full">
                <button 
                  onClick={handlePlayMelody}
                  disabled={playingNoteId !== -1}
                  className="w-full py-4 rounded-full text-white font-bold text-xl flex justify-center items-center gap-3 transition-all hover:scale-105 active:scale-95 bg-[#cdb7f7] shadow-lg hover:shadow-xl hover:bg-[#b9a1e6] disabled:opacity-50 disabled:scale-100"
                >
                  <Volume2 size={24} className={playingNoteId !== -1 ? "animate-pulse" : ""} />
                  {playingNoteId !== -1 ? "播放中..." : "播放收集的旋律"}
                </button>

                <div className="flex gap-3">
                    <button 
                      onClick={() => resetGame(true)}
                      className="flex-1 py-4 rounded-full text-white font-bold text-lg flex justify-center items-center gap-2 transition-all hover:scale-105 active:scale-95 bg-[#8579ec] shadow-lg hover:shadow-xl hover:bg-[#7466d6]"
                    >
                      <RotateCcw size={20} />
                      Restart
                    </button>
                    
                    <button 
                      onClick={() => resetGame(false)}
                      className="flex-1 py-4 rounded-full text-[#8579ec] font-bold text-lg flex justify-center items-center gap-2 transition-all hover:scale-105 active:scale-95 bg-white border-2 border-[#8579ec] shadow-lg hover:bg-[#f0f0f0]"
                    >
                      <Home size={20} />
                      Main Menu
                    </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* World Container */}
        <div 
          className="absolute top-0 left-0 h-full will-change-transform"
          style={{ 
              width: `${LEVEL_LENGTH}px`,
              transform: `translate3d(${-cameraRef.current.x}px, 0, 0)`,
          }}
        >
          {/* THE ROAD */}
          <div 
              className="absolute bottom-0 left-0 w-full z-0"
              style={{ 
                  height: `${GAME_CONFIG.groundHeight}px`,
              }}
          >
               <div 
                 className="w-full h-[60%] absolute top-0 left-0"
                 style={{
                    backgroundColor: COLORS.p_cream,
                    boxShadow: `0 -4px 0 rgba(255,255,255,0.5)`,
                 }}
               >
                   <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.6) 0%, transparent 40%, rgba(255,255,255,0.1) 100%)' }}></div>
                   <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `linear-gradient(to right, ${COLORS.p_blue} 1px, transparent 1px)`, backgroundSize: '100px 100%' }}></div>
               </div>
               <div className="w-full h-[40%] absolute bottom-0 left-0" style={{ backgroundColor: '#EAE0B5' }}>
                    <div className="absolute inset-0 bg-black/5"></div>
                    <div className="w-full h-[4px]" style={{ backgroundColor: COLORS.p_blue }}></div>
               </div>
          </div>

          {(gameState.isPlaying || gameState.gameWon) && blocks.map(block => {
              const isPlaying = block.id === playingNoteId;
              const isInView = block.x > cameraRef.current.x - 100 && block.x < cameraRef.current.x + dimensions.width + 100;
              if (!isInView && !isPlaying) return null;
              return <Block key={block.id} {...block} isPlaying={isPlaying} />;
          })}

          {particles.map(p => (
              <FloatingNote key={p.id} {...p} opacity={p.life} />
          ))}
          
          <div 
              className="absolute bottom-[160px] z-0 flex flex-col items-center" 
              style={{ left: FINISH_LINE_X }}
          >
              <div className="relative group">
                  <div className="w-40 h-60 rounded-t-full border-8 border-[#FFEC8F] shadow-[0_0_40px_rgba(255,236,143,0.6)] flex justify-center items-end bg-white/20 backdrop-blur-sm">
                       <div className="w-full h-full animate-pulse bg-gradient-to-t from-[#FFEC8F]/30 to-transparent rounded-t-full"></div>
                  </div>
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 text-[#FFEC8F] font-black text-2xl tracking-[0.2em] animate-bounce shadow-sm">
                      GOAL
                  </div>
              </div>
          </div>

          {(gameState.isPlaying || gameState.gameWon) && (
              <Player 
                  x={playerRef.current.x} 
                  y={playerRef.current.y} 
                  width={50} 
                  height={50} 
                  facingRight={playerRef.current.facingRight}
                  isJumping={!playerRef.current.isGrounded}
              />
          )}
        </div>
      </div>
    </div>
  );
}