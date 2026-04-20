# Multi-Source Intelligence Fusion Dashboard

Full-stack app for ingesting and visualizing OSINT/HUMINT/IMINT data on a unified geospatial dashboard.

## Architecture

- **Backend**: Node.js + Express + MongoDB (geospatial index), REST APIs, Swagger docs, SSE realtime updates
- **Frontend**: React (Vite) + Leaflet map + clustering + hover popups + filters + upload panel

## Prerequisites

- Node.js (installed). Your environment shows Node 22+.
- MongoDB running locally (or a reachable MongoDB URI)

## Setup

### 1) Backend

From the repo root:

```bash
cd backend
copy .env.example .env
```

Edit `backend/.env` if needed:

- **MONGODB_URI**: Mongo connection string (default `mongodb://127.0.0.1:27017/fusion_dashboard`)
- **PORT**: default `8080`
- **PUBLIC_BASE_URL**: should match your backend URL (`http://localhost:8080`)

Run:

```bash
cd backend
npm run dev
```

API docs:

- Swagger UI: `http://localhost:8080/docs`
- Health: `http://localhost:8080/api/health`

### 2) Frontend

```bash
cd frontend
copy .env.example .env
npm run dev
```

Open the UI at `http://localhost:5173`.

## Ingestion (how to use)

### Upload via UI

In the left “Ingestion” panel:

- **JSON**: paste an array (or single object) with:
  - `source_type` (OSINT/HUMINT/IMINT)
  - `latitude`, `longitude`
  - `timestamp`
  - `metadata` (object)
  - optional `image_url`
- **File upload**: CSV / Excel / JSON
- **IMINT image**: JPG/JPEG + lat/lng + optional metadata

New items show up in realtime via the SSE stream.

### Sample datasets

You can upload these from the UI:

- `samples/humint_sample.csv`
- `samples/osint_sample.json`

## REST API (quick)

- **GET** `/api/intel?source_type=HUMINT&bbox=minLng,minLat,maxLng,maxLat&start=...&end=...`
- **POST** `/api/ingest/json`
- **POST** `/api/ingest/file` (multipart: `file`, `source_type`)
- **POST** `/api/ingest/image` (multipart: `image`, `latitude`, `longitude`, `timestamp`, `metadata` JSON string)
- **GET** `/api/stream` (Server-Sent Events for new items)

## Notes

- IMINT uploads are stored locally under `backend/uploads/` and served at `/uploads/<filename>`.
- Optional S3 support exists for items whose `image_url` is `s3://bucket/key` (backend resolves to a pre-signed URL when AWS env vars are set).

