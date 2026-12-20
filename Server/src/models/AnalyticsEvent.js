import mongoose from 'mongoose';

const analyticsEventSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['view', 'click', 'inquiry'],
      required: true,
      index: true,
    },
    label: { type: String, default: 'Page View', trim: true, maxlength: 120 },
    projectId: { type: String, default: null, trim: true },
    projectName: { type: String, default: null, trim: true },
    source: { type: String, default: 'Direct / Bio', trim: true },
    device: { type: String, enum: ['Desktop', 'Mobile', 'Tablet'], default: 'Desktop' },
    visitorHash: { type: String, default: 'anon', index: true },
    sessionDurationSec: { type: Number, default: 0, min: 0, max: 7200 },
    bounced: { type: Boolean, default: false },
  },
  { timestamps: true }
);

analyticsEventSchema.index({ createdAt: -1, type: 1 });

export const AnalyticsEvent = mongoose.model('AnalyticsEvent', analyticsEventSchema);
