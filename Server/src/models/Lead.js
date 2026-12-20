import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    contactName: { type: String, required: true, trim: true, maxlength: 120 },
    company: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    source: { type: String, default: 'Portfolio Contact', trim: true },
    stage: {
      type: String,
      enum: ['New', 'Discovery', 'Proposal Sent', 'Negotiating', 'Won', 'Lost'],
      default: 'New',
      index: true,
    },
    budget: { type: Number, default: 0, min: 0 },
    probability: { type: Number, default: 30, min: 0, max: 100 },
    nextFollowUp: { type: String, default: '' },
    notes: { type: String, default: '', maxlength: 5000 },
  },
  { timestamps: true }
);

leadSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret.__v;
    return ret;
  },
});

export const Lead = mongoose.model('Lead', leadSchema);
