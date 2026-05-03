import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, CircularProgress,
} from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { pipelineApi } from '../services/api';
import { Application, AppStage } from '../types';

const STAGE_COLORS: Record<AppStage, string> = {
  applied:    '#534AB7',
  screening:  '#BA7517',
  interviews: '#185FA5',
  offers:     '#3B6D11',
  rejected:   '#A32D2D',
};

export default function AnalyticsPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    pipelineApi.list().then(setApps).finally(() => setLoading(false));
  }, []);

  if (loading) return <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>;

  const stageCounts = (['applied','screening','interviews','offers','rejected'] as AppStage[]).map(stage => ({
    name: stage.charAt(0).toUpperCase() + stage.slice(1),
    count: apps.filter(a => a.stage === stage).length,
    fill: STAGE_COLORS[stage],
  }));

  const conversionRate = apps.length > 0
    ? Math.round((apps.filter(a => a.stage === 'offers').length / apps.length) * 100)
    : 0;

  const stats = [
    { label: 'Total Applications', value: apps.length },
    { label: 'In Interviews', value: apps.filter(a => a.stage === 'interviews').length },
    { label: 'Offers Received', value: apps.filter(a => a.stage === 'offers').length },
    { label: 'Offer Rate', value: `${conversionRate}%` },
  ];

  return (
    <Box sx={{ p: 3, maxWidth: 900 }}>
      <Typography variant="h5" mb={0.5}>Analytics</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Placement pipeline overview and conversion metrics.
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 2, mb: 3 }}>
        {stats.map(s => (
          <Card key={s.label}>
            <CardContent sx={{ textAlign: 'center', py: '12px !important' }}>
              <Typography variant="h4" color="primary" fontWeight={700}>{s.value}</Typography>
              <Typography variant="caption" color="text.secondary">{s.label}</Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '3fr 2fr' }, gap: 3 }}>
        <Card>
          <CardContent>
            <Typography variant="subtitle2" mb={2}>Applications by Stage</Typography>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stageCounts} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[4,4,0,0]}>
                  {stageCounts.map((s, i) => <Cell key={i} fill={s.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="subtitle2" mb={2}>Stage Distribution</Typography>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={stageCounts.filter(s => s.count > 0)} dataKey="count" nameKey="name"
                  cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${Math.round(percent*100)}%`}
                  labelLine={false}>
                  {stageCounts.map((s, i) => <Cell key={i} fill={s.fill} />)}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
