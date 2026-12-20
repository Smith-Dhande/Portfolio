import mongoose from 'mongoose';

const specSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const aboutModeSchema = new mongoose.Schema(
  {
    pillLabel: { type: String, default: '' },
    watermark: { type: String, default: '' },
    eyebrow: { type: String, default: '' },
    statement: { type: String, default: '' },
    summary: { type: String, default: '' },
    specs: { type: [specSchema], default: [] },
  },
  { _id: false }
);

const siteConfigSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'main', unique: true },
    personal: {
      fullName: { type: String, default: '' },
      firstName: { type: String, default: '' },
      lastName: { type: String, default: '' },
      roleTitle: { type: String, default: '' },
      secondaryTitle: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      locationShort: { type: String, default: '' },
      timezone: { type: String, default: 'IST / UTC+5:30' },
      githubUrl: { type: String, default: '' },
      linkedinUrl: { type: String, default: '' },
      websiteUrl: { type: String, default: '' },
      resumeUrl: { type: String, default: '' },
      availabilityStatus: { type: String, default: '' },
      responseWindow: { type: String, default: 'Replies within 24h' },
      shortBio: { type: String, default: '' },
    },
    hero: {
      locationLabel: { type: String, default: '' },
      issueLabel: { type: String, default: '' },
      roleTitle: { type: String, default: '' },
      firstName: { type: String, default: '' },
      lastName: { type: String, default: '' },
      eyebrow: { type: String, default: '' },
      deckline: { type: String, default: '' },
      primaryCta: { type: String, default: 'Selected Work' },
      secondaryCta: { type: String, default: 'Contact' },
      availabilityStatus: { type: String, default: '' },
      mascotAtlasUrl: { type: String, default: null },
      mascotAtlasPublicId: { type: String, default: null },
    },
    marquee: { type: [String], default: [] },
    about: {
      day: { type: aboutModeSchema, default: () => ({}) },
      heart: { type: aboutModeSchema, default: () => ({}) },
      quote: { type: String, default: '' },
      credentialTag: { type: String, default: '' },
    },
    contact: {
      headlinePrefix: { type: String, default: '' },
      headlineHighlight: { type: String, default: '' },
      intro: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      githubUrl: { type: String, default: '' },
      linkedinUrl: { type: String, default: '' },
      responseWindow: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

export const SiteConfig = mongoose.model('SiteConfig', siteConfigSchema);
