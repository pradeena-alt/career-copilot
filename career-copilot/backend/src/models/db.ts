import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error('DATABASE_URL is not defined');
}

export async function migrate() {
  if (!url) {
    throw new Error('DATABASE_URL is not defined');
  }
  await mongoose.connect(url, { autoIndex: true });
  console.log('✅ MongoDB connected');
}

const schemaOptions = {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform(doc: any, ret: any) {
      ret.id = ret._id?.toString();
      delete ret._id;
      return ret;
    },
  },
};

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'tpo'], default: 'student' },
  department: { type: String },
  graduation_year: { type: Number },
}, schemaOptions);

const applicationSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true },
  role: { type: String, required: true },
  ctc: { type: String },
  location: { type: String },
  deadline: { type: Date },
  stage: { type: String, enum: ['applied', 'screening', 'interviews', 'offers', 'rejected'], default: 'applied' },
  notes: { type: String },
  jd_url: { type: String },
}, schemaOptions);

const resumeAnalysisSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, required: true },
  matched_keywords: { type: [String], default: [] },
  missing_keywords: { type: [String], default: [] },
  suggestion: { type: String, default: '' },
  enhanced_bullets: { type: [String], default: [] },
}, schemaOptions);

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const Application = mongoose.models.Application || mongoose.model('Application', applicationSchema);
export const ResumeAnalysis = mongoose.models.ResumeAnalysis || mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
