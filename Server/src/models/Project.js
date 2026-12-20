import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    tagline: { type: String, default: '', trim: true, maxlength: 360 },
    category: { type: String, default: 'Full-Stack Web App', trim: true },
    status: {
      type: String,
      enum: ['Completed', 'In Production', 'In Development', 'Experimental / Active'],
      default: 'In Development',
    },
    isFeatured: { type: Boolean, default: false, index: true },
    year: { type: String, default: () => String(new Date().getFullYear()) },
    technologies: { type: [String], default: [] },
    liveUrl: { type: String, default: null },
    githubUrl: { type: String, default: null },
    image: { type: String, default: '' },
    imagePublicId: { type: String, default: null },
    aspect: { type: String, enum: ['landscape', 'portrait', 'square'], default: 'landscape' },
    overview: { type: String, default: '' },
    highlights: { type: [String], default: [] },
    role: { type: String, default: 'Full-Stack Developer', trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

projectSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret.slug;
    ret.mongoId = ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Project = mongoose.model('Project', projectSchema);
