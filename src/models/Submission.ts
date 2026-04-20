import mongoose from 'mongoose';

const SubmissionSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['submitted', 'under-review', 'interview', 'offered', 'rejected', 'placed'],
      default: 'submitted',
    },
    submittedAt: { type: Date, default: Date.now },
    interviews: [
      {
        type: { type: String }, // Phone, Technical, HR, etc.
        scheduledAt: { type: Date },
        feedback: { type: String },
        status: { type: String },
      },
    ],
    feedback: { type: String },
    placedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.models.Submission || mongoose.model('Submission', SubmissionSchema);
