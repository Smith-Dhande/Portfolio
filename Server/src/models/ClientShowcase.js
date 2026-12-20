import mongoose from 'mongoose';

const clientShowcaseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    category: { type: String, default: 'Web Application', trim: true },
    deliverable: { type: String, default: '' },
    link: { type: String, default: null },
    year: { type: String, default: () => String(new Date().getFullYear()) },
    verified: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

clientShowcaseSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret.__v;
    return ret;
  },
});

export const ClientShowcase = mongoose.model('ClientShowcase', clientShowcaseSchema);
