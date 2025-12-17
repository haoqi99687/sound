export const COLORS = {
  // Game Sky Palette (Existing)
  skyStart: '#8579ec', // Medium Purple (Top)
  skyEnd: '#9ff2fc',   // Light Cyan (Bottom)
  ground: '#F9EFC7',   // Cream Road
  groundAccent: '#98BDEA', // Soft Blue details/shadows
  
  // Start Screen Palette (Reference Image)
  startGradientTop: '#CDB7F7', // Soft Lavender
  startGradientMid: '#98BDEA', // Soft Blue
  startGradientBot: '#9ff2fc', // Mint Cyan
  startText: '#ACEADE',        // Updated Text Color to #ACEADE
  
  // Palette Variables for reference
  p_cyan: '#9ff2fc',
  p_lavender: '#cdb7f7',
  p_purple: '#8579ec',
  p_blue: '#98BDEA',
  p_white: '#EFF1F4',
  p_yellow: '#FFEC8F',
  p_lime: '#D8EF75',
  p_cream: '#F9EFC7',

  // Note Colors
  noteSolid: '#9ff2fc',     // The requested solid color (Non-glowing)
  
  block: 'rgba(255, 255, 255, 0)',
  blockActive: '#00C6FF', 
  uiText: '#FFFFFF',
  
  // Neon Accents (Mapped to new palette)
  neonBlue: '#9ff2fc',   
  neonPurple: '#cdb7f7', 
  neonGold: '#FFEC8F',   
  neonOrange: '#D8EF75', 
};

export const GAME_CONFIG = {
  gravity: 0.6,
  jumpForce: -16, 
  moveSpeed: 6,    
  friction: 0.85,
  groundHeight: 150,
};