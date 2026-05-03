export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'tpo';
  department?: string;
  graduation_year?: number;
  created_at: string;
}

export interface Application {
  id: string;
  user_id: string;
  company: string;
  role: string;
  ctc?: string;
  location?: string;
  deadline?: string;
  stage: 'applied' | 'screening' | 'interviews' | 'offers' | 'rejected';
  notes?: string;
  jd_url?: string;
  created_at: string;
  updated_at: string;
}

export interface ResumeAnalysis {
  id: string;
  user_id: string;
  score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  suggestion: string;
  enhanced_bullets: string[];
  created_at: string;
}

export interface SkillGap {
  skill: string;
  your_level: number;
  required_level: number;
  gap: number;
  resources: string[];
}

export interface JWTPayload {
  userId: string;
  role: 'student' | 'tpo';
  email: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
