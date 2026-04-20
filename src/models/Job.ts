import mongoose from 'mongoose';

const JobSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
    title: { type: String, required: true },
    description: { type: String },
    department: { type: String },
    location: { type: String },
    positions: { type: Number, default: 1 },
    filledPositions: { type: Number, default: 0 },
    priority: { type: String, enum: ['low', 'medium', 'high'] },
    status: { type: String, enum: ['open', 'closed', 'on-hold'], default: 'open' },
    requiredSkills: [{ type: String }],
    assignedRecruiters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    deadline: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.models.Job || mongoose.model('Job', JobSchema);
