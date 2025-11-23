import React, { useRef } from 'react';
import { Section, Certificate } from '../types';
import { CertificateCard } from './CertificateCard';

interface SectionDisplayProps {
  section: Section;
  certificates: Certificate[];
  onDeleteCertificate: (id: string) => void;
  onDeleteSection: (id: string) => void;
}

export const SectionDisplay: React.FC<SectionDisplayProps> = ({
  section,
  certificates,
  onDeleteCertificate,
  onDeleteSection,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const scrollAmount = container.clientWidth; // Scroll one full view width
      const targetScroll = direction === 'left' 
        ? container.scrollLeft - scrollAmount 
        : container.scrollLeft + scrollAmount;
      
      container.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="mb-12 relative group/section">
      {/* Header Row */}
      <div className="flex items-center justify-between mb-4 border-b border-[#003b00] pb-2">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-[#00ff41] flex items-center">
            <span className="text-[#008800] mr-1">./</span>
            {section.name}
          </h2>
          <span className="text-xs text-[#005500] font-mono pt-1">
            ({certificates.length} files)
          </span>
        </div>
        
        <div className="flex items-center gap-4">
            {/* Navigation Controls */}
            {certificates.length > 0 && (
                <div className="flex gap-1">
                    <button 
                        onClick={() => handleScroll('left')}
                        className="px-3 py-1 border border-[#004400] text-[#00ff41] hover:bg-[#00ff41] hover:text-black transition-colors text-xs font-bold bg-[#001100]"
                        title="Slide Left"
                    >
                        [ &lt; ]
                    </button>
                    <button 
                        onClick={() => handleScroll('right')}
                        className="px-3 py-1 border border-[#004400] text-[#00ff41] hover:bg-[#00ff41] hover:text-black transition-colors text-xs font-bold bg-[#001100]"
                        title="Slide Right"
                    >
                        [ &gt; ]
                    </button>
                </div>
            )}

            <div className="h-4 w-px bg-[#003b00]"></div>

            <button
              onClick={() => onDeleteSection(section.id)}
              className="text-xs text-red-900 hover:text-red-500 hover:underline"
              title="Remove Directory"
            >
              rm -rf
            </button>
        </div>
      </div>

      {certificates.length === 0 ? (
        <div className="text-[#005500] text-sm italic p-4 border border-dashed border-[#002200]">
          {'>'} Directory is empty. Upload certificates to populate.
        </div>
      ) : (
        <div className="relative">
            {/* Carousel Container */}
            {/* We hide the scrollbar visually but keep functionality. Snap scrolling added for precision. */}
            <div 
                ref={scrollContainerRef}
                className="flex overflow-x-auto gap-6 pb-4 snap-x snap-mandatory scroll-smooth"
                style={{ 
                    scrollbarWidth: 'none',  /* Firefox */
                    msOverflowStyle: 'none'  /* IE and Edge */
                }}
            >
              {/* Webkit scrollbar hidden via inline style injection for this container only */}
              <style>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
              `}</style>
              
              {certificates.map((cert, idx) => (
                <div 
                    key={cert.id} 
                    className="scrollbar-hide w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] snap-start shrink-0"
                >
                    <CertificateCard
                        certificate={cert}
                        onDelete={onDeleteCertificate}
                        index={idx + 1}
                    />
                </div>
              ))}
            </div>
        </div>
      )}
    </div>
  );
};