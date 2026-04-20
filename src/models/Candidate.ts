import mongoose from 'mongoose';

const CandidateSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    resumeUrl: { type: String },
    skills: [{ type: String }],
    experience: [{ type: String }],
    tags: [{ type: String }],
    source: { type: String },
    status: {
      type: String,
      enum: ['applied', 'screening', 'interview', 'selected', 'rejected'],
      default: 'applied',
    },
    assignedRecruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    avatar: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Candidate || mongoose.model('Candidate', CandidateSchema);
