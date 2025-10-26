// API Types matching your backend
export interface FileProcessingResult {
  filename: string;
  originalName: string;
  content: string;
  success: boolean;
  error?: string;
  fileType: string;
  size: number;
}

export interface MultiFileUploadResult {
  output: string;
  model: string;
  provider: string;
  promptType: string;
  filesProcessed: FileProcessingResult[];
  totalFiles: number;
  successfulFiles: number;
  processingTimeMs: number;
}

export interface SearchDocumentsRequest {
  documents: File[];
  question: string;
}

export interface ApiError {
  error: string;
}

// UI State Types
export interface UploadedFile {
  file: File;
  id: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress?: number;
}

export interface SearchState {
  isLoading: boolean;
  result: MultiFileUploadResult | null;
  error: string | null;
  uploadedFiles: UploadedFile[];
}
