import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { deleteFromCloudinary } from '../config/cloudinary.js';
import { Project } from '../models/Project.js';
import { JourneyChapter } from '../models/JourneyChapter.js';
import { ClientShowcase } from '../models/ClientShowcase.js';
import { SkillCategory } from '../models/SkillCategory.js';
import { SiteConfig } from '../models/SiteConfig.js';
import { Mail } from '../models/Mail.js';
import { Lead } from '../models/Lead.js';

const router = Router();
router.use(requireAuth);

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'];
const reindexChaptersInDb = async () => {
  const list = await JourneyChapter.find().sort({ order: 1, createdAt: 1 });
  await Promise.all(
    list.map((ch, idx) =>
      JourneyChapter.findByIdAndUpdate(ch._id, {
        order: idx,
        roman: ROMAN[idx] || String(idx + 1),
        leftPageNum: String(idx * 2 + 1).padStart(2, '0'),
        rightPageNum: String(idx * 2 + 2).padStart(2, '0'),
      })
    )
  );
  return JourneyChapter.find().sort({ order: 1, createdAt: 1 });
};

// Full bootstrap load for CRM
router.get('/bootstrap', async (_req, res, next) => {
  try {
    const [siteConfig, projects, journeyChapters, clientCollaborations, skills, mails, leads] =
      await Promise.all([
        SiteConfig.findOne({ singletonKey: 'main' }).lean(),
        Project.find().sort({ order: 1, createdAt: -1 }),
        JourneyChapter.find().sort({ order: 1, createdAt: 1 }),
        ClientShowcase.find().sort({ order: 1, createdAt: -1 }),
        SkillCategory.find().sort({ order: 1, createdAt: 1 }),
        Mail.find().sort({ createdAt: -1 }),
        Lead.find().sort({ createdAt: -1 }),
      ]);

    res.json({
      siteConfig,
      projects,
      journeyChapters,
      clientCollaborations,
      skills,
      mails,
      leads,
    });
  } catch (err) {
    next(err);
  }
});

