import { Router } from 'express';
import { z } from 'zod';
import mongoose from 'mongoose';
import { Application } from '../models/db';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

const AppSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  ctc: z.string().optional(),
  location: z.string().optional(),
  deadline: z.string().optional(),
  stage: z.enum(['applied','screening','interviews','offers','rejected']).default('applied'),
  notes: z.string().optional(),
  jd_url: z.string().url().optional(),
});

// GET all applications for logged-in user
router.get('/', async (req, res) => {
  const apps = await Application.find({ user_id: req.user!.userId }).sort({ created_at: -1 }).lean();
  res.json({ success: true, data: apps });
});

// GET single application
router.get('/:id', async (req, res) => {
  const app = await Application.findOne({ _id: req.params.id, user_id: req.user!.userId }).lean();
  if (!app) return res.status(404).json({ success: false, error: 'Not found' });
  res.json({ success: true, data: app });
});

// POST create application
router.post('/', async (req, res) => {
  const body = AppSchema.parse(req.body);
  const app = await Application.create({
    user_id: req.user!.userId,
    company: body.company,
    role: body.role,
    ctc: body.ctc,
    location: body.location,
    deadline: body.deadline ? new Date(body.deadline) : undefined,
    stage: body.stage,
    notes: body.notes,
    jd_url: body.jd_url,
  });
  res.status(201).json({ success: true, data: app });
});

// PUT update application (stage, notes, etc.)
router.put('/:id', async (req, res) => {
  const body = AppSchema.partial().parse(req.body);
  const updateData: any = {};
  for (const [k, v] of Object.entries(body)) {
    if (v !== undefined) updateData[k] = v;
  }
  if (!Object.keys(updateData).length) return res.status(400).json({ success: false, error: 'Nothing to update' });
  if (updateData.deadline) updateData.deadline = new Date(updateData.deadline as string);
  const app = await Application.findOneAndUpdate(
    { _id: req.params.id, user_id: req.user!.userId },
    updateData,
    { new: true }
  ).lean();
  if (!app) return res.status(404).json({ success: false, error: 'Not found' });
  res.json({ success: true, data: app });
});

// DELETE application
router.delete('/:id', async (req, res) => {
  await Application.findOneAndDelete({ _id: req.params.id, user_id: req.user!.userId });
  res.json({ success: true, message: 'Deleted' });
});

// GET analytics summary (TPO or self)
router.get('/analytics/summary', async (req, res) => {
  const userId = req.user!.userId;
  const summary = await Application.aggregate([
    { $match: { user_id: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$stage', count: { $sum: 1 } } },
  ]);
  res.json({ success: true, data: summary.map(item => ({ stage: item._id, count: item.count })) });
});

export default router;
