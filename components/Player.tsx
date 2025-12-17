import React from 'react';

interface PlayerProps {
  x: number;
  y: number;
  width: number;
  height: number;
  facingRight: boolean;
  isJumping: boolean;
}

export const Player: React.FC<PlayerProps> = ({ x, y, width, height, facingRight, isJumping }) => {
  return (
    <div 
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: width,
        height: height,
        transform: `scaleX(${facingRight ? 1 : -1})`,
        transition: 'transform 0.1s',
        zIndex: 20
      }}
      className="pointer-events-none"
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" style={{ filter: 'drop-shadow(0px 5px 6px rgba(0,0,0,0.15))' }}>
        
        {/* Legs - Tiny rounded stubs at the bottom */}
        <g transform={isJumping ? "translate(0, -6)" : "translate(0,0)"} style={{ transition: 'transform 0.15s ease-out' }}>
           <ellipse cx="35" cy="88" rx="6" ry="7" fill="#FFFDF5" />
           <ellipse cx="65" cy="88" rx="6" ry="7" fill="#FFFDF5" />
           {/* Shadow on legs to give depth */}
           <ellipse cx="35" cy="88" rx="6" ry="7" fill="rgba(0,0,0,0.05)" clipPath="inset(50% 0 0 0)" />
           <ellipse cx="65" cy="88" rx="6" ry="7" fill="rgba(0,0,0,0.05)" clipPath="inset(50% 0 0 0)" />
        </g>

        {/* --- Main Wool Body --- */}
        {/* Created a tighter, rounder cloud shape */}
        <g fill="#FFFDF5">
           {/* Center Mass */}
           <ellipse cx="50" cy="52" rx="44" ry="38" />
           
           {/* Perimeter Bumps (Clockwise from top) */}
           <circle cx="50" cy="22" r="16" /> {/* Top */}
           <circle cx="72" cy="28" r="15" /> {/* Top Right */}
           <circle cx="88" cy="45" r="12" /> {/* Right Upper */}
           <circle cx="90" cy="60" r="12" /> {/* Right Lower */}
           <circle cx="75" cy="80" r="14" /> {/* Bottom Right */}
           <circle cx="50" cy="85" r="14" /> {/* Bottom */}
           <circle cx="25" cy="80" r="14" /> {/* Bottom Left */}
           <circle cx="10" cy="60" r="12" /> {/* Left Lower */}
           <circle cx="12" cy="45" r="12" /> {/* Left Upper */}
           <circle cx="28" cy="28" r="15" /> {/* Top Left */}
        </g>
        
        {/* --- Ears --- */}
        {/* Small pink ears sticking out from side wool */}
        <g transform="translate(0, 2)">
          {/* Left Ear */}
          <ellipse cx="12" cy="54" rx="8" ry="4" fill="#FFC4C4" transform="rotate(-15 12 54)" />
          {/* Right Ear */}
          <ellipse cx="88" cy="54" rx="8" ry="4" fill="#FFC4C4" transform="rotate(15 88 54)" />
        </g>

        {/* --- Horns --- */}
        {/* Black rounded cones, positioned slightly inward */}
        <path d="M26,34 Q20,22 28,18 Q36,22 34,34 Z" fill="#202020" transform="rotate(-15 30 30)" />
        <path d="M74,34 Q80,22 72,18 Q64,22 66,34 Z" fill="#202020" transform="rotate(15 70 30)" />
        {/* Horn Highlights */}
        <ellipse cx="28" cy="22" rx="2" ry="3" fill="white" opacity="0.2" transform="rotate(-15 28 22)" />
        <ellipse cx="72" cy="22" rx="2" ry="3" fill="white" opacity="0.2" transform="rotate(15 72 22)" />

        {/* --- Face Area --- */}
        {/* Soft Peach/Pinkish Squircle */}
        <rect x="28" y="38" width="44" height="36" rx="16" fill="#FFE0D6" />
        
        {/* --- Forehead Wool (Bangs) --- */}
        {/* The three distinct puffs over the forehead */}
        <g fill="#FFFDF5">
           <circle cx="50" cy="34" r="13" /> {/* Center Bang */}
           <circle cx="34" cy="38" r="11" /> {/* Left Bang */}
           <circle cx="66" cy="38" r="11" /> {/* Right Bang */}
        </g>
        
        {/* Shadow under bangs on face */}
        <path d="M34,40 Q50,44 66,40" stroke="#D6B8AD" strokeWidth="2" fill="none" opacity="0.2" />

        {/* --- Facial Features --- */}
        
        {/* Eyes - Wide set, small black ovals */}
        <g fill="#1A1A1A">
            <ellipse cx="38" cy="54" rx="3.5" ry="4.5" />
            <ellipse cx="62" cy="54" rx="3.5" ry="4.5" />
        </g>
        {/* Eye Highlights */}
        <g fill="white">
            <circle cx="39.5" cy="52.5" r="1.5" />
            <circle cx="63.5" cy="52.5" r="1.5" />
        </g>

        {/* Blush - Soft pink gradients/ovals */}
        <ellipse cx="30" cy="59" rx="6" ry="3.5" fill="#FF94A8" opacity="0.5" />
        <ellipse cx="70" cy="59" rx="6" ry="3.5" fill="#FF94A8" opacity="0.5" />
        {/* Blush lines (optional subtle detail) */}
        <path d="M28,59 L32,59" stroke="#FF708D" strokeWidth="1" opacity="0.5" strokeLinecap="round" />
        <path d="M68,59 L72,59" stroke="#FF708D" strokeWidth="1" opacity="0.5" strokeLinecap="round" />

        {/* Mouth - Small 'w' shape */}
        <path d="M47,60 Q50,63 53,60" fill="none" stroke="#5A4033" strokeWidth="2" strokeLinecap="round" />

        {/* --- Chin Wool Framing --- */}
        {/* Subtly covering bottom corners of face */}
        <g fill="#FFFDF5">
            <circle cx="30" cy="72" r="8" />
            <circle cx="70" cy="72" r="8" />
            <circle cx="50" cy="75" r="10" />
        </g>

      </svg>
    </div>
  );
};