// ── Projects ──
router.post('/projects', async (req, res, next) => {
  try {
    const title = String(req.body.title || 'New Project').trim();
    const baseSlug = (req.body.slug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const exists = await Project.exists({ slug: baseSlug });
    const slug = exists ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    const project = await Project.create({
      slug,
      title,
      tagline: req.body.tagline || '',
      category: req.body.category || 'Full-Stack Web App',
      status: req.body.status || 'In Development',
      isFeatured: Boolean(req.body.isFeatured),
      year: req.body.year || String(new Date().getFullYear()),
      technologies: Array.isArray(req.body.technologies) ? req.body.technologies : [],
      liveUrl: req.body.liveUrl || null,
      githubUrl: req.body.githubUrl || null,
      image: req.body.image || '',
      imagePublicId: req.body.imagePublicId || null,
      aspect: req.body.aspect || 'landscape',
      overview: req.body.overview || '',
      highlights: Array.isArray(req.body.highlights) ? req.body.highlights : [],
      role: req.body.role || 'Full-Stack Developer',
      order: Number(req.body.order) || 0,
    });
    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
});

router.patch('/projects/:slug', async (req, res, next) => {
  try {
    const allowed = [
      'title', 'tagline', 'category', 'status', 'isFeatured', 'year',
      'technologies', 'liveUrl', 'githubUrl', 'image', 'imagePublicId',
      'aspect', 'overview', 'highlights', 'role', 'order',
    ];
    const patch = {};
    for (const k of allowed) {
      if (k in req.body) patch[k] = req.body[k];
    }

    const existing = await Project.findOne({ slug: req.params.slug });
    if (!existing) return res.status(404).json({ error: 'Project not found.' });

    if (
      patch.imagePublicId &&
      existing.imagePublicId &&
      patch.imagePublicId !== existing.imagePublicId
    ) {
      await deleteFromCloudinary(existing.imagePublicId);
    }

    const updated = await Project.findOneAndUpdate(
      { slug: req.params.slug },
      { $set: patch },
      { new: true, runValidators: true }
    );
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/projects/:slug', async (req, res, next) => {
  try {
    const deleted = await Project.findOneAndDelete({ slug: req.params.slug });
    if (!deleted) return res.status(404).json({ error: 'Project not found.' });
    if (deleted.imagePublicId) await deleteFromCloudinary(deleted.imagePublicId);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ── Journey Chapters ──
router.post('/journey', async (req, res, next) => {
  try {
    const count = await JourneyChapter.countDocuments();
    await JourneyChapter.create({
      roman: ROMAN[count] || String(count + 1),
      title: req.body.title || 'Next Chapter Title',
      organization: req.body.organization || 'Organization',
      period: req.body.period || '2026 – Present',
      location: req.body.location || 'India',
      badge: req.body.badge || 'New Chapter',
      narrative: req.body.narrative || '',
      takeaways: Array.isArray(req.body.takeaways) ? req.body.takeaways : [],
      stack: Array.isArray(req.body.stack) ? req.body.stack : [],
      order: count,
    });
    const list = await reindexChaptersInDb();
    res.status(201).json(list);
  } catch (err) {
    next(err);
  }
});

router.patch('/journey/:id', async (req, res, next) => {
  try {
    const updated = await JourneyChapter.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Chapter not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.post('/journey/:id/move', async (req, res, next) => {
  try {
    const dir = Number(req.body.direction) >= 0 ? 1 : -1;
    const list = await JourneyChapter.find().sort({ order: 1, createdAt: 1 });
    const idx = list.findIndex((c) => String(c._id) === req.params.id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= list.length) {
      return res.json(list);
    }
    const swappedOrder = list[target].order;
    await JourneyChapter.findByIdAndUpdate(list[idx]._id, { order: swappedOrder });
    await JourneyChapter.findByIdAndUpdate(list[target]._id, { order: list[idx].order });
    const reindexed = await reindexChaptersInDb();
    res.json(reindexed);
  } catch (err) {
    next(err);
  }
});

router.delete('/journey/:id', async (req, res, next) => {
  try {
    await JourneyChapter.findByIdAndDelete(req.params.id);
    const reindexed = await reindexChaptersInDb();
    res.json(reindexed);
  } catch (err) {
    next(err);
  }
});

// ── Clients Showcase ──
router.post('/clients', async (req, res, next) => {
  try {
    const doc = await ClientShowcase.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

router.patch('/clients/:id', async (req, res, next) => {
  try {
    const doc = await ClientShowcase.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!doc) return res.status(404).json({ error: 'Client not found.' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

router.delete('/clients/:id', async (req, res, next) => {
  try {
    await ClientShowcase.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ── Skills ──
router.post('/skills', async (req, res, next) => {
  try {
    const doc = await SkillCategory.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

router.patch('/skills/:id', async (req, res, next) => {
  try {
    const doc = await SkillCategory.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!doc) return res.status(404).json({ error: 'Skill category not found.' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

router.delete('/skills/:id', async (req, res, next) => {
  try {
    await SkillCategory.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ── Site Config & Personal Info ──
router.put('/site-config', async (req, res, next) => {
  try {
    const updated = await SiteConfig.findOneAndUpdate(
      { singletonKey: 'main' },
      { $set: req.body },
      { new: true, upsert: true }
    ).lean();
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// ── Mails ──
router.patch('/mails/:id', async (req, res, next) => {
  try {
    const patch = {};
    if ('read' in req.body) patch.read = Boolean(req.body.read);
    if ('starred' in req.body) patch.starred = Boolean(req.body.starred);
    if ('tag' in req.body) patch.tag = String(req.body.tag);
    const updated = await Mail.findByIdAndUpdate(req.params.id, { $set: patch }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Mail not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.post('/mails/:id/promote', async (req, res, next) => {
  try {
    const mail = await Mail.findById(req.params.id);
    if (!mail) return res.status(404).json({ error: 'Mail not found.' });
    if (mail.linkedLeadId) {
      const existingLead = await Lead.findById(mail.linkedLeadId);
      return res.json({ mail, lead: existingLead });
    }
    const lead = await Lead.create({
      title: mail.subject || 'Website Inquiry',
      contactName: mail.fromName,
      email: mail.fromEmail,
      source: 'Portfolio Contact',
      stage: 'New',
      notes: mail.body,
    });
    mail.read = true;
    mail.linkedLeadId = lead._id;
    await mail.save();
    res.status(201).json({ mail, lead });
  } catch (err) {
    next(err);
  }
});

router.delete('/mails/:id', async (req, res, next) => {
  try {
    await Mail.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ── Leads ──
router.post('/leads', async (req, res, next) => {
  try {
    const doc = await Lead.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

router.patch('/leads/:id', async (req, res, next) => {
  try {
    const doc = await Lead.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!doc) return res.status(404).json({ error: 'Lead not found.' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

router.delete('/leads/:id', async (req, res, next) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
