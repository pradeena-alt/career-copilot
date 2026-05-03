import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Button, MenuItem,
  TextField, LinearProgress, Chip, Alert, CircularProgress,
} from '@mui/material';
import { skillsApi } from '../services/api';
import { SkillGapResult } from '../types';

interface RoleOption { key: string; label: string; }

export default function SkillGapAnalyzerPage() {
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [role, setRole] = useState('');
  const [currentSkills, setCurrentSkills] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<SkillGapResult | null>(null);

  useEffect(() => {
    skillsApi.roles().then(setRoles).catch(() => setError('Could not load roles'));
  }, []);

  const handleAnalyze = async () => {
    if (!role) return;
    setError(''); setLoading(true);
    try { setResult(await skillsApi.analyze(role, currentSkills)); }
    catch (err: any) { setError(err.response?.data?.error ?? 'Analysis failed'); }
    finally { setLoading(false); }
  };

  const gapColor = (gap: number) => gap > 30 ? 'error' : gap > 15 ? 'warning' : 'success';

  return (
    <Box sx={{ p: 3, maxWidth: 860 }}>
      <Typography variant="h5" mb={0.5}>Skill Gap Analyzer</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Compare your skills against role requirements and get a personalised learning roadmap.
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 2fr' }, gap: 2, mb: 2 }}>
            <TextField select label="Target Role" value={role} onChange={e => setRole(e.target.value)}>
              {roles.map(r => <MenuItem key={r.key} value={r.key}>{r.label}</MenuItem>)}
            </TextField>
            <TextField
              label="Your current skills (optional)"
              placeholder="e.g. React, Python, SQL, basic Docker…"
              value={currentSkills}
              onChange={e => setCurrentSkills(e.target.value)}
            />
          </Box>
          <Button variant="contained" onClick={handleAnalyze} disabled={loading || !role}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}>
            {loading ? 'Analyzing…' : 'Analyze Skill Gap'}
          </Button>
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {result && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" mb={2}>{result.role} — Skill Map</Typography>

              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 12, height: 4, borderRadius: 2, bgcolor: '#1D9E75' }} />
                  <Typography variant="caption" color="text.secondary">Your level</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 12, height: 4, borderRadius: 2, bgcolor: '#534AB7' }} />
                  <Typography variant="caption" color="text.secondary">Required</Typography>
                </Box>
              </Box>

              {result.skills.map(s => (
                <Box key={s.skill} sx={{ mb: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2" fontWeight={500}>{s.skill}</Typography>
                    <Chip
                      label={s.gap > 0 ? `-${s.gap}%` : 'On track'}
                      size="small" color={gapColor(s.gap)}
                      sx={{ height: 20, fontSize: 11 }}
                    />
                  </Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Box sx={{ position: 'relative', height: 6, bgcolor: 'grey.100', borderRadius: 3, overflow: 'hidden' }}>
                      <Box sx={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${s.required_level}%`, bgcolor: '#534AB722', borderRadius: 3 }} />
                      <LinearProgress
                        variant="determinate" value={s.your_level}
                        sx={{ height: 6, borderRadius: 3, bgcolor: 'transparent',
                          '& .MuiLinearProgress-bar': { bgcolor: '#1D9E75', borderRadius: 3 } }}
                      />
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                    {s.resources.map(r => (
                      <Chip key={r} label={r} size="small" variant="outlined" color="primary"
                        sx={{ fontSize: 11, height: 20 }} />
                    ))}
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>

          <Card sx={{ borderLeft: 4, borderColor: 'primary.main' }}>
            <CardContent>
              <Typography variant="subtitle2" mb={1}>30-Day Study Plan</Typography>
              <Typography variant="body2" color="text.secondary" lineHeight={1.8}>
                {result.study_plan}
              </Typography>
            </CardContent>
          </Card>
        </Box>
      )}
    </Box>
  );
}
