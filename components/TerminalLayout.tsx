import React, { ReactNode } from 'react';
import { MatrixBackground } from './MatrixBackground';

interface TerminalLayoutProps {
  children: ReactNode;
}

export const TerminalLayout: React.FC<TerminalLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-black text-[#00ff41] font-mono p-4 selection:bg-[#003b00] selection:text-white relative overflow-hidden">
      {/* Global Background Animation */}
      <MatrixBackground />

      {/* Main Container with Glassmorphism/Transparency to show background */}
      {/* Changed bg opacity from /90 to /70 to make the background animation visible */}
      <div className="max-w-7xl mx-auto border-2 border-[#003b00] min-h-[95vh] relative shadow-[0_0_20px_rgba(0,255,0,0.1)] z-10 bg-[#050505]/70 backdrop-blur-[2px]">
        {/* Header Bar */}
        <div className="bg-[#001100]/80 border-b border-[#003b00] p-2 flex justify-between items-center text-sm select-none relative z-20">
          <div className="flex gap-2">
            <span className="w-3 h-3 rounded-full bg-red-900 opacity-50"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-900 opacity-50"></span>
            <span className="w-3 h-3 rounded-full bg-green-900 opacity-50"></span>
          </div>
          <div className="tracking-widest opacity-70 font-bold">user@archlinux:~</div>
          <div className="opacity-50">zsh</div>
        </div>

        {/* Main Content Area */}
        <div className="p-6 relative z-10">
          {children}
        </div>

        {/* Decorative Terminal Footer */}
        <div className="absolute bottom-2 left-4 text-xs opacity-30 pointer-events-none">
          STATUS: ONLINE | MEM: 16GB | UPTIME: 99.9%
        </div>
      </div>
    </div>
  );
};