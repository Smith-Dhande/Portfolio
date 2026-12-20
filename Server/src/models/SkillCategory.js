import mongoose from 'mongoose';

const skillItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    level: { type: String, default: 'Applied', trim: true },
    highlight: { type: Boolean, default: false },
  },
  { _id: true }
);

const skillCategorySchema = new mongoose.Schema(
  {
    category: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    skills: { type: [skillItemSchema], default: [] },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

skillCategorySchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    if (Array.isArray(ret.skills)) {
      ret.skills = ret.skills.map((s) => ({ ...s, id: String(s._id) }));
    }
    delete ret.__v;
    return ret;
  },
});

export const SkillCategory = mongoose.model('SkillCategory', skillCategorySchema);
