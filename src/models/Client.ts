import mongoose from 'mongoose';

const ClientSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    companyName: { type: String, required: true },
    industry: { type: String },
    website: { type: String },
    address: {
      city: { type: String },
      country: { type: String },
    },
    contacts: [
      {
        name: { type: String },
        email: { type: String },
        phone: { type: String },
        role: { type: String },
      },
    ],
    status: { type: String, enum: ['prospect', 'active', 'inactive'], default: 'prospect' },
    agreements: [{ type: String }],
    totalRevenue: { type: Number, default: 0 },
    accountManager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.models.Client || mongoose.model('Client', ClientSchema);
