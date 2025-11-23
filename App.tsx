import React, { useState, useEffect } from 'react';
import { TerminalLayout } from './components/TerminalLayout';
import { CertificateUploader } from './components/CertificateUploader';
import { SectionDisplay } from './components/SectionDisplay';
import { AuthModal } from './components/AuthModal';
import { Section, Certificate } from './types';

const INITIAL_SECTIONS: Section[] = [
  { id: '1', name: 'Academic_Certificates' },
  { id: '2', name: 'Webinars_Workshops' },
  { id: '3', name: 'Sports_Achievements' },
];

const App: React.FC = () => {
  // Initialize state from localStorage or defaults
  const [sections, setSections] = useState<Section[]>(() => {
    const saved = localStorage.getItem('arch_sections');
    return saved ? JSON.parse(saved) : INITIAL_SECTIONS;
  });

  const [certificates, setCertificates] = useState<Certificate[]>(() => {
    const saved = localStorage.getItem('arch_certificates');
    return saved ? JSON.parse(saved) : [];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [commandInput, setCommandInput] = useState('');
  const [cmdError, setCmdError] = useState('');

  // UI State for toggling uploader
  const [showUploader, setShowUploader] = useState(false);

  // Authentication & Session State
  const [sessionExpiry, setSessionExpiry] = useState<number | null>(null);
  
  // We use this state just to trigger re-renders for the countdown/status check
  const [, setTick] = useState(0);

  const [authRequest, setAuthRequest] = useState<{ 
    type: 'DELETE_SECTION' | 'DELETE_CERT' | 'SYSTEM_RESET' | 'ENABLE_UPLOAD'; 
    id?: string; 
    name?: string; 
  } | null>(null);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('arch_sections', JSON.stringify(sections));
  }, [sections]);

  useEffect(() => {
    localStorage.setItem('arch_certificates', JSON.stringify(certificates));
  }, [certificates]);

  // Clock to check session expiry every second for UI updates
  useEffect(() => {
    const timer = setInterval(() => {
      setTick(t => t + 1);
      // Optional: Automatically close uploader if session expires while open?
      // For now, we just let the status indicator update.
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Check session validity
  const isSessionActive = () => {
    return sessionExpiry !== null && Date.now() < sessionExpiry;
  };

  // Handlers
  const handleCreateSection = (name: string) => {
    const newSection: Section = {
      id: crypto.randomUUID(),
      name: name.replace(/\s+/g, '_'), // Enforce snake_case for terminal feel
    };
    setSections([...sections, newSection]);
  };

  // Initiates the auth flow for section deletion
  const handleDeleteSection = (id: string) => {
    const section = sections.find(s => s.id === id);
    setAuthRequest({ 
      type: 'DELETE_SECTION', 
      id, 
      name: section?.name 
    });
  };

  // Initiates the auth flow for certificate deletion
  const handleDeleteCertificate = (id: string) => {
    const cert = certificates.find(c => c.id === id);
    setAuthRequest({ 
      type: 'DELETE_CERT', 
      id,
      name: cert?.description 
    });
  };

  // Initiates the auth flow for system reset
  const handleSystemResetRequest = () => {
    setAuthRequest({
      type: 'SYSTEM_RESET',
      name: 'ALL_DATA'
    });
  };

  // Handle New Certificate Click with Auth Check
  const handleToggleUploader = () => {
    if (showUploader) {
      // Closing doesn't require auth
      setShowUploader(false);
      return;
    }

    // Opening requires checking the session
    if (isSessionActive()) {
      setShowUploader(true);
    } else {
      // Session expired or non-existent, ask for creds
      setAuthRequest({
        type: 'ENABLE_UPLOAD',
        name: 'UPLOAD_PRIVILEGES'
      });
    }
  };

  const handleUploadCertificate = (cert: Certificate) => {
    setCertificates([...certificates, cert]);
  };

  // Executed ONLY after successful authentication
  const executeAuthAction = (duration: number = 0) => {
    if (!authRequest) return;

    if (authRequest.type === 'ENABLE_UPLOAD') {
      setShowUploader(true);
      if (duration > 0) {
        // Set expiry based on current time + duration (ms)
        setSessionExpiry(Date.now() + duration);
      } else {
        // One-time access: expiry is essentially "now", or we treat null as "not persistent"
        // If duration is 0, we don't set sessionExpiry, meaning next click requires auth again.
        setSessionExpiry(null); 
      }
    } else if (authRequest.type === 'DELETE_SECTION' && authRequest.id) {
       setSections(sections.filter(s => s.id !== authRequest.id));
       setCertificates(certificates.filter(c => c.sectionId !== authRequest.id));
    } else if (authRequest.type === 'DELETE_CERT' && authRequest.id) {
       setCertificates(certificates.filter(c => c.id !== authRequest.id));
    } else if (authRequest.type === 'SYSTEM_RESET') {
       localStorage.clear();
       window.location.reload();
    }
    setAuthRequest(null);
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCmdError('');
    
    const trimmed = commandInput.trim();
    if (!trimmed) return;

    // Basic parsing for 'mkdir' command
    if (trimmed.toLowerCase().startsWith('mkdir ')) {
      const newName = trimmed.slice(6).trim();
      if (newName) {
        handleCreateSection(newName);
        setCommandInput('');
      } else {
        setCmdError("mkdir: missing operand");
      }
    } else {
      // nice touch: pretend it's a real shell
      const cmd = trimmed.split(' ')[0];
      setCmdError(`zsh: command not found: ${cmd}`);
    }
  };

  // Filter certificates based on search query
  const filteredCertificates = certificates.filter(cert => 
    cert.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cert.fileName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTimeRemaining = () => {
    if (!sessionExpiry) return '';
    const diff = Math.max(0, Math.floor((sessionExpiry - Date.now()) / 1000));
    const m = Math.floor(diff / 60);
    const s = diff % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <TerminalLayout>
      {/* Auth Modal */}
      <AuthModal 
        isOpen={!!authRequest}
        onClose={() => setAuthRequest(null)}
        onSuccess={executeAuthAction}
        targetName={authRequest?.name}
        showKeepAlive={authRequest?.type === 'ENABLE_UPLOAD'}
      />

      {/* Introduction / Header Text */}
      <div className="mb-6 font-mono flex justify-between items-start">
        <div>
          <p className="text-xl mb-2">Welcome to CertWallet v1.0.0</p>
          <p className="opacity-70 mb-4 text-sm max-w-2xl">
            A secure vault for digital credentials. Organize your certificates into dedicated directories.
            Use the integrated AI module to automatically parse document metadata.
          </p>
        </div>
        {isSessionActive() && (
            <div className="border border-[#00ff41] bg-[#002200] px-3 py-1 animate-pulse flex flex-col items-end">
                <div className="text-xs text-[#00ff41] font-bold">SECURE_SESSION: ACTIVE</div>
                <div className="text-[10px] text-[#00cc00]">TIMEOUT IN: {formatTimeRemaining()}</div>
            </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="flex items-center bg-[#001100] border border-[#003b00] p-3 shadow-[0_0_10px_rgba(0,50,0,0.2)] group focus-within:border-[#00ff41] transition-colors">
           <span className="text-[#00ff41] mr-3 font-bold shrink-0 select-none">user@arch:~$ grep -i</span>
           <input 
             type="text" 
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             placeholder="search_pattern"
             className="bg-transparent border-none text-[#ccffcc] w-full focus:outline-none font-mono placeholder-green-900"
             spellCheck={false}
           />
        </div>
      </div>

      {/* Control Panel */}
      <div className="mb-8 flex gap-4">
        <button
          onClick={handleToggleUploader}
          className={`px-4 py-2 border border-[#00ff41] text-sm font-bold transition-all ${
            showUploader ? 'bg-[#00ff41] text-black' : 'text-[#00ff41] hover:bg-[#002200]'
          }`}
        >
          {showUploader ? '[-] CLOSE_UPLOAD_PANEL' : '[+] NEW_CERTIFICATE'}
        </button>
        
        <button
           onClick={handleSystemResetRequest}
           className="px-4 py-2 border border-red-800 text-red-700 text-sm font-bold hover:bg-red-900/20 hover:text-red-500 transition-all"
        >
          [!] SYSTEM_RESET
        </button>
      </div>

      {/* Upload Form */}
      {showUploader && (
        <CertificateUploader
          sections={sections}
          onUpload={(cert) => {
            handleUploadCertificate(cert);
            // We keep the uploader open. 
            // If the user chose "One Time" access (duration 0), sessionExpiry is null.
            // However, they are currently looking at the form. 
            // If they close it and reopen, they will be prompted.
          }}
          onCreateSection={handleCreateSection}
        />
      )}

      {/* Sections List */}
      <div className="space-y-2">
        {sections.map((section) => {
          const sectionCerts = filteredCertificates.filter(c => c.sectionId === section.id);
          
          // If a search is active and the section has no matching certificates, hide it to reduce clutter
          if (searchQuery && sectionCerts.length === 0) return null;

          return (
            <SectionDisplay
              key={section.id}
              section={section}
              certificates={sectionCerts}
              onDeleteCertificate={handleDeleteCertificate}
              onDeleteSection={handleDeleteSection}
            />
          );
        })}

        {/* Empty state for search */}
        {searchQuery && filteredCertificates.length === 0 && (
             <div className="text-[#005500] p-4 border border-dashed border-[#002200] italic">
                {'>'} No matches found for pattern "{searchQuery}"...
             </div>
        )}

        {/* Empty state for initial load if no sections or certs exist (optional, covering base case) */}
        {!searchQuery && sections.length === 0 && (
             <div className="text-[#005500] p-4 border border-dashed border-[#002200] italic">
                {'>'} No directories found. Use 'mkdir' below to initialize structure.
             </div>
        )}
      </div>

      {/* Terminal Command Line for creating sections */}
      <div className="mt-0 mb-8 ml-1">
        <form onSubmit={handleCommandSubmit} className="bg-[#000800] border border-[#003b00] p-4 shadow-lg group hover:border-[#00ff41] transition-colors">
          <div className="flex items-center flex-wrap gap-2">
            <span className="text-[#00ff41] font-bold shrink-0 select-none">user@arch:~$</span>
            <input 
              type="text" 
              value={commandInput}
              onChange={(e) => {
                setCommandInput(e.target.value);
                setCmdError('');
              }}
              placeholder="mkdir new_section_name"
              className="bg-transparent border-none text-[#ccffcc] flex-grow focus:outline-none font-mono placeholder-[#004400]"
              spellCheck={false}
            />
          </div>
          {cmdError && (
             <div className="text-red-500 text-xs mt-2 font-mono pl-2">
               {cmdError}
             </div>
          )}
          {!cmdError && (
            <div className="text-[#004400] text-xs mt-2 font-mono pl-2 opacity-50 group-hover:opacity-100 transition-opacity">
              {'>'} Type 'mkdir section_name' and press Enter to create a new directory
            </div>
          )}
        </form>
      </div>

    </TerminalLayout>
  );
};

export default App;