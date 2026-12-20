import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { env, isCloudinaryConfigured } from './config/env.js';
import { connectDB } from './config/db.js';
import { uploadFileToCloudinary } from './config/cloudinary.js';
import { User } from './models/User.js';
import { Project } from './models/Project.js';
import { JourneyChapter } from './models/JourneyChapter.js';
import { ClientShowcase } from './models/ClientShowcase.js';
import { SkillCategory } from './models/SkillCategory.js';
import { SiteConfig } from './models/SiteConfig.js';
import { Mail } from './models/Mail.js';
import { Lead } from './models/Lead.js';
import { AnalyticsEvent } from './models/AnalyticsEvent.js';

// Import exact existing frontend data so nothing is duplicated or lost
import { projectsData } from '../../client/src/data/projectsData.js';
import { clientCollaborationsData } from '../../client/src/data/clientCollaborationsData.js';
import { skillsData } from '../../client/src/data/skillsData.js';
import {
  INITIAL_JOURNEY_CHAPTERS,
  INITIAL_SITE_CONFIG,
} from '../../client/src/crm/services/crmSeedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_PUBLIC_DIR = path.resolve(__dirname, '../../client/public');
const HERO_ATLAS_PATH = path.resolve(
  __dirname,
  '../../client/src/assets/mascot/hero-mascot-atlas.webp'
);

