import mongoose from 'mongoose';

const EmployeeSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    status: { type: String, enum: ['active', 'inactive', 'bench', 'assigned'], default: 'active' },
    designation: { type: String },
    skills: [{ type: String }],
    experienceYears: { type: Number, default: 0 },
    resumeUrl: { type: String },
    avatar: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Employee || mongoose.model('Employee', EmployeeSchema);
