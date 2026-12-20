import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { AnalyticsEvent } from '../models/AnalyticsEvent.js';
import { requireAuth } from '../middleware/auth.js';
import { analyticsLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const eventSchema = z.object({
  type: z.enum(['view', 'click', 'inquiry']),
  label: z.string().trim().max(120).optional().default('Page View'),
  projectId: z.string().trim().max(120).nullable().optional().default(null),
  projectName: z.string().trim().max(120).nullable().optional().default(null),
  source: z.string().trim().max(80).optional().default('Direct / Bio'),
  device: z.enum(['Desktop', 'Mobile', 'Tablet']).optional(),
  sessionDurationSec: z.number().min(0).max(7200).optional().default(0),
  bounced: z.boolean().optional().default(false),
});

const RANGE_DAYS = { '7D': 7, '30D': 30, '90D': 90, '1Y': 365 };

const detectDevice = (ua = '') => {
  if (/ipad|tablet/i.test(ua)) return 'Tablet';
  if (/mobile|android|iphone|ipod/i.test(ua)) return 'Mobile';
  return 'Desktop';
};

// Public lightweight tracking endpoint
router.post('/event', analyticsLimiter, validate(eventSchema), async (req, res, next) => {
  try {
    const ip = req.ip || '0.0.0.0';
    const ua = req.headers['user-agent'] || '';
    const visitorHash = crypto
      .createHash('sha256')
      .update(`${ip}::${ua}::${new Date().toISOString().slice(0, 10)}`)
      .digest('hex')
      .slice(0, 16);

    await AnalyticsEvent.create({
      ...req.validated,
      device: req.validated.device || detectDevice(ua),
      visitorHash,
    });

    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// Protected dashboard summary endpoint matching Recharts DashboardView schema
router.get('/summary', requireAuth, async (req, res, next) => {
  try {
    const rangeKey = RANGE_DAYS[req.query.range] ? req.query.range : '30D';
    const days = RANGE_DAYS[rangeKey];
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const events = await AnalyticsEvent.find({ createdAt: { $gte: since } })
      .sort({ createdAt: 1 })
      .lean();

    const viewEvents = events.filter((e) => e.type === 'view' && e.label !== 'Session End');
    const sessionEvents = events.filter((e) => e.type === 'view' && e.label === 'Session End');
    const views = viewEvents.length;
    const clicks = events.filter((e) => e.type === 'click').length;
    const inquiries = events.filter((e) => e.type === 'inquiry').length;
    const uniqueVisitors = new Set(events.map((e) => e.visitorHash)).size;
    const ctrVal = views > 0 ? ((clicks / views) * 100).toFixed(1) : '0.0';

    const durations = events.filter((e) => e.sessionDurationSec > 0);
    const avgSec = durations.length
      ? Math.round(durations.reduce((s, e) => s + e.sessionDurationSec, 0) / durations.length)
      : 0;
    const avgSession = `${Math.floor(avgSec / 60)}m ${String(avgSec % 60).padStart(2, '0')}s`;

    // Traffic buckets
    const bucketMap = new Map();
    const formatBucket = (d) => {
      const dt = new Date(d);
      if (days <= 7) return dt.toLocaleDateString('en-US', { weekday: 'short' });
      if (days <= 30) return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return dt.toLocaleDateString('en-US', { month: 'short' });
    };

    events.forEach((e) => {
      const key = formatBucket(e.createdAt);
      const cur = bucketMap.get(key) || {
        label: key,
        views: 0,
        clicks: 0,
        visitorsSet: new Set(),
        bounced: 0,
        totalSessions: 0,
      };
      cur.visitorsSet.add(e.visitorHash);
      if (e.type === 'view' && e.label !== 'Session End') {
        cur.views += 1;
      } else if (e.type === 'view' && e.label === 'Session End') {
        cur.totalSessions += 1;
        if (e.bounced) cur.bounced += 1;
      } else if (e.type === 'click') {
        cur.clicks += 1;
      }
      bucketMap.set(key, cur);
    });

    const traffic = Array.from(bucketMap.values()).map((b) => ({
      label: b.label,
      views: b.views,
      visitors: b.visitorsSet.size,
      clicks: b.clicks,
    }));

    const bounceTrend = Array.from(bucketMap.values()).map((b) => {
      const denom = b.totalSessions || b.views;
      return {
        label: b.label,
        rate: denom > 0 ? Math.round((b.bounced / denom) * 100) : 0,
      };
    });

    void sessionEvents;

    // Project clicks vs views
    const projMap = new Map();
    events.forEach((e) => {
      if (!e.projectName) return;
      const cur = projMap.get(e.projectName) || { name: e.projectName, clicks: 0, views: 0 };
      if (e.type === 'click') cur.clicks += 1;
      if (e.type === 'view') cur.views += 1;
      projMap.set(e.projectName, cur);
    });
    const projectClicks = Array.from(projMap.values())
      .sort((a, b) => b.clicks + b.views - (a.clicks + a.views))
      .slice(0, 6);

    // Sources %
    const srcMap = new Map();
    events.forEach((e) => srcMap.set(e.source || 'Direct / Bio', (srcMap.get(e.source || 'Direct / Bio') || 0) + 1));
    const totalEvents = events.length || 1;
    const sources = Array.from(srcMap.entries())
      .map(([name, count]) => ({ name, value: Math.round((count / totalEvents) * 100) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Devices %
    const devMap = new Map([
      ['Desktop', 0],
      ['Mobile', 0],
      ['Tablet', 0],
    ]);
    events.forEach((e) => devMap.set(e.device || 'Desktop', (devMap.get(e.device || 'Desktop') || 0) + 1));
    const devices = Array.from(devMap.entries()).map(([name, count]) => ({
      name,
      value: Math.round((count / totalEvents) * 100),
    }));

    // CTA click breakdown
    const ctaMap = new Map();
    events
      .filter((e) => e.type === 'click' || e.type === 'inquiry')
      .forEach((e) => ctaMap.set(e.label || 'Click', (ctaMap.get(e.label || 'Click') || 0) + 1));
    const ctaBreakdown = Array.from(ctaMap.entries())
      .map(([label, c]) => ({ label, clicks: c }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 6);

    res.json({
      range: rangeKey,
      kpis: {
        views,
        viewsDelta: '+Live',
        uniqueVisitors,
        visitorsDelta: '+Live',
        clicks,
        clicksDelta: '+Live',
        ctr: `${ctrVal}%`,
        ctrDelta: 'CTR',
        avgSession,
        sessionDelta: 'Avg',
        inquiries,
        inquiriesDelta: 'DB',
      },
      traffic,
      projectClicks,
      sources,
      devices,
      ctaBreakdown,
      bounceTrend,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
