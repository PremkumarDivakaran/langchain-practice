import React, { useState } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Alert,
  Divider,
  CircularProgress,
  Backdrop
} from '@mui/material';
import {
  FindInPage,
  CloudUpload,
  QuestionAnswer
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';

import { FileUploadZone } from '../components/FileUploadZone';
import { QuestionInput } from '../components/QuestionInput';
import { SearchResults } from '../components/SearchResults';
import { useDocumentSearch } from '../hooks/useDocumentSearch';

export const MultiDocumentSearch: React.FC = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [currentQuestion, setCurrentQuestion] = useState('');
  
  const {
    isLoading,
    result,
    error,
    uploadedFiles,
    addFiles,
    removeFile,
    clearFiles,
    searchDocuments,
    clearResults
  } = useDocumentSearch();

  const handleSearch = async (question: string) => {
    setCurrentQuestion(question);
    
    try {
      await searchDocuments(question);
      enqueueSnackbar('Search completed successfully!', { variant: 'success' });
    } catch (error) {
      enqueueSnackbar('Search failed. Please try again.', { variant: 'error' });
    }
  };

  const handleClearAll = () => {
    clearFiles();
    clearResults();
    setCurrentQuestion('');
    enqueueSnackbar('All data cleared', { variant: 'info' });
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Loading Backdrop */}
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={isLoading}
      >
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress color="inherit" size={60} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Processing documents...
          </Typography>
          <Typography variant="body2" sx={{ mt: 1, opacity: 0.8 }}>
            This may take a few moments
          </Typography>
        </Box>
      </Backdrop>

      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <FindInPage color="primary" sx={{ fontSize: 40 }} />
          Multi-Document QA Bot
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Upload multiple documents and ask questions to get comprehensive answers across all files
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Panel - File Upload */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper elevation={2} sx={{ p: 3, height: 'fit-content', position: 'sticky', top: 24 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CloudUpload color="primary" />
              Document Upload
            </Typography>
            
            <Divider sx={{ mb: 3 }} />
            
            <FileUploadZone
              uploadedFiles={uploadedFiles}
              onFilesAdded={addFiles}
              onFileRemove={removeFile}
              onClearAll={clearFiles}
              disabled={isLoading}
            />

            {uploadedFiles.length > 0 && (
              <>
                <Divider sx={{ my: 3 }} />
                
                <QuestionInput
                  onSearch={handleSearch}
                  disabled={isLoading || uploadedFiles.length === 0}
                  isLoading={isLoading}
                />
              </>
            )}
          </Paper>
        </Grid>

        {/* Right Panel - Results */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Box sx={{ position: 'sticky', top: 24 }}>
            {/* Error Display */}
            {error && (
              <Alert severity="error" sx={{ mb: 3 }} onClose={clearResults}>
                {error}
              </Alert>
            )}

            {/* Results */}
            {result ? (
              <SearchResults 
                result={result} 
                onClear={handleClearAll}
              />
            ) : uploadedFiles.length === 0 ? (
              /* Welcome State */
              <Paper elevation={1} sx={{ p: 4, textAlign: 'center', backgroundColor: 'grey.50' }}>
                <FindInPage sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
                <Typography variant="h6" gutterBottom color="text.secondary">
                  Welcome to Multi-Document Search
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Upload your documents to get started. You can upload PDF, DOCX, TXT, and CSV files.
                </Typography>
              </Paper>
            ) : (
              /* Upload Complete State */
              <Paper elevation={1} sx={{ p: 4, textAlign: 'center', backgroundColor: 'primary.50' }}>
                <QuestionAnswer sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom color="primary.main">
                  Documents Ready!
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Your documents have been uploaded successfully. Enter a question in the left panel to search across all uploaded files.
                </Typography>
                {currentQuestion && (
                  <Typography variant="body2" sx={{ mt: 2, fontStyle: 'italic' }}>
                    Last question: "{currentQuestion}"
                  </Typography>
                )}
              </Paper>
            )}
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
};
