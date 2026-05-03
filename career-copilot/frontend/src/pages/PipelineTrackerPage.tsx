import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Button, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, CircularProgress,
  Alert, Tooltip,
} from '@mui/material';
import { Add, Delete, Edit, OpenInNew } from '@mui/icons-material';
import { pipelineApi } from '../services/api';
import { Application, AppStage } from '../types';

const STAGES: { key: AppStage; label: string; color: string }[] = [
  { key: 'applied',    label: 'Applied',    color: '#534AB7' },
  { key: 'screening',  label: 'Screening',  color: '#BA7517' },
  { key: 'interviews', label: 'Interviews', color: '#185FA5' },
  { key: 'offers',     label: 'Offers',     color: '#3B6D11' },
  { key: 'rejected',   label: 'Rejected',   color: '#A32D2D' },
];

const EMPTY_FORM = {
  company: '', role: '', ctc: '', location: '',
  deadline: '', stage: 'applied' as AppStage, notes: '', jd_url: '',
};

export default function PipelineTrackerPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editApp, setEditApp] = useState<Application | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setApps(await pipelineApi.list()); }
    catch { setError('Failed to load applications'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditApp(null); setForm({ ...EMPTY_FORM }); setDialogOpen(true); };
  const openEdit = (a: Application) => {
    setEditApp(a);
    setForm({ company: a.company, role: a.role, ctc: a.ctc ?? '', location: a.location ?? '',
      deadline: a.deadline?.slice(0,10) ?? '', stage: a.stage, notes: a.notes ?? '', jd_url: a.jd_url ?? '' });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.company || !form.role) return;
    setSaving(true);
    try {
      if (editApp) {
        const updated = await pipelineApi.update(editApp.id, form);
        setApps(a => a.map(x => x.id === editApp.id ? updated : x));
      } else {
        const created = await pipelineApi.create(form);
        setApps(a => [created, ...a]);
      }
      setDialogOpen(false);
    } catch { setError('Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this application?')) return;
    await pipelineApi.remove(id);
    setApps(a => a.filter(x => x.id !== id));
  };

  const moveStage = async (app: Application, stage: AppStage) => {
    const updated = await pipelineApi.update(app.id, { stage });
    setApps(a => a.map(x => x.id === app.id ? updated : x));
  };

  const byStage = (stage: AppStage) => apps.filter(a => a.stage === stage);

  if (loading) return <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>;

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" mb={0.5}>Application Pipeline</Typography>
          <Typography variant="body2" color="text.secondary">{apps.length} active applications</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openAdd}>Add Application</Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(160px,1fr))', gap: 2, overflowX: 'auto', pb: 2 }}>
        {STAGES.map(({ key, label, color }) => (
          <Box key={key}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <Typography variant="caption" fontWeight={700} sx={{ color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {label}
              </Typography>
              <Chip label={byStage(key).length} size="small" sx={{ height: 18, fontSize: 11 }} />
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, minHeight: 200 }}>
              {byStage(key).map(app => (
                <Card key={app.id} sx={{ cursor: 'pointer', transition: 'box-shadow .2s', '&:hover': { boxShadow: 4 } }}>
                  <CardContent sx={{ p: '12px !important' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Typography variant="body2" fontWeight={600} noWrap sx={{ flex: 1 }}>{app.company}</Typography>
                      <Box>
                        <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(app)}><Edit sx={{ fontSize: 14 }} /></IconButton></Tooltip>
                        <Tooltip title="Delete"><IconButton size="small" onClick={() => handleDelete(app.id)}><Delete sx={{ fontSize: 14 }} /></IconButton></Tooltip>
                      </Box>
                    </Box>
                    <Typography variant="caption" color="text.secondary" display="block" noWrap>{app.role}</Typography>
                    {app.ctc && <Typography variant="caption" color="primary" fontWeight={600} display="block" mt={0.5}>{app.ctc}</Typography>}
                    {app.deadline && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Due: {new Date(app.deadline).toLocaleDateString()}
                      </Typography>
                    )}
                    {app.jd_url && (
                      <Button size="small" href={app.jd_url} target="_blank" endIcon={<OpenInNew sx={{ fontSize: 11 }} />}
                        sx={{ fontSize: 11, p: 0, mt: 0.5, minWidth: 0 }}>
                        JD
                      </Button>
                    )}
                    {/* Quick move */}
                    <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {STAGES.filter(s => s.key !== key).map(s => (
                        <Chip key={s.key} label={`→ ${s.label}`} size="small"
                          onClick={() => moveStage(app, s.key)}
                          sx={{ fontSize: 10, height: 18, cursor: 'pointer', color: s.color, borderColor: s.color }}
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Box>
        ))}
      </Box>

      {/* Add / Edit dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editApp ? 'Edit Application' : 'Add Application'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <TextField label="Company *" value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} />
            <TextField label="Role *" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} />
            <TextField label="CTC" value={form.ctc} onChange={e => setForm(p => ({ ...p, ctc: e.target.value }))} />
            <TextField label="Location" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
            <TextField label="Deadline" type="date" InputLabelProps={{ shrink: true }}
              value={form.deadline} onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))} />
            <TextField select label="Stage" value={form.stage} onChange={e => setForm(p => ({ ...p, stage: e.target.value as AppStage }))}>
              {STAGES.map(s => <MenuItem key={s.key} value={s.key}>{s.label}</MenuItem>)}
            </TextField>
          </Box>
          <TextField label="JD URL" value={form.jd_url} onChange={e => setForm(p => ({ ...p, jd_url: e.target.value }))} />
          <TextField label="Notes" multiline rows={2} value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving || !form.company || !form.role}
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : null}>
            {saving ? 'Saving…' : editApp ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
