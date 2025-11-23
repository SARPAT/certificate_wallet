import React, { useState, useRef } from 'react';
import { Section, Certificate, ExtractionStatus } from '../types';
import { extractCertificateDetails } from '../services/geminiService';

interface CertificateUploaderProps {
  sections: Section[];
  onUpload: (cert: Certificate) => void;
  onCreateSection: (name: string) => void;
}

export const CertificateUploader: React.FC<CertificateUploaderProps> = ({
  sections,
  onUpload,
  onCreateSection,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [issuer, setIssuer] = useState('');
  const [description, setDescription] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [sectionId, setSectionId] = useState<string>(sections[0]?.id || '');
  const [newSectionName, setNewSectionName] = useState('');
  const [isCreatingSection, setIsCreatingSection] = useState(false);
  const [extractionStatus, setExtractionStatus] = useState<ExtractionStatus>(ExtractionStatus.IDLE);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setExtractionStatus(ExtractionStatus.IDLE);
    }
  };

  const handleMagicFill = async () => {
    if (!file) return;
    
    setExtractionStatus(ExtractionStatus.ANALYZING);
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      try {
        const result = await extractCertificateDetails(base64, file.type);
        setIssuer(result.issuer || '');
        setDescription(result.description);
        setIssueDate(result.issueDate);
        setExtractionStatus(ExtractionStatus.SUCCESS);
      } catch (error) {
        setExtractionStatus(ExtractionStatus.ERROR);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !description || !sectionId || !issuer) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      const newCert: Certificate = {
        id: crypto.randomUUID(),
        sectionId,
        fileData: base64,
        fileName: file.name,
        issuer,
        description,
        issueDate: issueDate || 'Unknown',
        createdAt: Date.now(),
      };
      onUpload(newCert);
      // Reset form
      setFile(null);
      setIssuer('');
      setDescription('');
      setIssueDate('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setExtractionStatus(ExtractionStatus.IDLE);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateSection = () => {
    if (newSectionName.trim()) {
      onCreateSection(newSectionName);
      setNewSectionName('');
      setIsCreatingSection(false);
    }
  };

  return (
    <div className="mb-8 border border-[#005500] bg-[#000c00] p-4 shadow-lg">
      <h3 className="text-lg font-bold mb-4 border-b border-[#003300] pb-2">
        {'>'} sudo upload_certificate
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* File Input */}
        <div>
          <label className="block text-sm mb-1 text-[#008800]">Target File (PDF):</label>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="w-full bg-[#001100] border border-[#004400] text-sm p-2 text-[#00cc00] focus:outline-none focus:border-[#00ff00]"
          />
        </div>

        {/* Magic Fill Button */}
        {file && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleMagicFill}
              disabled={extractionStatus === ExtractionStatus.ANALYZING}
              className={`text-xs px-3 py-1 border border-[#00ff41] hover:bg-[#00ff41] hover:text-black transition-colors flex items-center gap-2 ${extractionStatus === ExtractionStatus.ANALYZING ? 'animate-pulse opacity-50' : ''}`}
            >
              [{extractionStatus === ExtractionStatus.ANALYZING ? 'PROCESSING...' : 'AI_AUTO_EXTRACT'}]
            </button>
            {extractionStatus === ExtractionStatus.SUCCESS && <span className="text-xs text-green-400">Extraction Complete.</span>}
            {extractionStatus === ExtractionStatus.ERROR && <span className="text-xs text-red-500">Extraction Failed.</span>}
          </div>
        )}

        {/* Section Selection */}
        <div className="flex gap-2 items-end">
          <div className="flex-grow">
            <label className="block text-sm mb-1 text-[#008800]">Directory (Section):</label>
            <select
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              className="w-full bg-[#001100] border border-[#004400] text-sm p-2 text-[#00cc00] focus:outline-none focus:border-[#00ff00]"
            >
              {sections.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          
          {isCreatingSection ? (
             <div className="flex items-end gap-2">
               <input
                 type="text"
                 value={newSectionName}
                 onChange={(e) => setNewSectionName(e.target.value)}
                 placeholder="New dir name"
                 className="bg-[#001100] border border-[#004400] text-sm p-2 text-[#00cc00] w-32 focus:outline-none"
               />
               <button type="button" onClick={handleCreateSection} className="bg-[#003300] text-[#00ff41] px-2 py-2 text-sm hover:bg-[#005500] border border-[#004400]">OK</button>
               <button type="button" onClick={() => setIsCreatingSection(false)} className="text-red-500 px-2 py-2 text-sm">X</button>
             </div>
          ) : (
            <button 
              type="button" 
              onClick={() => setIsCreatingSection(true)}
              className="text-[#00ff41] border border-[#00ff41] px-3 py-2 text-xs hover:bg-[#00ff41] hover:text-black transition-colors h-[38px]"
            >
              + MKDIR
            </button>
          )}
        </div>

        {/* Issuer */}
        <div>
          <label className="block text-sm mb-1 text-[#008800]">Issuing Organization:</label>
          <input
            type="text"
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            placeholder="e.g. Microsoft, Harvard"
            className="w-full bg-[#001100] border border-[#004400] text-sm p-2 text-[#00cc00] focus:outline-none focus:border-[#00ff00]"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm mb-1 text-[#008800]">Description:</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Advanced React Certification"
            className="w-full bg-[#001100] border border-[#004400] text-sm p-2 text-[#00cc00] focus:outline-none focus:border-[#00ff00]"
          />
        </div>

        {/* Issue Date */}
        <div>
          <label className="block text-sm mb-1 text-[#008800]">Issue Date:</label>
          <input
            type="date"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            className="w-full bg-[#001100] border border-[#004400] text-sm p-2 text-[#00cc00] focus:outline-none focus:border-[#00ff00] [color-scheme:dark]"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={!file || !description || !sectionId || !issuer}
            className="w-full bg-[#00ff41] text-black font-bold py-2 hover:bg-[#00cc33] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            EXECUTE UPLOAD
          </button>
        </div>
      </form>
    </div>
  );
};