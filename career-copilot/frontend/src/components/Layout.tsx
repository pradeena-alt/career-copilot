import React, { useState } from 'react';
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Typography, Avatar, Divider, IconButton, Tooltip,
} from '@mui/material';
import {
  Description, ViewKanban, Psychology, BarChart,
  Logout, Menu as MenuIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 230;

const NAV = [
  { label: 'Resume Analyzer', icon: <Description />, path: '/dashboard/resume' },
  { label: 'Pipeline Tracker', icon: <ViewKanban />, path: '/dashboard/pipeline' },
  { label: 'Skill Gap Analyzer', icon: <Psychology />, path: '/dashboard/skills' },
  { label: 'Analytics', icon: <BarChart />, path: '/dashboard/analytics' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() ?? 'U';

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ px: 2.5, py: 2.5 }}>
        <Typography variant="h6" color="primary" fontWeight={800}>CareerAI</Typography>
        <Typography variant="caption" color="text.secondary">Placement Copilot</Typography>
      </Box>
      <Divider />
      <List sx={{ flex: 1, py: 1 }}>
        {NAV.map(({ label, icon, path }) => (
          <ListItemButton
            key={path}
            selected={pathname.startsWith(path)}
            onClick={() => { navigate(path); setMobileOpen(false); }}
            sx={{
              mx: 1, borderRadius: 2, mb: 0.5,
              '&.Mui-selected': { bgcolor: 'primary.main', color: 'white',
                '& .MuiListItemIcon-root': { color: 'white' },
                '&:hover': { bgcolor: 'primary.dark' }
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>{icon}</ListItemIcon>
            <ListItemText primary={label} primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }} />
          </ListItemButton>
        ))}
      </List>
      <Divider />
      <Box sx={{ px: 2, py: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'primary.light', width: 34, height: 34, fontSize: 13 }}>{initials}</Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600} noWrap>{user?.name}</Typography>
          <Typography variant="caption" color="text.secondary" noWrap>{user?.role}</Typography>
        </Box>
        <Tooltip title="Logout">
          <IconButton size="small" onClick={logout}><Logout fontSize="small" /></IconButton>
        </Tooltip>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Mobile toggle */}
      <IconButton
        sx={{ position: 'fixed', top: 12, left: 12, zIndex: 1300, display: { sm: 'none' } }}
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <MenuIcon />
      </IconButton>

      {/* Mobile drawer */}
      <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)}
        sx={{ display: { sm: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}>
        {drawer}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer variant="permanent"
        sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', borderRight: '1px solid', borderColor: 'divider' } }}>
        {drawer}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, ml: { sm: `${DRAWER_WIDTH}px` }, bgcolor: 'background.default', minHeight: '100vh' }}>
        {children}
      </Box>
    </Box>
  );
}
