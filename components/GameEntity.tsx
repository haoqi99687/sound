import React from 'react';
import { COLORS } from '../constants';

interface BlockProps {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  isHit: boolean;
  type: 'normal' | 'music';
  isPlaying?: boolean; // New prop for visualizer state
}

export const NOTE_COLOR = COLORS.noteSolid; // #9ff2fc

// SVG Paths modified to use "currentColor" instead of hardcoded NOTE_COLOR
// This allows the parent container to control the color (e.g. #7AB4F9 on Start Screen)
export const NOTE_PATHS = {
  treble: ( // 𝄞
    <g transform="translate(15, 5) scale(0.9)">
       <path d="M14,40 C8,38 5,30 10,24 C14,19 22,20 20,10 C19,5 16,5 15,8 C13,11 15,15 13,15 C11,15 11,12 12,9 C14,2 22,0 26,6 C29,11 27,18 24,23 C21,28 15,28 15,35 C15,40 22,40 24,30 L26,30 L26,45 C26,52 22,55 18,53 C14,51 14,48 16,48" 
             fill="currentColor" stroke="none" />
       <path d="M26,30 L26,-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  bass: ( // 𝄢
    <g transform="translate(15, 10)">
       <path d="M10,10 C10,5 15,0 20,0 C30,0 35,10 35,20 C35,35 20,40 10,35" 
             fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
       <circle cx="10" cy="10" r="5" fill="currentColor" />
       <circle cx="42" cy="10" r="3" fill="currentColor" />
       <circle cx="42" cy="20" r="3" fill="currentColor" />
    </g>
  ),
  quarter: ( // ♩
    <g transform="translate(20, 10)">
       <ellipse cx="10" cy="35" rx="10" ry="8" fill="currentColor" transform="rotate(-15 10 35)" />
       <path d="M18,35 L18,-5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  eighth: ( // ♪
    <g transform="translate(20, 10)">
       <ellipse cx="10" cy="35" rx="10" ry="8" fill="currentColor" transform="rotate(-15 10 35)" />
       <path d="M18,35 L18,-5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
       {/* Flag */}
       <path d="M18,-5 Q30,5 30,15" stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none" />
    </g>
  ),
  beamed8: ( // ♫
    <g transform="translate(5, 10)">
       <ellipse cx="10" cy="35" rx="9" ry="7" fill="currentColor" transform="rotate(-15 10 35)" />
       <ellipse cx="40" cy="30" rx="9" ry="7" fill="currentColor" transform="rotate(-15 40 30)" />
       <path d="M18,35 L18,5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
       <path d="M48,30 L48,0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
       {/* Single Beam */}
       <path d="M18,5 L48,0 L48,8 L18,13 Z" fill="currentColor" />
    </g>
  ),
  beamed16: ( // ♬
    <g transform="translate(5, 10)">
       <ellipse cx="10" cy="35" rx="9" ry="7" fill="currentColor" transform="rotate(-15 10 35)" />
       <ellipse cx="40" cy="30" rx="9" ry="7" fill="currentColor" transform="rotate(-15 40 30)" />
       <path d="M18,35 L18,5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
       <path d="M48,30 L48,0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
       {/* Top Beam */}
       <path d="M18,5 L48,0 L48,6 L18,11 Z" fill="currentColor" />
       {/* Bottom Beam */}
       <path d="M18,15 L48,10 L48,16 L18,21 Z" fill="currentColor" />
    </g>
  )
};

const NOTE_KEYS = Object.keys(NOTE_PATHS) as Array<keyof typeof NOTE_PATHS>;

export const Block: React.FC<BlockProps> = ({ id, x, y, width, height, isHit, type, isPlaying }) => {
  // Deterministic random selection based on ID
  const randomIndex = (id * 13) % NOTE_KEYS.length;
  const noteType = NOTE_KEYS[randomIndex];
  const NoteSVG = NOTE_PATHS[noteType];

  // Visual state: 
  // 1. Not Hit: Normal opacity, normal scale
  // 2. Hit (during game): Fade out
  // 3. Hit & Playing (Victory sequence): Fade back IN, Glow, Scale Pulse

  const opacity = isPlaying ? 1 : (isHit ? 0.1 : 1);
  const scale = isPlaying ? 1.5 : (isHit ? 1.5 : 1); // Hit scales up to vanish, Playing scales up to show
  const filter = isPlaying ? `drop-shadow(0 0 15px ${COLORS.noteSolid})` : 'none';

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: width,
        height: height,
        transform: `scale(${scale})`,
        opacity: opacity,
        filter: filter,
        color: NOTE_COLOR, // Explicitly set color here so 'currentColor' in SVG uses NOTE_COLOR by default in game
        transition: 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.3s ease-in-out, filter 0.2s',
        pointerEvents: 'none', 
        zIndex: isPlaying ? 100 : 10,
      }}
      className="flex items-center justify-center"
    >
        <div className="relative w-full h-full flex items-center justify-center">
            <svg width="60" height="60" viewBox="0 0 60 60" overflow="visible">
                {NoteSVG}
            </svg>
            
            {/* Ping animation when collected */}
            {isHit && !isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                     <div 
                        className="absolute w-full h-full rounded-full border-4 opacity-0 animate-[ping_0.4s_ease-out]"
                        style={{ borderColor: NOTE_COLOR }}
                     ></div>
                </div>
            )}
            
            {/* Intense glow ring when Playing back melody */}
            {isPlaying && (
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                     <div 
                        className="absolute w-[150%] h-[150%] rounded-full bg-white/20 animate-pulse"
                        style={{ boxShadow: `0 0 20px ${COLORS.noteSolid}` }}
                     ></div>
                </div>
            )}
        </div>
    </div>
  );
};

// Floating Note Particle
interface NoteProps {
  x: number;
  y: number;
  opacity: number;
}

export const FloatingNote: React.FC<NoteProps> = ({ x, y, opacity }) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: x + 10, 
        top: y - 30,
        opacity: opacity,
        transform: `translateY(${-80 * (1 - opacity)}px) scale(${1 + (1-opacity)}) rotate(${Math.random() * 20}deg)`,
        color: COLORS.noteSolid,
        zIndex: 50,
      }}
      className="font-bold text-3xl pointer-events-none select-none"
    >
      ♪
    </div>
  );
};