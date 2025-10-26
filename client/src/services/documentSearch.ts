import axios, { AxiosProgressEvent } from 'axios';
import { MultiFileUploadResult, ApiError } from '../types/api';

// Configure axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8787',
  timeout: 300000, // 5 minutes timeout for large file uploads
  withCredentials: false,
});

// Add request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    console.log('Request config:', config);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export class DocumentSearchService {
  /**
   * Search across multiple documents
   * @param files Array of files to upload
   * @param question Question to ask about the documents
   * @param onUploadProgress Optional callback for upload progress
   * @returns Promise with the search results
   */
  static async searchDocuments(
    files: File[],
    question: string,
    onUploadProgress?: (progressEvent: AxiosProgressEvent) => void
  ): Promise<MultiFileUploadResult> {
    try {
      // Validate inputs
      if (!files || files.length === 0) {
        throw new Error('At least one document is required');
      }

      if (!question || question.trim().length === 0) {
        throw new Error('Question is required');
      }

      // Create FormData
      const formData = new FormData();
      
      // Add files with proper field names
      files.forEach((file) => {
        formData.append('documents', file);
      });
      
      // Add question
      formData.append('question', question.trim());

      console.log(`Uploading ${files.length} files with question: "${question}"`);
      console.log('API Base URL:', api.defaults.baseURL);
      console.log('Files to upload:', files.map(f => `${f.name} (${f.size} bytes)`));

      // Make API call
      const response = await api.post<MultiFileUploadResult>(
        '/search/documents',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress,
        }
      );

      return response.data;
    } catch (error) {
      console.error('Document search error:', error);
      
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        throw new Error(apiError?.error || error.message);
      }
      
      throw error;
    }
  }

  /**
   * Check API health
   */
  static async checkHealth(): Promise<any> {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  }
}

export default DocumentSearchService;
