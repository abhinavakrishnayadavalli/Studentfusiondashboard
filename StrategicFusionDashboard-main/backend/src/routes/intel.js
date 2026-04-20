import { Router } from "express";
import { IntelItem } from "../models/IntelItem.js";
import { resolveImageUrl } from "../services/s3.js";

export function makeIntelRouter({ s3Client }) {
  const router = Router();

  router.get("/", async (req, res, next) => {
    try {
      const { source_type, start, end, bbox, limit } = req.query;

      const q = {};
      if (source_type) q.source_type = source_type;

      if (start || end) {
        q.timestamp = {};
        if (start) q.timestamp.$gte = new Date(start);
        if (end) q.timestamp.$lte = new Date(end);
      }

      if (bbox) {
        const parts = String(bbox)
          .split(",")
          .map((x) => Number(x.trim()));
        if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
          return res.status(400).json({ error: "Invalid bbox format" });
        }
        const [minLng, minLat, maxLng, maxLat] = parts;
        q.location = {
          $geoWithin: {
            $box: [
              [minLng, minLat],
              [maxLng, maxLat],
            ],
          },
        };
      }

      const lim = Math.min(Number(limit ?? 5000) || 5000, 20000);

      const items = await IntelItem.find(q)
        .sort({ timestamp: -1 })
        .limit(lim)
        .lean();

      const resolved = await Promise.all(
        items.map(async (it) => ({
          ...it,
          id: String(it._id),
          image_url: await resolveImageUrl({ image_url: it.image_url, s3Client }),
        }))
      );

      res.json({ items: resolved });
    } catch (e) {
      next(e);
    }
  });

  return router;
}

