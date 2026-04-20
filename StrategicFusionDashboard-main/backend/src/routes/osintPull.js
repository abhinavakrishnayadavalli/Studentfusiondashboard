import { Router } from "express";
import mongoose from "mongoose";
import { IntelItem } from "../models/IntelItem.js";
import { normalizeIntel } from "../utils/normalize.js";
import { events } from "../services/events.js";

export function makeOsintPullRouter({ env }) {
  const router = Router();

  router.post("/pull", async (_req, res, next) => {
    const sourceUri = env.SOURCE_MONGODB_URI;
    const sourceDb = env.SOURCE_MONGODB_DB;
    const sourceCollection = env.SOURCE_MONGODB_COLLECTION || "osint";

    if (!sourceUri || !sourceDb) {
      return res.status(400).json({
        error:
          "SOURCE_MONGODB_URI and SOURCE_MONGODB_DB must be set to pull OSINT",
      });
    }

    let conn;
    try {
      conn = await mongoose.createConnection(sourceUri, {
        dbName: sourceDb,
      }).asPromise();

      const col = conn.collection(sourceCollection);
      const docs = await col.find({}).limit(5000).toArray();

      const normalized = docs.map((d) =>
        normalizeIntel({
          source_type: d.source_type ?? "OSINT",
          latitude: d.latitude ?? d.lat,
          longitude: d.longitude ?? d.lng,
          timestamp: d.timestamp ?? d.time ?? d.date ?? new Date().toISOString(),
          metadata: d.metadata ?? d,
          image_url: d.image_url,
        })
      );

      const created = await IntelItem.insertMany(normalized, { ordered: false });
      for (const doc of created) events.emit("intel.created", doc.toObject());

      res.json({ ok: true, pulled: created.length });
    } catch (e) {
      next(e);
    } finally {
      if (conn) await conn.close().catch(() => {});
    }
  });

  return router;
}

