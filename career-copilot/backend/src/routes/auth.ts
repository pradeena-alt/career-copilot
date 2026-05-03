import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/db';

const router = Router();

const RegisterSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['student', 'tpo']).default('student'),
  department: z.string().optional(),
  graduation_year: z.number().optional(),
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

router.post('/register', async (req, res) => {
  const body = RegisterSchema.parse(req.body);
  const hash = await bcrypt.hash(body.password, 12);

  const user = await User.create({
    name: body.name,
    email: body.email,
    password: hash,
    role: body.role,
    department: body.department,
    graduation_year: body.graduation_year,
  });
  const token = jwt.sign(
    { userId: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' }
  );
  res.status(201).json({ success: true, data: { user, token } });
});

router.post('/login', async (req, res) => {
  const body = LoginSchema.parse(req.body);
  const user = await User.findOne({ email: body.email }).lean();
  if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials' });

  const ok = await bcrypt.compare(body.password, user.password);
  if (!ok) return res.status(401).json({ success: false, error: 'Invalid credentials' });

  const token = jwt.sign(
    { userId: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' }
  );
  const { password: _p, ...safeUser } = user;
  res.json({ success: true, data: { user: safeUser, token } });
});

router.get('/me', async (req, res) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ success: false, error: 'No token' });
  const token = header.slice(7);
  const payload = jwt.verify(token, process.env.JWT_SECRET!) as any;
  const user = await User.findById(payload.userId, 'name email role department graduation_year created_at').lean();
  res.json({ success: true, data: user });
});

export default router;
