import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const USE_MOCK = process.env.USE_MOCK_AI === 'true' || !process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-your-openai-key-here';

async function retryWithBackoff(fn: () => Promise<any>, retries: number = 3, delay: number = 1000): Promise<any> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      if (error?.status === 429 && i < retries - 1) {
        await new Promise((resolve) => setTimeout(resolve, delay * Math.pow(2, i)));
        continue;
      }
      throw error;
    }
  }
}

export interface ResumeAnalysisResult {
  score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  suggestion: string;
  enhanced_bullets: string[];
}

function getMockResumeAnalysis(): ResumeAnalysisResult {
  return {
    score: 78,
    matched_keywords: ['React', 'TypeScript', 'Node.js', 'REST APIs', 'Git', 'CSS', 'Testing'],
    missing_keywords: ['Docker', 'Kubernetes', 'System Design', 'AWS'],
    suggestion: 'Add Docker and Kubernetes experience to improve your match score by 15%.',
    enhanced_bullets: [
      'Developed scalable React applications with TypeScript improving performance by 40%',
      'Built REST APIs using Node.js and implemented comprehensive test coverage',
      'Collaborated with cross-functional teams using Git and Agile methodologies'
    ]
  };
}

export async function analyzeResumeVsJD(
  resumeText: string,
  jobDescription: string
): Promise<ResumeAnalysisResult> {
  if (USE_MOCK) {
    return getMockResumeAnalysis();
  }

  try {
    const completion = await retryWithBackoff(() =>
      openai.chat.completions.create({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `You are an expert ATS resume analyzer. 
Return ONLY valid JSON with exactly these keys:
{
  "score": <integer 0-100, semantic match %>,
  "matched_keywords": [<up to 8 skills/keywords found in both>],
  "missing_keywords": [<up to 6 skills/keywords in JD but not resume>],
  "suggestion": "<one actionable sentence under 150 chars>",
  "enhanced_bullets": [<3 improved resume bullet points as strings>]
}`,
          },
          {
            role: 'user',
            content: `RESUME:\n${resumeText.slice(0, 3000)}\n\nJOB DESCRIPTION:\n${jobDescription.slice(0, 2000)}`,
          },
        ],
      })
    );

    const text = completion.choices[0].message.content ?? '{}';
    return JSON.parse(text) as ResumeAnalysisResult;
  } catch (error: any) {
    if (error?.status === 429 || /quota/i.test(error?.message || '')) {
      return getMockResumeAnalysis();
    }
    throw error;
  }
}

export interface SkillGapResult {
  role: string;
  skills: Array<{
    skill: string;
    your_level: number;
    required_level: number;
    gap: number;
    resources: string[];
  }>;
  study_plan: string;
}

const ROLE_REQUIREMENTS: Record<string, string> = {
  sde: 'Software Development Engineer: Data Structures & Algorithms, System Design, React, Node.js, TypeScript, PostgreSQL, Docker, REST APIs, Git',
  ds: 'Data Scientist: Python, Pandas, NumPy, Machine Learning, Deep Learning, SQL, Statistics, Data Visualization, TensorFlow/PyTorch',
  pm: 'Product Manager: Product Thinking, User Research, SQL, A/B Testing, Roadmapping, Stakeholder Management, Agile/Scrum, Analytics',
  devops: 'DevOps Engineer: Docker, Kubernetes, CI/CD, Linux/Bash, Terraform, AWS/GCP/Azure, Monitoring, Networking',
  fullstack: 'Full Stack Developer: React, Node.js, TypeScript, Databases, REST APIs, CSS, Testing, Deployment',
};

function getMockSkillGap(): SkillGapResult {
  return {
    role: 'Software Development Engineer',
    skills: [
      { skill: 'React', your_level: 8, required_level: 9, gap: 1, resources: ['React Docs', 'Advanced React Patterns'] },
      { skill: 'Node.js', your_level: 7, required_level: 9, gap: 2, resources: ['Node.js Official Docs', 'REST API Design Guide'] },
      { skill: 'System Design', your_level: 5, required_level: 8, gap: 3, resources: ['Designing Data-Intensive Applications', 'System Design Interview Book'] },
      { skill: 'Docker', your_level: 4, required_level: 8, gap: 4, resources: ['Docker Documentation', 'Docker for DevOps'] },
      { skill: 'TypeScript', your_level: 8, required_level: 8, gap: 0, resources: ['TypeScript Handbook'] }
    ],
    study_plan: 'Focus on System Design and Docker first (4-6 weeks each). Take on projects involving containerization and distributed systems. Review Node.js advanced patterns through practice.'
  };
}

export async function analyzeSkillGap(
  roleKey: string,
  userSkills: string
): Promise<SkillGapResult> {
  if (USE_MOCK) {
    return getMockSkillGap();
  }

  const roleDesc = ROLE_REQUIREMENTS[roleKey] ?? roleKey;

  try {
    const completion = await retryWithBackoff(() =>
      openai.chat.completions.create({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `You are a career coach. Analyze skill gaps.
Return ONLY valid JSON:
{
  "role": "<role display name>",
  "skills": [
    {
      "skill": "<skill name>",
      "your_level": <integer 0-10>,
      "required_level": <integer 0-10>,
      "gap": <integer 0-10>,
      "resources": [<up to 3 learning resources>]
    }
  ],
  "study_plan": "<personalized study plan>"
}`,
          },
          {
            role: 'user',
            content: `ROLE:\n${roleDesc}\n\nYOUR SKILLS:\n${userSkills}`,
          },
        ],
      })
    );

    const text = completion.choices[0].message.content ?? '{}';
    return JSON.parse(text) as SkillGapResult;
  } catch (error: any) {
    if (error?.status === 429 || /quota/i.test(error?.message || '')) {
      return getMockSkillGap();
    }
    throw error;
  }
}
