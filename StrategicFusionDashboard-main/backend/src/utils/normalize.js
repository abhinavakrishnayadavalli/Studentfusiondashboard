import { z } from "zod";

const SourceType = z.enum(["OSINT", "HUMINT", "IMINT"]);

// Accepts both (lat,lng) and (latitude,longitude)
export const IncomingIntelSchema = z.object({
  source_type: SourceType,
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  timestamp: z
    .union([z.coerce.date(), z.coerce.string(), z.number()])
    .transform((v) => new Date(v)),
  metadata: z.unknown().optional(),
  image_url: z.string().optional(),
});

export function normalizeIntel(input) {
  const parsed = IncomingIntelSchema.parse(input);
  const metadata =
    parsed.metadata && typeof parsed.metadata === "object" ? parsed.metadata : {};

  return {
    source_type: parsed.source_type,
    latitude: parsed.latitude,
    longitude: parsed.longitude,
    timestamp: parsed.timestamp,
    metadata,
    image_url: parsed.image_url,
    location: {
      type: "Point",
      coordinates: [parsed.longitude, parsed.latitude],
    },
  };
}

