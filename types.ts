export interface Certificate {
  id: string;
  sectionId: string;
  fileData: string; // Base64 Data URL
  fileName: string;
  description: string;
  issuer: string; // New field for Organization/Institution
  issueDate: string;
  createdAt: number;
}

export interface Section {
  id: string;
  name: string;
}

export interface AppState {
  sections: Section[];
  certificates: Certificate[];
}

export enum ExtractionStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}