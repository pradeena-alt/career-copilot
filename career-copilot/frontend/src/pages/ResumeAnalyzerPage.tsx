import React, { useState, useRef } from 'react';
import {
  Box, Typography, Card, CardContent, Button, TextField,
  Chip, LinearProgress, Alert, Divider, CircularProgress,
  List, ListItem, ListItemText, Paper,
} from '@mui/material';
import { CloudUpload, CheckCircle, Cancel } from '@mui/icons-material';
import { resumeApi } from '../services/api';
import { ResumeAnalysis } from '../types';

export default function ResumeAnalyzerPage() {
  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ResumeAnalysis | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] ?? null);
  };

  const handleAnalyze = async () => {
    if (!jd.trim()) { setError('Paste a job description to continue'); return; }
    setError(''); setLoading(true);
    try {
      const data = await resumeApi.analyze(file, jd);
      setResult(data);
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Analysis failed. Check your API key.');
    } finally { setLoading(false); }
  };

  const scoreColor = (s: number) => s >= 80 ? 'success' : s >= 60 ? 'warning' : 'error';

  return (
    <Box sx={{ p: 3, maxWidth: 900 }}>
      <Typography variant="h5" mb={0.5}>Resume-JD Analyzer</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Upload your resume and paste a job description — AI matches skills, scores fit, and suggests improvements.
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3, mb: 3 }}>
        {/* Upload */}
        <Card>
          <CardContent>
            <Typography variant="subtitle2" mb={2}>Your Resume</Typography>
            <Paper
              variant="outlined"
              onClick={() => fileRef.current?.click()}
              sx={{
                p: 4, textAlign: 'center', cursor: 'pointer', borderStyle: 'dashed',
                borderColor: file ? 'success.main' : 'divider',
                bgcolor: file ? 'success.light' : 'background.default',
                transition: 'all .2s',
                '&:hover': { borderColor: 'primary.main', bgcolor: 'primary.light' + '22' },
              }}
            >
              <CloudUpload sx={{ fontSize: 36, color: file ? 'success.main' : 'text.secondary', mb: 1 }} />
              <Typography variant="body2" color={file ? 'success.main' : 'text.secondary'} fontWeight={500}>
                {file ? file.name : 'Click to upload PDF or TXT'}
              </Typography>
              <Typography variant="caption" color="text.secondary">Max 5MB</Typography>
            </Paper>
            <input ref={fileRef} type="file" accept=".pdf,.txt" hidden onChange={handleFile} />
            {!file && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                No resume? Leave blank — analysis will be JD-only.
              </Typography>
            )}
          </CardContent>
        </Card>

        {/* JD */}
        <Card>
          <CardContent>
            <Typography variant="subtitle2" mb={2}>Job Description</Typography>
            <TextField
              multiline rows={8} fullWidth
              placeholder="Paste the full job description here…"
              value={jd} onChange={e => setJd(e.target.value)}
              inputProps={{ style: { fontSize: 13 } }}
            />
          </CardContent>
        </Card>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Button
        variant="contained" size="large" onClick={handleAnalyze}
        disabled={loading || !jd.trim()}
        startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
        sx={{ mb: 4 }}
      >
        {loading ? 'Analyzing with AI…' : 'Analyze Match'}
      </Button>

      {result && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' }, gap: 3 }}>
          {/* Score */}
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="subtitle2" mb={2}>Match Score</Typography>
              <Box sx={{ position: 'relative', display: 'inline-flex', mb: 2 }}>
                <CircularProgress
                  variant="determinate" value={result.score} size={100} thickness={5}
                  color={scoreColor(result.score)}
                />
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="h5" fontWeight={700}>{result.score}%</Typography>
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary">
                {result.score >= 80 ? 'Strong match' : result.score >= 60 ? 'Good match' : 'Needs improvement'}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="caption" color="text.secondary" align="left" sx={{ display: 'block' }}>
                {result.suggestion}
              </Typography>
            </CardContent>
          </Card>

          {/* Keywords + bullets */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" mb={1.5}>Keyword Analysis</Typography>
                <Typography variant="caption" color="success.main" fontWeight={600} sx={{ display: 'block', mb: 1 }}>
                  ✓ Matched
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                  {result.matched_keywords.map(k => (
                    <Chip key={k} label={k} size="small" color="success" variant="outlined"
                      icon={<CheckCircle />} />
                  ))}
                </Box>
                <Typography variant="caption" color="error.main" fontWeight={600} sx={{ display: 'block', mb: 1 }}>
                  ✗ Missing from resume
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {result.missing_keywords.map(k => (
                    <Chip key={k} label={k} size="small" color="error" variant="outlined"
                      icon={<Cancel />} />
                  ))}
                </Box>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="subtitle2" mb={1.5}>AI-Enhanced Bullet Points</Typography>
                <List dense disablePadding>
                  {result.enhanced_bullets.map((b, i) => (
                    <ListItem key={i} sx={{ px: 0, alignItems: 'flex-start' }}>
                      <ListItemText
                        primary={`• ${b}`}
                        primaryTypographyProps={{ variant: 'body2', lineHeight: 1.6 }}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Box>
        </Box>
      )}
    </Box>
  );
}
