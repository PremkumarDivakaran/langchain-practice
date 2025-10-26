import React, { useState, useCallback } from 'react';
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  InputAdornment,
  Chip
} from '@mui/material';
import {
  Search,
  QuestionAnswer,
  Clear
} from '@mui/icons-material';

interface QuestionInputProps {
  onSearch: (question: string) => void;
  disabled?: boolean;
  isLoading?: boolean;
}

// Common question suggestions for document analysis
const SUGGESTED_QUESTIONS = [
  "What are the key findings?",
  "Summarize the main points",
  "What are the risks mentioned?",
  "Who are the stakeholders?",
  "What is the timeline?",
  "What are the costs involved?",
  "What are the recommendations?",
  "What is the conclusion?"
];

export const QuestionInput: React.FC<QuestionInputProps> = ({
  onSearch,
  disabled = false,
  isLoading = false
}) => {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !disabled && !isLoading) {
      onSearch(query.trim());
    }
  }, [query, onSearch, disabled, isLoading]);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
  }, []);

  const handleClear = useCallback(() => {
    setQuery('');
    setShowSuggestions(true);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    if (e.target.value.trim()) {
      setShowSuggestions(false);
    } else {
      setShowSuggestions(true);
    }
  }, []);

  return (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <QuestionAnswer color="primary" />
        Ask a Question
      </Typography>

      <Paper elevation={2} sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            multiline
            rows={3}
            value={query}
            onChange={handleInputChange}
            placeholder="Enter your question about the uploaded documents..."
            variant="outlined"
            disabled={disabled}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search color="action" />
                </InputAdornment>
              ),
              endAdornment: query && (
                <InputAdornment position="end">
                  <Button
                    size="small"
                    onClick={handleClear}
                    disabled={disabled || isLoading}
                    sx={{ minWidth: 'auto', p: 0.5 }}
                  >
                    <Clear />
                  </Button>
                </InputAdornment>
              )
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                paddingTop: 1,
                paddingBottom: 1
              }
            }}
          />

          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              {query.length}/500 characters
            </Typography>
            
            <Button
              type="submit"
              variant="contained"
              startIcon={<Search />}
              disabled={!query.trim() || disabled || isLoading}
              sx={{ minWidth: 120 }}
            >
              {isLoading ? 'Searching...' : 'Search'}
            </Button>
          </Box>
        </form>

        {/* Question Suggestions */}
        {showSuggestions && !query && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Suggested Questions:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {SUGGESTED_QUESTIONS.map((suggestion, index) => (
                <Chip
                  key={index}
                  label={suggestion}
                  variant="outlined"
                  size="small"
                  onClick={() => handleSuggestionClick(suggestion)}
                  disabled={disabled || isLoading}
                  sx={{
                    cursor: disabled || isLoading ? 'default' : 'pointer',
                    '&:hover': {
                      backgroundColor: disabled || isLoading ? 'transparent' : 'action.hover'
                    }
                  }}
                />
              ))}
            </Box>
          </Box>
        )}
      </Paper>
    </Box>
  );
};
