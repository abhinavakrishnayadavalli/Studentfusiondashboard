import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs/promises";
import { normalizeIntel } from "../utils/normalize.js";
import { IntelItem } from "../models/IntelItem.js";
import { parseIntelFile } from "../services/parseUploads.js";
import { events } from "../services/events.js";

const upload = multer({
  dest: "tmp_uploads/",
  limits: { fileSize: 25 * 1024 * 1024 },
});

const imageUpload = multer({
  dest: "uploads/",
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok =
      file.mimetype === "image/jpeg" ||
      file.mimetype === "image/jpg" ||
      file.originalname.toLowerCase().endsWith(".jpg") ||
      file.originalname.toLowerCase().endsWith(".jpeg");
    cb(ok ? null : new Error("Only JPG/JPEG allowed"), ok);
  },
});

async function ingestMany(rawItems, defaultSourceType) {
  const arr = Array.isArray(rawItems) ? rawItems : [rawItems];
  const normalized = arr.map((x) =>
    normalizeIntel({
      ...x,
      source_type: x.source_type ?? defaultSourceType,
    })
  );
  const created = await IntelItem.insertMany(normalized, { ordered: false });
  for (const doc of created) events.emit("intel.created", doc.toObject());
  return created.length;
}

export function makeIngestRouter({ env }) {
  const router = Router();

  router.post("/json", async (req, res, next) => {
    try {
      const count = await ingestMany(req.body, req.body?.source_type ?? "HUMINT");
      res.json({ ok: true, ingested: count });
    } catch (e) {
      next(e);
    }
  });

  router.post("/file", upload.single("file"), async (req, res, next) => {
    try {
      const file = req.file;
      if (!file) return res.status(400).json({ error: "file is required" });
      const source_type = (req.body?.source_type || "HUMINT").toUpperCase();

      const raw = await parseIntelFile({
        filepath: file.path,
        originalname: file.originalname,
      });
      const count = await ingestMany(raw, source_type);
      await fs.rm(file.path, { force: true });
      res.json({ ok: true, ingested: count });
    } catch (e) {
      next(e);
    }
  });

  router.post("/image", imageUpload.single("image"), async (req, res, next) => {
    try {
      const file = req.file;
      if (!file) return res.status(400).json({ error: "image is required" });
      const latitude = req.body?.latitude;
      const longitude = req.body?.longitude;
      const timestamp = req.body?.timestamp ?? new Date().toISOString();
      const metadataRaw = req.body?.metadata;
      const metadata = metadataRaw ? JSON.parse(metadataRaw) : {};

      const publicBaseUrl = env.PUBLIC_BASE_URL || `http://localhost:${env.PORT || 8080}`;
      const image_url = `${publicBaseUrl}/uploads/${encodeURIComponent(
        path.basename(file.path)
      )}`;

      const normalized = normalizeIntel({
        source_type: "IMINT",
        latitude,
        longitude,
        timestamp,
        metadata,
        image_url,
      });

      const doc = await IntelItem.create(normalized);
      events.emit("intel.created", doc.toObject());
      res.json({ ok: true, id: String(doc._id) });
    } catch (e) {
      next(e);
    }
  });

  return router;
}

