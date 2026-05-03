import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth';
import { analyzeSkillGap } from '../services/openai';

const router = Router();
router.use(requireAuth);

const SUPPORTED_ROLES = [
  { key: 'sde', label: 'Software Development Engineer' },
  { key: 'ds', label: 'Data Scientist' },
  { key: 'pm', label: 'Product Manager' },
  { key: 'devops', label: 'DevOps Engineer' },
  { key: 'fullstack', label: 'Full Stack Developer' },
];

router.get('/roles', (_req, res) => {
  res.json({ success: true, data: SUPPORTED_ROLES });
});

const GapSchema = z.object({
  role: z.string().min(1),
  current_skills: z.string().default(''),
});

router.post('/analyze', async (req, res) => {
  const { role, current_skills } = GapSchema.parse(req.body);
  const result = await analyzeSkillGap(role, current_skills);
  res.json({ success: true, data: result });
});

export default router;
