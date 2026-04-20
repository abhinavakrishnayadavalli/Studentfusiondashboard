# Backend API

Express + MongoDB backend for the Multi-Source Intelligence Fusion Dashboard.

## Prerequisites

- Node.js 18+ (Node 22+ recommended)
- MongoDB (local or remote)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create env file:

```bash
copy .env.example .env
```

3. Configure `./.env`:

- `PORT` (default: `8080`)
- `MONGODB_URI` (default: `mongodb://127.0.0.1:27017/fusion_dashboard`)
- `PUBLIC_BASE_URL` (default: `http://localhost:8080`)

Optional OSINT pull settings:

- `SOURCE_MONGODB_URI`
- `SOURCE_MONGODB_DB`
- `SOURCE_MONGODB_COLLECTION` (default: `osint`)

Optional S3 settings (pre-signed URL support):

- `AWS_REGION`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `S3_BUCKET`

## Run

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

## API Endpoints

- `GET /api/health`
- `GET /api/intel`
- `POST /api/ingest/json`
- `POST /api/ingest/file`
- `POST /api/ingest/image`
- `POST /api/ingest/osint/pull`
- `GET /api/stream` (Server-Sent Events)
- Swagger docs: `GET /docs`

## Notes

- Uploaded IMINT images are stored in `./uploads` and served from `/uploads/<filename>`.
- Root path `/` redirects to `/docs`.
