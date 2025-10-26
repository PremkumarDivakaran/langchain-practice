import { useState, useCallback } from 'react';
import { AxiosProgressEvent } from 'axios';
import { DocumentSearchService } from '../services/documentSearch';
import { SearchState, UploadedFile, MultiFileUploadResult } from '../types/api';

export const useDocumentSearch = () => {
  const [state, setState] = useState<SearchState>({
    isLoading: false,
    result: null,
    error: null,
    uploadedFiles: []
  });

  const updateUploadedFiles = useCallback((files: UploadedFile[]) => {
    setState(prev => ({ ...prev, uploadedFiles: files }));
  }, []);

  const addFiles = useCallback((newFiles: File[]) => {
    const uploadedFiles: UploadedFile[] = newFiles.map(file => ({
      file,
      id: `${file.name}-${file.size}-${Date.now()}`,
      status: 'pending'
    }));

    setState(prev => ({
      ...prev,
      uploadedFiles: [...prev.uploadedFiles, ...uploadedFiles],
      error: null
    }));

    return uploadedFiles;
  }, []);

  const removeFile = useCallback((fileId: string) => {
    setState(prev => ({
      ...prev,
      uploadedFiles: prev.uploadedFiles.filter(f => f.id !== fileId)
    }));
  }, []);

  const clearFiles = useCallback(() => {
    setState(prev => ({
      ...prev,
      uploadedFiles: [],
      result: null,
      error: null
    }));
  }, []);

  const searchDocuments = useCallback(async (question: string) => {
    if (state.uploadedFiles.length === 0) {
      setState(prev => ({ ...prev, error: 'Please upload at least one document' }));
      return;
    }

    if (!question.trim()) {
      setState(prev => ({ ...prev, error: 'Please enter a question' }));
      return;
    }

    setState(prev => ({
      ...prev,
      isLoading: true,
      error: null,
      uploadedFiles: prev.uploadedFiles.map(f => ({ ...f, status: 'uploading' as const }))
    }));

    try {
      const files = state.uploadedFiles.map(uf => uf.file);
      
      const onUploadProgress = (progressEvent: AxiosProgressEvent) => {
        const progress = progressEvent.total
          ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
          : 0;
        
        setState(prev => ({
          ...prev,
          uploadedFiles: prev.uploadedFiles.map(f => ({
            ...f,
            progress,
            status: progress === 100 ? 'success' as const : 'uploading' as const
          }))
        }));
      };

      const result = await DocumentSearchService.searchDocuments(
        files,
        question,
        onUploadProgress
      );

      console.log('Search completed successfully:', result);

      setState(prev => ({
        ...prev,
        isLoading: false,
        result,
        uploadedFiles: prev.uploadedFiles.map(f => ({ ...f, status: 'success' as const }))
      }));

      return result;
    } catch (error) {
      console.error('Search failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
        uploadedFiles: prev.uploadedFiles.map(f => ({ ...f, status: 'error' as const }))
      }));

      // Don't re-throw the error here since we're handling it in the UI
      console.error('Final error state:', errorMessage);
    }
  }, [state.uploadedFiles]);

  const clearResults = useCallback(() => {
    setState(prev => ({
      ...prev,
      result: null,
      error: null
    }));
  }, []);

  return {
    ...state,
    addFiles,
    removeFile,
    clearFiles,
    searchDocuments,
    clearResults,
    updateUploadedFiles
  };
};
