import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────
export const authApi = {
  register: (data: { name: string; email: string; password: string; role?: string; department?: string; graduation_year?: number }) =>
    api.post('/auth/register', data).then((r) => r.data.data),
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }).then((r) => r.data.data),
  me: () => api.get('/auth/me').then((r) => r.data.data),
};

// ── Pipeline ──────────────────────────────────────────
export const pipelineApi = {
  list: () => api.get('/pipeline').then((r) => r.data.data),
  create: (data: Partial<import('../types').Application>) =>
    api.post('/pipeline', data).then((r) => r.data.data),
  update: (id: string, data: Partial<import('../types').Application>) =>
    api.put(`/pipeline/${id}`, data).then((r) => r.data.data),
  remove: (id: string) => api.delete(`/pipeline/${id}`),
};

// ── Resume ────────────────────────────────────────────
export const resumeApi = {
  analyze: (file: File | null, jobDescription: string) => {
    const form = new FormData();
    if (file) form.append('resume', file);
    form.append('job_description', jobDescription);
    return api.post('/resume/analyze', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data.data);
  },
  history: () => api.get('/resume/history').then((r) => r.data.data),
};

// ── Skills ────────────────────────────────────────────
export const skillsApi = {
  roles: () => api.get('/skills/roles').then((r) => r.data.data),
  analyze: (role: string, current_skills: string) =>
    api.post('/skills/analyze', { role, current_skills }).then((r) => r.data.data),
};
