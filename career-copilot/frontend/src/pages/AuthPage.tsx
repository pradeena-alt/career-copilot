import React, { useState } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  Tabs, Tab, Alert, MenuItem, CircularProgress,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    name: '', email: '', password: '', role: 'student',
    department: '', graduation_year: '',
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(loginForm.email, loginForm.password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Login failed');
    } finally { setLoading(false); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register({
        ...regForm,
        graduation_year: regForm.graduation_year ? Number(regForm.graduation_year) : undefined,
      });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Card sx={{ width: '100%', maxWidth: 440 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" mb={0.5} color="primary">CareerAI</Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            AI-First Career & Skill Copilot
          </Typography>

          <Tabs value={tab} onChange={(_, v) => { setTab(v); setError(''); }} sx={{ mb: 3 }}>
            <Tab label="Sign In" />
            <Tab label="Register" />
          </Tabs>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {tab === 0 ? (
            <Box component="form" onSubmit={handleLogin} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField label="Email" type="email" required fullWidth
                value={loginForm.email} onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))} />
              <TextField label="Password" type="password" required fullWidth
                value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} />
              <Button type="submit" variant="contained" size="large" disabled={loading}
                startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}>
                {loading ? 'Signing in…' : 'Sign In'}
              </Button>
            </Box>
          ) : (
            <Box component="form" onSubmit={handleRegister} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField label="Full Name" required fullWidth
                value={regForm.name} onChange={e => setRegForm(p => ({ ...p, name: e.target.value }))} />
              <TextField label="Email" type="email" required fullWidth
                value={regForm.email} onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))} />
              <TextField label="Password" type="password" required fullWidth
                value={regForm.password} onChange={e => setRegForm(p => ({ ...p, password: e.target.value }))} />
              <TextField select label="Role" fullWidth
                value={regForm.role} onChange={e => setRegForm(p => ({ ...p, role: e.target.value }))}>
                <MenuItem value="student">Student</MenuItem>
                <MenuItem value="tpo">Training & Placement Officer</MenuItem>
              </TextField>
              <TextField label="Department" fullWidth
                value={regForm.department} onChange={e => setRegForm(p => ({ ...p, department: e.target.value }))} />
              <TextField label="Graduation Year" type="number" fullWidth
                value={regForm.graduation_year} onChange={e => setRegForm(p => ({ ...p, graduation_year: e.target.value }))} />
              <Button type="submit" variant="contained" size="large" disabled={loading}
                startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}>
                {loading ? 'Creating account…' : 'Create Account'}
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
