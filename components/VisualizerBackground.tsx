import React from 'react';
import { COLORS } from '../constants';

export const VisualizerBackground = () => {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {/* 1. Base Gradient: Dreamy Purple to Cyan */}
      <div 
        className="absolute inset-0 w-full h-full"
        style={{
            background: `linear-gradient(to bottom, ${COLORS.p_purple} 0%, ${COLORS.p_lavender} 60%, ${COLORS.p_cyan} 100%)`
        }}
      ></div>
      
      {/* 2. Soft Clouds / Aura Layer */}
      <div className="absolute inset-0 opacity-60 mix-blend-screen">
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-[#9ff2fc] blur-[100px] animate-pulse" style={{ animationDuration: '8s' }}></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[70%] h-[70%] rounded-full bg-[#cdb7f7] blur-[120px] animate-pulse" style={{ animationDuration: '10s' }}></div>
      </div>

      {/* 3. Sparkling Stars (Softer) */}
      <svg className="absolute inset-0 w-full h-full opacity-70">
        {Array.from({ length: 80 }).map((_, i) => (
          <circle
            key={i}
            cx={`${Math.random() * 100}%`}
            cy={`${Math.random() * 60}%`} 
            r={Math.random() * 2 + 1}
            fill="#EFF1F4"
            opacity={Math.random()}
            className="animate-pulse"
            style={{ animationDuration: `${Math.random() * 3 + 2}s` }}
          />
        ))}
      </svg>

      {/* 4. Dreamy Musical Elements */}
      <div className="absolute inset-0 w-full h-full mix-blend-overlay opacity-60">
         <svg viewBox="0 0 1200 800" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
                <linearGradient id="stave-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#EFF1F4" stopOpacity="0" />
                    <stop offset="50%" stopColor="#EFF1F4" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#EFF1F4" stopOpacity="0" />
                </linearGradient>
            </defs>
            
            {/* Flowing Staves in Background - Now 5 lines for a full staff */}
            <path 
                d="M-100,200 Q300,400 600,300 T1300,400"
                fill="none" 
                stroke="url(#stave-grad)" 
                strokeWidth="2"
            />
            <path 
                d="M-100,220 Q300,420 600,320 T1300,420"
                fill="none" 
                stroke="url(#stave-grad)" 
                strokeWidth="2"
            />
            <path 
                d="M-100,240 Q300,440 600,340 T1300,440"
                fill="none" 
                stroke="url(#stave-grad)" 
                strokeWidth="2"
            />
            <path 
                d="M-100,260 Q300,460 600,360 T1300,460"
                fill="none" 
                stroke="url(#stave-grad)" 
                strokeWidth="2"
            />
            <path 
                d="M-100,280 Q300,480 600,380 T1300,480"
                fill="none" 
                stroke="url(#stave-grad)" 
                strokeWidth="2"
            />

            {/* Large Soft Guitar Silhouette */}
            <g transform="translate(850, 100) rotate(-15) scale(1.2)" opacity="0.3">
                 <path 
                    d="M60,0 C10,0 -10,60 10,100 C20,130 50,150 40,180 C30,210 10,250 10,320 C10,420 80,480 150,480 C220,480 290,420 290,320 C290,250 270,210 260,180 C250,150 280,130 290,100 C310,60 290,0 240,0 L60,0 Z" 
                    fill="white" 
                 />
                 <circle cx="150" cy="320" r="40" fill="#8579ec" />
            </g>
         </svg>
      </div>
    </div>
  );
};