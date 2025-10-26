import React, { useCallback, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  LinearProgress,
  Chip,
  Alert
} from '@mui/material';
import {
  CloudUpload,
  Delete,
  InsertDriveFile,
  CheckCircle,
  Error as ErrorIcon
} from '@mui/icons-material';
import { UploadedFile } from '../types/api';

interface FileUploadZoneProps {
  uploadedFiles: UploadedFile[];
  onFilesAdded: (files: File[]) => void;
  onFileRemove: (fileId: string) => void;
  onClearAll: () => void;
  disabled?: boolean;
}

const ACCEPTED_FILE_TYPES = ['.pdf', '.docx', '.txt', '.csv'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  uploadedFiles,
  onFilesAdded,
  onFileRemove,
  onClearAll,
  disabled = false
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFiles = (files: File[]): { valid: File[]; errors: string[] } => {
    const valid: File[] = [];
    const errors: string[] = [];

    files.forEach(file => {
      // Check file type
      const extension = `.${file.name.split('.').pop()?.toLowerCase()}`;
      if (!ACCEPTED_FILE_TYPES.includes(extension)) {
        errors.push(`${file.name}: Unsupported file type. Allowed: ${ACCEPTED_FILE_TYPES.join(', ')}`);
        return;
      }

      // Check file size
      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name}: File too large. Maximum size: 10MB`);
        return;
      }

      // Check for duplicates
      const isDuplicate = uploadedFiles.some(uf => 
        uf.file.name === file.name && uf.file.size === file.size
      );
      if (isDuplicate) {
        errors.push(`${file.name}: File already uploaded`);
        return;
      }

      valid.push(file);
    });

    return { valid, errors };
  };

  const handleFiles = useCallback((files: FileList | File[]) => {
    setError(null);
    
    const fileArray = Array.from(files);
    const { valid, errors } = validateFiles(fileArray);

    if (errors.length > 0) {
      setError(errors.join('. '));
    }

    if (valid.length > 0) {
      onFilesAdded(valid);
    }
  }, [uploadedFiles, onFilesAdded]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  }, [disabled, handleFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
    // Reset input value to allow selecting the same file again
    e.target.value = '';
  }, [disabled, handleFiles]);

  const getFileIcon = (file: UploadedFile) => {
    switch (file.status) {
      case 'success':
        return <CheckCircle color="success" />;
      case 'error':
        return <ErrorIcon color="error" />;
      default:
        return <InsertDriveFile />;
    }
  };

  const getFileTypeColor = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return 'error';
      case 'docx':
        return 'primary';
      case 'txt':
        return 'default';
      case 'csv':
        return 'success';
      default:
        return 'default';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Box>
      {/* Upload Zone */}
      <Paper
        elevation={dragActive ? 8 : 2}
        sx={{
          p: 3,
          border: dragActive ? '2px dashed #1976d2' : '2px dashed #ccc',
          borderRadius: 2,
          textAlign: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          transition: 'all 0.3s ease',
          backgroundColor: dragActive ? 'action.hover' : 'background.paper',
          opacity: disabled ? 0.6 : 1,
          '&:hover': {
            backgroundColor: disabled ? 'background.paper' : 'action.hover'
          }
        }}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && document.getElementById('file-input')?.click()}
      >
        <input
          id="file-input"
          type="file"
          multiple
          accept={ACCEPTED_FILE_TYPES.join(',')}
          onChange={handleFileInput}
          style={{ display: 'none' }}
          disabled={disabled}
        />
        
        <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
        
        <Typography variant="h6" gutterBottom>
          {dragActive ? 'Drop files here' : 'Upload Documents'}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Drag & drop files here or click to browse
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap', mb: 2 }}>
          {ACCEPTED_FILE_TYPES.map(type => (
            <Chip key={type} label={type.toUpperCase()} size="small" variant="outlined" />
          ))}
        </Box>
        
        <Typography variant="caption" color="text.secondary">
          Maximum file size: 10MB • Maximum files: 10
        </Typography>
        
        <Button
          variant="contained"
          startIcon={<CloudUpload />}
          sx={{ mt: 2 }}
          disabled={disabled}
        >
          Choose Files
        </Button>
      </Paper>

      {/* Error Display */}
      {error && (
        <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              Uploaded Files ({uploadedFiles.length})
            </Typography>
            <Button
              size="small"
              color="error"
              onClick={onClearAll}
              disabled={disabled}
            >
              Clear All
            </Button>
          </Box>

          <Paper elevation={1}>
            <List>
              {uploadedFiles.map((uploadedFile, index) => (
                <ListItem key={uploadedFile.id} divider={index < uploadedFiles.length - 1}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
                    {getFileIcon(uploadedFile)}
                  </Box>
                  
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" noWrap>
                          {uploadedFile.file.name}
                        </Typography>
                        <Chip
                          label={uploadedFile.file.name.split('.').pop()?.toUpperCase()}
                          size="small"
                          color={getFileTypeColor(uploadedFile.file.name) as any}
                          variant="outlined"
                        />
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          {formatFileSize(uploadedFile.file.size)}
                        </Typography>
                        {uploadedFile.status === 'uploading' && uploadedFile.progress !== undefined && (
                          <Box sx={{ mt: 1 }}>
                            <LinearProgress
                              variant="determinate"
                              value={uploadedFile.progress}
                              sx={{ height: 4, borderRadius: 2 }}
                            />
                            <Typography variant="caption" color="text.secondary">
                              {uploadedFile.progress}% uploaded
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    }
                  />
                  
                  <ListItemSecondaryAction>
                    <IconButton
                      edge="end"
                      onClick={() => onFileRemove(uploadedFile.id)}
                      disabled={disabled}
                      size="small"
                    >
                      <Delete />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </Paper>
        </Box>
      )}
    </Box>
  );
};
