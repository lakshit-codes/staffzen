import mongoose from 'mongoose';

const OrganizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    domain: { type: String },
    logo: { type: String },
    settings: {
      atsEnabled: { type: Boolean, default: true },
      timesheetsEnabled: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export default mongoose.models.Organization || mongoose.model('Organization', OrganizationSchema);
