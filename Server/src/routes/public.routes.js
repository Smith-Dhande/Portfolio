import { Router } from 'express';
import { z } from 'zod';
import { Project } from '../models/Project.js';
import { JourneyChapter } from '../models/JourneyChapter.js';
import { ClientShowcase } from '../models/ClientShowcase.js';
import { SkillCategory } from '../models/SkillCategory.js';
import { SiteConfig } from '../models/SiteConfig.js';
import { Mail } from '../models/Mail.js';
import { AnalyticsEvent } from '../models/AnalyticsEvent.js';
import { contactLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().max(220).optional().default(''),
  message: z.string().trim().min(5).max(6000),
});

router.get('/portfolio', async (_req, res, next) => {
  try {
    const [siteConfig, projects, journeyChapters, clientCollaborations, skills] =
      await Promise.all([
        SiteConfig.findOne({ singletonKey: 'main' }).lean(),
        Project.find().sort({ order: 1, createdAt: -1 }),
        JourneyChapter.find().sort({ order: 1, createdAt: 1 }),
        ClientShowcase.find().sort({ order: 1, createdAt: -1 }),
        SkillCategory.find().sort({ order: 1, createdAt: 1 }),
      ]);

    res.json({
      siteConfig: siteConfig || null,
      projects,
      journeyChapters,
      clientCollaborations,
      skills,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/contact', contactLimiter, validate(contactSchema), async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.validated;
    const finalSubject = subject || `Portfolio Inquiry from ${name}`;

    const mail = await Mail.create({
      fromName: name,
      fromEmail: email,
      subject: finalSubject,
      preview: message.slice(0, 140),
      body: message,
      tag: 'Inquiry',
    });

    await AnalyticsEvent.create({
      type: 'inquiry',
      label: 'Contact Submit',
      source: 'Portfolio Contact',
      device: /mobile|android|iphone/i.test(req.headers['user-agent'] || '')
        ? 'Mobile'
        : 'Desktop',
    }).catch(() => {});

    res.status(201).json({ ok: true, id: String(mail._id) });
  } catch (err) {
    next(err);
  }
});

export default router;
