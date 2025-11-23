import React, { useState, useEffect, useRef } from 'react';
import { Certificate } from '../types';

interface CertificateCardProps {
  certificate: Certificate;
  onDelete: (id: string) => void;
  index: number;
}

export const CertificateCard: React.FC<CertificateCardProps> = ({ certificate, onDelete, index }) => {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Handle PDF Blob creation
  useEffect(() => {
    let objectUrl: string | null = null;

    try {
      const base64Parts = certificate.fileData.split(',');
      let base64 = base64Parts.length > 1 ? base64Parts[1] : base64Parts[0];
      base64 = base64.replace(/\s/g, '');

      const binaryString = window.atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      const blob = new Blob([bytes], { type: 'application/pdf' });
      objectUrl = URL.createObjectURL(blob);
      setPdfUrl(objectUrl);
    } catch (err) {
      console.error("Error converting certificate data:", err);
      setPdfUrl(null); 
    }

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [certificate.fileData]);

  // Matrix Rain Animation Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas resolution
    const resizeCanvas = () => {
        if (canvas.parentElement) {
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
        }
    };
    resizeCanvas();

    const chars = '01';
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops: number[] = new Array(columns).fill(1);

    let animationId: number;

    const draw = () => {
      // Semi-transparent black background to create fade effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#003300'; // Dark green for matrix text
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars.charAt(Math.floor(Math.random() * chars.length));
        // Randomize color slightly for "glitch" feel
        ctx.fillStyle = Math.random() > 0.95 ? '#00ff41' : '#004400';
        
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
      animationId = requestAnimationFrame(draw);
    };

    draw();

    // Handle resize
    window.addEventListener('resize', resizeCanvas);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [isDescExpanded]); // Re-run if view changes

  const handleOpenInNewTab = () => {
     if (pdfUrl) {
         window.open(pdfUrl, '_blank');
     }
  };

  return (
    <div className="w-full border border-[#003b00] bg-[#000800] p-3 hover:border-[#00ff41] transition-all duration-300 group relative flex flex-col h-[420px]">
      
      {/* Top: Issuer and Metadata */}
      <div className="flex justify-between items-start mb-3 border-b border-[#002200] pb-2 shrink-0 relative">
        <div className="w-full overflow-hidden pr-6">
          <h3 className="font-bold text-[#ccffcc] text-base truncate block" title={certificate.issuer || 'Unknown Organization'}>
            {certificate.issuer || 'UNKNOWN_ORG'}
          </h3>
          <p className="text-[10px] text-[#00aa2b] font-mono uppercase tracking-wider truncate">
            ISSUED: {certificate.issueDate}
          </p>
        </div>
        <button
          onClick={() => onDelete(certificate.id)}
          className="absolute right-0 top-0 text-red-900 hover:text-red-500 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity"
          title="Remove"
        >
          [X]
        </button>
      </div>

      {/* Middle: Content Area */}
      <div className="flex-grow w-full bg-black relative overflow-hidden border border-[#002200] flex flex-col items-center justify-center group-card-content">
        
        {/* Description Overlay Mode */}
        {isDescExpanded ? (
          <div className="absolute inset-0 z-20 bg-[#001500] p-4 flex flex-col animate-in fade-in duration-200">
            <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar">
              <h4 className="text-[#00ff41] font-bold text-sm mb-2 border-b border-[#003300]">FULL DESCRIPTION</h4>
              <p className="text-[#ccffcc] text-sm leading-relaxed font-mono">
                {certificate.description}
              </p>
            </div>
            <button 
              onClick={() => setIsDescExpanded(false)}
              className="mt-3 w-full border border-[#00ff41] text-[#00ff41] py-2 text-xs font-bold hover:bg-[#00ff41] hover:text-black transition-colors text-center"
            >
              [ ^ COLLAPSE_VIEW ]
            </button>
          </div>
        ) : (
          /* Matrix Banner Mode (Replaces White Iframe) */
          <>
             {/* 1. Background Animation */}
             <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-60 pointer-events-none" />

             {/* 2. Central Placeholder Text */}
             <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                <h1 className="text-6xl text-[#00ff41] font-['VT323'] tracking-widest drop-shadow-[0_0_15px_rgba(0,255,65,0.5)] animate-pulse">
                    CERT_{index.toString().padStart(2, '0')}
                </h1>
                <div className="text-[10px] text-[#004400] mt-2 font-mono">SECURE_DOCUMENT_STORE</div>
             </div>
             
             {/* 3. Hover Layer for External Viewer */}
             <div className="absolute inset-0 z-20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/80 cursor-pointer backdrop-blur-[1px]">
                <button 
                  onClick={handleOpenInNewTab}
                  className="border border-[#00ff41] bg-[#002200] text-[#00ff41] px-6 py-3 text-xs font-bold hover:bg-[#00ff41] hover:text-black transition-colors shadow-[0_0_20px_rgba(0,255,0,0.4)] flex flex-col items-center gap-1"
                >
                  <span>OPEN EXTERNAL VIEWER</span>
                  <span className="text-[9px] opacity-70 font-normal">Click to load PDF</span>
                </button>
             </div>
          </>
        )}
      </div>

      {/* Bottom: Interactive Description Link */}
      <div className="mt-3 shrink-0">
        <div className="flex items-center justify-between w-full">
           <button 
             onClick={() => setIsDescExpanded(true)}
             className="text-xs text-[#00ff41] hover:text-[#ccffcc] underline decoration-dashed hover:decoration-solid truncate flex-1 text-left focus:outline-none pr-2"
             title="Click to expand description"
           >
             {certificate.description}
           </button>
           <span className="text-[10px] text-[#005500] font-mono shrink-0">ID:{certificate.id.slice(0,4)}</span>
        </div>
      </div>
    </div>
  );
};