import { Router } from "express";
import { events } from "../services/events.js";

export const streamRouter = Router();

streamRouter.get("/", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const onCreate = (doc) => {
    res.write(`event: intel.created\n`);
    res.write(`data: ${JSON.stringify(doc)}\n\n`);
  };

  events.on("intel.created", onCreate);

  const keepAlive = setInterval(() => {
    res.write(`event: ping\n`);
    res.write(`data: ${Date.now()}\n\n`);
  }, 25000);

  req.on("close", () => {
    clearInterval(keepAlive);
    events.off("intel.created", onCreate);
  });
});