const seed = async () => {
  await connectDB();
  const useCloud = isCloudinaryConfigured();
  console.log(
    useCloud
      ? '[Seed] Cloudinary configured — uploading media assets...'
      : '[Seed] Cloudinary keys missing — keeping local paths until configured in Server/.env'
  );

  // 1. Seed Owner Admin User
  const passwordHash = await bcrypt.hash(env.adminPassword, 12);
  await User.findOneAndUpdate(
    { email: env.adminEmail },
    {
      $set: {
        name: env.adminName,
        email: env.adminEmail,
        passwordHash,
        role: 'owner',
        failedAttempts: 0,
        lockUntil: null,
      },
    },
    { upsert: true, new: true }
  );
  console.log(`[Seed] Owner account ready: ${env.adminEmail}`);

  // 2. Upload Hero Mascot Atlas (exact pixel dimensions preserved so cursor tracking stays crisp!)
  let mascotAtlasUrl = null;
  let mascotAtlasPublicId = null;
  if (useCloud && fs.existsSync(HERO_ATLAS_PATH)) {
    const uploaded = await uploadFileToCloudinary(HERO_ATLAS_PATH, {
      subfolder: 'hero',
      publicId: 'hero-mascot-atlas',
      preserveDimensions: true,
    });
    if (uploaded) {
      mascotAtlasUrl = uploaded.url;
      mascotAtlasPublicId = uploaded.publicId;
      console.log(`[Seed] Hero mascot atlas uploaded: ${mascotAtlasUrl}`);
    }
  }

  // 3. Seed SiteConfig (personal, hero, marquee, about, contact)
  await SiteConfig.findOneAndUpdate(
    { singletonKey: 'main' },
    {
      $set: {
        singletonKey: 'main',
        personal: INITIAL_SITE_CONFIG.personal,
        hero: {
          ...INITIAL_SITE_CONFIG.hero,
          ...(mascotAtlasUrl ? { mascotAtlasUrl, mascotAtlasPublicId } : {}),
        },
        marquee: INITIAL_SITE_CONFIG.marquee,
        about: INITIAL_SITE_CONFIG.about,
        contact: INITIAL_SITE_CONFIG.contact,
      },
    },
    { upsert: true }
  );
  console.log('[Seed] SiteConfig seeded');

  // 4. Seed Projects (+ upload project images to Cloudinary)
  for (let i = 0; i < projectsData.length; i++) {
    const p = projectsData[i];
    let imageUrl = p.image;
    let imagePublicId = null;

    if (useCloud && p.image?.startsWith('/')) {
      const localFile = path.join(CLIENT_PUBLIC_DIR, p.image);
      if (fs.existsSync(localFile)) {
        const uploaded = await uploadFileToCloudinary(localFile, {
          subfolder: 'projects',
          publicId: p.id,
        });
        if (uploaded) {
          imageUrl = uploaded.url;
          imagePublicId = uploaded.publicId;
        }
      }
    }

    await Project.findOneAndUpdate(
      { slug: p.id },
      {
        $set: {
          slug: p.id,
          title: p.title,
          tagline: p.tagline,
          category: p.category,
          status: p.status,
          isFeatured: Boolean(p.isFeatured),
          year: p.year,
          technologies: p.technologies || [],
          liveUrl: p.liveUrl || null,
          githubUrl: p.githubUrl || null,
          image: imageUrl,
          ...(imagePublicId ? { imagePublicId } : {}),
          aspect: p.aspect || 'landscape',
          overview: p.overview || '',
          highlights: p.highlights || [],
          role: p.role || 'Full-Stack Developer',
          order: i,
        },
      },
      { upsert: true }
    );
  }
  console.log(`[Seed] ${projectsData.length} Projects seeded`);

  // 5. Seed Journey Book Chapters (only when empty to avoid duplicating custom chapters)
  if ((await JourneyChapter.countDocuments()) === 0) {
    await JourneyChapter.insertMany(
      INITIAL_JOURNEY_CHAPTERS.map((ch, idx) => ({
        roman: ch.roman,
        title: ch.title,
        organization: ch.organization,
        period: ch.period,
        location: ch.location,
        badge: ch.badge,
        narrative: ch.narrative,
        takeaways: ch.takeaways,
        stack: ch.stack,
        leftPageNum: ch.leftPageNum,
        rightPageNum: ch.rightPageNum,
        order: idx,
      }))
    );
    console.log(`[Seed] ${INITIAL_JOURNEY_CHAPTERS.length} Journey chapters seeded`);
  }

  // 6. Seed Client Showcase
  if ((await ClientShowcase.countDocuments()) === 0) {
    await ClientShowcase.insertMany(
      clientCollaborationsData.map((c, idx) => ({ ...c, order: idx }))
    );
    console.log(`[Seed] ${clientCollaborationsData.length} Client showcase items seeded`);
  }

  // 7. Seed Skills
  if ((await SkillCategory.countDocuments()) === 0) {
    await SkillCategory.insertMany(
      skillsData.map((cat, idx) => ({
        category: cat.category,
        description: cat.description,
        skills: cat.skills.map((s) => ({
          name: s.name,
          level: s.level,
          highlight: Boolean(s.highlight),
        })),
        order: idx,
      }))
    );
    console.log(`[Seed] ${skillsData.length} Skill categories seeded`);
  }

  // 8. Seed initial Mails & Leads if empty
  if ((await Lead.countDocuments()) === 0) {
    const lead1 = await Lead.create({
      title: 'Custom Jewellery Inventory & Billing Portal',
      contactName: 'Rohan Deshmukh',
      company: 'Deshmukh Ornaments',
      email: 'rohan@deshmukhornaments.in',
      phone: '+91 98220 44120',
      source: 'Portfolio Contact',
      stage: 'Negotiating',
      budget: 65000,
      probability: 80,
      notes: 'Liked Trimurti Jewellers storefront & bullion rate engine.',
    });

    await Mail.create({
      fromName: 'Rohan Deshmukh',
      fromEmail: 'rohan@deshmukhornaments.in',
      subject: 'Custom Jewellery Inventory & Billing Portal',
      preview: 'Hi Sumit, loved the Trimurti Jewellers storefront. Can we discuss a similar portal?',
      body: 'Hi Sumit,\n\nI explored Trimurti Jewellers and would love to discuss a similar custom showroom catalog.\n\nBest,\nRohan',
      read: false,
      starred: true,
      tag: 'Inquiry',
      linkedLeadId: lead1._id,
    });
    console.log('[Seed] Initial Mail & Lead seeded');
  }

  // 9. Seed baseline Analytics events if empty so Dashboard graphs render real DB data immediately
  if ((await AnalyticsEvent.countDocuments()) === 0) {
    const now = Date.now();
    const sources = ['Direct / Bio', 'LinkedIn', 'GitHub', 'Google Search', 'Referrals'];
    const devices = ['Desktop', 'Desktop', 'Mobile', 'Desktop', 'Tablet'];
    const ctas = ['Case Study Open', 'Live Preview', 'GitHub Link', 'Contact Submit', 'Email Copy'];
    const projectRefs = projectsData.slice(0, 6);
    const docs = [];

    for (let d = 0; d < 28; d++) {
      const dayTs = now - d * 24 * 60 * 60 * 1000;
      for (let v = 0; v < 6; v++) {
        const proj = projectRefs[(d + v) % projectRefs.length];
        docs.push({
          type: 'view',
          label: 'Portfolio View',
          projectId: proj.id,
          projectName: proj.title.split(' ')[0],
          source: sources[(d + v) % sources.length],
          device: devices[(d + v) % devices.length],
          visitorHash: `seed-${d}-${v % 4}`,
          sessionDurationSec: 120 + ((d * 17 + v * 13) % 180),
          bounced: v === 0 && d % 3 === 0,
          createdAt: new Date(dayTs + v * 3600000),
        });
        if (v % 2 === 0) {
          docs.push({
            type: 'click',
            label: ctas[(d + v) % ctas.length],
            projectId: proj.id,
            projectName: proj.title.split(' ')[0],
            source: sources[(d + v) % sources.length],
            device: devices[(d + v) % devices.length],
            visitorHash: `seed-${d}-${v % 4}`,
            createdAt: new Date(dayTs + v * 3600000 + 30000),
          });
        }
      }
    }
    await AnalyticsEvent.insertMany(docs);
    console.log(`[Seed] ${docs.length} baseline analytics events seeded`);
  }

  console.log('[Seed] Complete!');
  process.exit(0);
};

seed().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
