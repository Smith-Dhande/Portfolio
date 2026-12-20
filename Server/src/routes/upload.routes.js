import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { uploadLimiter } from '../middleware/rateLimiters.js';
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';
import { SiteConfig } from '../models/SiteConfig.js';

const router = Router();

const ALLOWED_SUBFOLDERS = new Set(['projects', 'hero', 'clients', 'general']);

router.post(
  '/image',
  requireAuth,
  uploadLimiter,
  uploadImage.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No image file provided.' });
      }

      const rawFolder = String(req.body.subfolder || 'projects').trim();
      const subfolder = ALLOWED_SUBFOLDERS.has(rawFolder) ? rawFolder : 'projects';
      const preserveDimensions =
        req.body.preserveDimensions === 'true' || subfolder === 'hero';
      const oldPublicId = req.body.oldPublicId ? String(req.body.oldPublicId) : null;

      const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
        subfolder,
        preserveDimensions,
      });

      if (oldPublicId && oldPublicId !== uploaded.publicId) {
        await deleteFromCloudinary(oldPublicId);
      }

      res.status(201).json(uploaded);
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/hero-mascot',
  requireAuth,
  uploadLimiter,
  uploadImage.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No sprite atlas image provided.' });
      }

      const existing = await SiteConfig.findOne({ singletonKey: 'main' });
      const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
        subfolder: 'hero',
        preserveDimensions: true,
      });

      if (existing?.hero?.mascotAtlasPublicId) {
        await deleteFromCloudinary(existing.hero.mascotAtlasPublicId);
      }

      const updated = await SiteConfig.findOneAndUpdate(
        { singletonKey: 'main' },
        {
          $set: {
            'hero.mascotAtlasUrl': uploaded.url,
            'hero.mascotAtlasPublicId': uploaded.publicId,
          },
        },
        { new: true, upsert: true }
      );

      res.status(201).json({
        mascotAtlasUrl: updated.hero.mascotAtlasUrl,
        mascotAtlasPublicId: updated.hero.mascotAtlasPublicId,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
