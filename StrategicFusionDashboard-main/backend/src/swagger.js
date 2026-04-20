export const openapiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Strategic Fusion Dashboard API",
    version: "1.0.0",
  },
  servers: [{ url: "http://localhost:8080" }],
  paths: {
    "/api/health": {
      get: {
        summary: "Health check",
        responses: { 200: { description: "OK" } },
      },
    },
    "/api/intel": {
      get: {
        summary: "Query intel items (geo/time/source filters)",
        parameters: [
          { name: "source_type", in: "query", schema: { type: "string" } },
          { name: "start", in: "query", schema: { type: "string" } },
          { name: "end", in: "query", schema: { type: "string" } },
          {
            name: "bbox",
            in: "query",
            description: "minLng,minLat,maxLng,maxLat",
            schema: { type: "string" },
          },
          { name: "limit", in: "query", schema: { type: "integer" } },
        ],
        responses: {
          200: { description: "Intel items" },
        },
      },
    },
    "/api/ingest/json": {
      post: {
        summary: "Ingest JSON HUMINT/OSINT items",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                oneOf: [{ type: "object" }, { type: "array" }],
              },
            },
          },
        },
        responses: { 200: { description: "Ingested" } },
      },
    },
    "/api/ingest/file": {
      post: {
        summary: "Ingest CSV/Excel/JSON file (HUMINT) via upload",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  file: { type: "string", format: "binary" },
                  source_type: { type: "string", enum: ["HUMINT", "OSINT"] },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Ingested" } },
      },
    },
    "/api/ingest/image": {
      post: {
        summary: "Ingest IMINT image with lat/lng + metadata",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  image: { type: "string", format: "binary" },
                  latitude: { type: "number" },
                  longitude: { type: "number" },
                  timestamp: { type: "string" },
                  metadata: { type: "string", description: "JSON string" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Ingested" } },
      },
    },
    "/api/ingest/osint/pull": {
      post: {
        summary: "Pull OSINT from source MongoDB into local store",
        responses: { 200: { description: "Pulled" } },
      },
    },
    "/api/stream": {
      get: {
        summary: "Server-sent events stream of newly ingested items",
        responses: { 200: { description: "SSE stream" } },
      },
    },
  },
};

