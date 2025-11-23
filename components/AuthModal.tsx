import React, { useState } from 'react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (sessionDuration?: number) => void;
  targetName?: string;
  showKeepAlive?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, 
  onClose, 
  onSuccess, 
  targetName,
  showKeepAlive = false
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [duration, setDuration] = useState<string>('0'); // Default 0 = one time
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Hardcoded credentials as requested
    if (username === 'saransh_patel' && password === '#Certificate_021') {
      onSuccess(parseInt(duration));
      // Reset and close handled by parent/effect usually, but good practice to clear
      setUsername('');
      setPassword('');
      setError('');
      setDuration('0');
    } else {
      setError('ACCESS DENIED: Invalid credentials');
      setPassword('');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm font-mono p-4">
      <div className="w-full max-w-md border-2 border-red-600 bg-[#0a0000] p-6 shadow-[0_0_50px_rgba(255,0,0,0.2)] relative overflow-hidden">
        {/* Scanlines for the modal */}
        <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px]"></div>
        
        <div className="relative z-10">
          <h2 className="text-red-500 font-bold text-xl mb-2 flex items-center gap-2">
            <span className="animate-pulse">⚠️</span> SECURITY OVERRIDE
          </h2>
          <div className="h-px bg-red-900 mb-4"></div>
          
          <p className="text-red-400 mb-6 text-sm">
            AUTHORIZATION REQUIRED FOR ACTION
            <br />
            Target: <span className="text-white font-bold">"{targetName || 'UNKNOWN'}"</span>
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-red-700 text-xs mb-1 tracking-widest">USERNAME</label>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError('');
                }}
                className="w-full bg-[#1a0000] border border-red-900 text-red-500 p-2 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 placeholder-red-900/50"
                placeholder="Enter username"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-red-700 text-xs mb-1 tracking-widest">PASSWORD</label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className="w-full bg-[#1a0000] border border-red-900 text-red-500 p-2 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 placeholder-red-900/50"
                placeholder="Enter password"
              />
            </div>

            {showKeepAlive && (
              <div>
                <label className="block text-red-700 text-xs mb-1 tracking-widest">SESSION DURATION</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full bg-[#1a0000] border border-red-900 text-red-500 p-2 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                >
                  <option value="0">ONE_TIME_ACCESS (Request Only)</option>
                  <option value="300000">KEEP_ALIVE: 5 MINUTES</option>
                  <option value="600000">KEEP_ALIVE: 10 MINUTES</option>
                  <option value="900000">KEEP_ALIVE: 15 MINUTES</option>
                  <option value="1800000">KEEP_ALIVE: 30 MINUTES</option>
                  <option value="3600000">KEEP_ALIVE: 1 HOUR</option>
                </select>
              </div>
            )}

            {error && (
              <div className="text-red-500 font-bold text-center text-xs border border-red-900 bg-red-900/20 p-2 animate-pulse">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border border-red-900 text-red-700 py-2 text-sm hover:bg-red-900/20 hover:text-red-500 transition-colors"
              >
                ABORT
              </button>
              <button
                type="submit"
                className="flex-1 bg-red-900/30 border border-red-600 text-red-500 py-2 text-sm font-bold hover:bg-red-600 hover:text-black transition-all shadow-[0_0_10px_rgba(255,0,0,0.2)]"
              >
                AUTHENTICATE
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};