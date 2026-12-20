import mongoose from 'mongoose';

const journeyChapterSchema = new mongoose.Schema(
  {
    roman: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    organization: { type: String, default: '', trim: true },
    period: { type: String, default: '', trim: true },
    location: { type: String, default: '', trim: true },
    badge: { type: String, default: '', trim: true },
    narrative: { type: String, default: '' },
    takeaways: { type: [String], default: [] },
    stack: { type: [String], default: [] },
    leftPageNum: { type: String, default: '01' },
    rightPageNum: { type: String, default: '02' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

journeyChapterSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret.__v;
    return ret;
  },
});

export const JourneyChapter = mongoose.model('JourneyChapter', journeyChapterSchema);
