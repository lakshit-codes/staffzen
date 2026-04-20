import mongoose from 'mongoose';

const AllocationSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    projectName: { type: String, required: true },
    allocationPercentage: { type: Number, default: 100 },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
    billingRate: { type: Number },
    billingModel: { type: String, enum: ['fixed', 'hourly', 'monthly'], default: 'monthly' },
    notes: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.models.Allocation || mongoose.model('Allocation', AllocationSchema);
