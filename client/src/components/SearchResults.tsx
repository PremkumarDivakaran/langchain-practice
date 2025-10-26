import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Chip,
  Divider,
  Alert,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Psychology,
  Speed,
  CheckCircle,
  ErrorOutline,
  InsertDriveFile,
  ExpandMore,
  ContentCopy,
  Share
} from '@mui/icons-material';
import { MultiFileUploadResult } from '../types/api';

interface SearchResultsProps {
  result: MultiFileUploadResult;
  onClear?: () => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  result,
  onClear
}) => {
  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(result.output);
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const formatProcessingTime = (ms: number): string => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const getFileStatusColor = (success: boolean) => {
    return success ? 'success' : 'error';
  };

  const getFileStatusIcon = (success: boolean) => {
    return success ? <CheckCircle color="success" /> : <ErrorOutline color="error" />;
  };

  const getModelBadgeColor = (provider: string) => {
    switch (provider.toLowerCase()) {
      case 'openai':
        return 'primary';
      case 'anthropic':
        return 'secondary';
      case 'google':
        return 'info';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      {/* Header with metadata */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Psychology color="primary" />
            Search Results
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            <Chip
              icon={<Speed />}
              label={`${formatProcessingTime(result.processingTimeMs)}`}
              size="small"
              variant="outlined"
            />
            <Chip
              label={`${result.model} (${result.provider})`}
              size="small"
              color={getModelBadgeColor(result.provider) as any}
              variant="outlined"
            />
            <Chip
              label={`${result.promptType} mode`}
              size="small"
              variant="outlined"
            />
            <Chip
              label={`${result.successfulFiles}/${result.totalFiles} files`}
              size="small"
              color={result.successfulFiles === result.totalFiles ? 'success' : 'warning'}
              variant="outlined"
            />
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            size="small"
            startIcon={<ContentCopy />}
            onClick={handleCopyToClipboard}
            variant="outlined"
          >
            Copy
          </Button>
          {onClear && (
            <Button
              size="small"
              onClick={onClear}
              variant="outlined"
              color="error"
            >
              Clear
            </Button>
          )}
        </Box>
      </Box>

      {/* Main Answer */}
      <Paper elevation={3} sx={{ mb: 3 }}>
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom color="primary">
            Answer
          </Typography>
          <Typography
            variant="body1"
            sx={{
              lineHeight: 1.7,
              whiteSpace: 'pre-wrap',
              fontFamily: 'inherit'
            }}
          >
            {result.output}
          </Typography>
        </Box>
      </Paper>

      {/* Processing Summary */}
      <Accordion defaultExpanded={result.successfulFiles !== result.totalFiles}>
        <AccordionSummary
          expandIcon={<ExpandMore />}
          aria-controls="processing-summary-content"
          id="processing-summary-header"
        >
          <Typography variant="h6">
            Processing Summary
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          {/* Success/Error Summary */}
          {result.successfulFiles !== result.totalFiles && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {result.totalFiles - result.successfulFiles} of {result.totalFiles} files failed to process. 
              Results are based on {result.successfulFiles} successfully processed files.
            </Alert>
          )}

          {/* File Processing Details */}
          <Typography variant="subtitle1" gutterBottom>
            File Processing Details
          </Typography>
          
          <List dense>
            {result.filesProcessed.map((file, index) => (
              <ListItem key={index}>
                <ListItemIcon>
                  {getFileStatusIcon(file.success)}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2">
                        {file.originalName}
                      </Typography>
                      <Chip
                        label={file.fileType.toUpperCase()}
                        size="small"
                        variant="outlined"
                      />
                      <Typography variant="caption" color="text.secondary">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </Typography>
                    </Box>
                  }
                  secondary={
                    file.success ? (
                      <Typography variant="caption" color="success.main">
                        Processed successfully
                      </Typography>
                    ) : (
                      <Typography variant="caption" color="error.main">
                        Error: {file.error}
                      </Typography>
                    )
                  }
                />
              </ListItem>
            ))}
          </List>

          <Divider sx={{ my: 2 }} />

          {/* Performance Metrics */}
          <Typography variant="subtitle1" gutterBottom>
            Performance Metrics
          </Typography>
          
          <Card variant="outlined">
            <CardContent>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Total Processing Time
                  </Typography>
                  <Typography variant="h6">
                    {formatProcessingTime(result.processingTimeMs)}
                  </Typography>
                </Box>
                
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Files Processed
                  </Typography>
                  <Typography variant="h6">
                    {result.successfulFiles} / {result.totalFiles}
                  </Typography>
                </Box>
                
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    AI Model
                  </Typography>
                  <Typography variant="h6">
                    {result.model}
                  </Typography>
                </Box>
                
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Response Mode
                  </Typography>
                  <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>
                    {result.promptType}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
};
