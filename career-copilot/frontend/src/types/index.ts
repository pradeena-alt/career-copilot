export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'tpo';
  department?: string;
  graduation_year?: number;
  created_at: string;
}

export type AppStage = 'applied' | 'screening' | 'interviews' | 'offers' | 'rejected';

export interface Application {
  id: string;
  user_id: string;
  company: string;
  role: string;
  ctc?: string;
  location?: string;
  deadline?: string;
  stage: AppStage;
  notes?: string;
  jd_url?: string;
  created_at: string;
  updated_at: string;
}

export interface ResumeAnalysis {
  id: string;
  score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  suggestion: string;
  enhanced_bullets: string[];
  created_at: string;
}

export interface SkillItem {
  skill: string;
  your_level: number;
  required_level: number;
  gap: number;
  resources: string[];
}

export interface SkillGapResult {
  role: string;
  skills: SkillItem[];
  study_plan: string;
}
