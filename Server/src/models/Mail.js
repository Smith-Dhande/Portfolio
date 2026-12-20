import mongoose from 'mongoose';

const mailSchema = new mongoose.Schema(
  {
    fromName: { type: String, required: true, trim: true, maxlength: 120 },
    fromEmail: { type: String, required: true, trim: true, lowercase: true, maxlength: 180 },
    subject: { type: String, default: 'Portfolio Inquiry', trim: true, maxlength: 220 },
    preview: { type: String, default: '', maxlength: 260 },
    body: { type: String, required: true, maxlength: 8000 },
    read: { type: Boolean, default: false, index: true },
    starred: { type: Boolean, default: false },
    tag: { type: String, default: 'Inquiry', trim: true },
    linkedLeadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', default: null },
  },
  { timestamps: true }
);

mailSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    ret.date = new Date(ret.createdAt).toISOString().slice(0, 16).replace('T', ' ');
    ret.linkedLeadId = ret.linkedLeadId ? String(ret.linkedLeadId) : null;
    delete ret.__v;
    return ret;
  },
});

export const Mail = mongoose.model('Mail', mailSchema);
