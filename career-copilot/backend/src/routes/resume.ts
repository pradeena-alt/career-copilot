import { Router } from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth';
import { analyzeResumeVsJD } from '../services/openai';
import { ResumeAnalysis } from '../models/db';

const router = Router();
router.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (['application/pdf', 'text/plain'].includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only PDF or TXT resumes are accepted'));
  },
});

const AnalyzeSchema = z.object({
  job_description: z.string().min(50, 'JD must be at least 50 characters'),
});

// POST /api/resume/analyze
// multipart/form-data: file (PDF/TXT) + job_description (text)
router.post('/analyze', upload.single('resume'), async (req, res) => {
  const { job_description } = AnalyzeSchema.parse(req.body);

  let resumeText = '';
  if (req.file) {
    if (req.file.mimetype === 'application/pdf') {
      const parsed = await pdfParse(req.file.buffer);
      resumeText = parsed.text;
    } else {
      resumeText = req.file.buffer.toString('utf-8');
    }
  } else if (req.body.resume_text) {
    resumeText = req.body.resume_text as string;
  } else {
    resumeText = 'No resume provided — score based on JD only';
  }

  const result = await analyzeResumeVsJD(resumeText, job_description);

  // Persist to DB
  const analysis = await ResumeAnalysis.create({
    user_id: req.user!.userId,
    score: result.score,
    matched_keywords: result.matched_keywords,
    missing_keywords: result.missing_keywords,
    suggestion: result.suggestion,
    enhanced_bullets: result.enhanced_bullets,
  });

  res.json({ success: true, data: analysis });
});

// GET /api/resume/history — past analyses
router.get('/history', async (req, res) => {
  const history = await ResumeAnalysis.find({ user_id: req.user!.userId })
    .sort({ created_at: -1 })
    .limit(10)
    .lean();
  res.json({ success: true, data: history });
});

export default router;
