import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import path from "node:path";
import swaggerUi from "swagger-ui-express";

import { connectMongo } from "./db.js";
import { makeS3ClientFromEnv } from "./services/s3.js";
import { openapiSpec } from "./swagger.js";
import { healthRouter } from "./routes/health.js";
import { makeIngestRouter } from "./routes/ingest.js";
import { makeIntelRouter } from "./routes/intel.js";
import { makeOsintPullRouter } from "./routes/osintPull.js";
import { streamRouter } from "./routes/stream.js";

dotenv.config();

const env = process.env;
const PORT = Number(env.PORT || 8080);

await connectMongo(env.MONGODB_URI);
const s3Client = makeS3ClientFromEnv(env);

const app = express();

app.use(helmet());
app.use(cors({ origin: true }));
app.use(morgan("dev"));
app.use(express.json({ limit: "5mb" }));

// Static serving for locally stored IMINT uploads
app.use(
  "/uploads",
  express.static(path.resolve("uploads"), {
    maxAge: "1h",
    fallthrough: false,
  })
);

app.get("/", (_req, res) => {
  res.redirect("/docs");
});

app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiSpec));

app.use("/api/health", healthRouter);
app.use("/api/intel", makeIntelRouter({ s3Client }));
app.use("/api/ingest", makeIngestRouter({ env }));
app.use("/api/ingest/osint", makeOsintPullRouter({ env }));
app.use("/api/stream", streamRouter);

// Error handler
app.use((err, _req, res, _next) => {
  const msg = err?.message || "Unexpected error";
  const status = err?.statusCode || 500;
  res.status(status).json({ error: msg });
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${PORT}`);
});

