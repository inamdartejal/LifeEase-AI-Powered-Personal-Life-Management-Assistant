# LifeEase — AI-Powered Personal Document Intelligence and Accessibility Platform

LifeEase is a full-stack MERN web application designed to help individuals understand, organize, translate, and act on important personal and administrative documents — aligned with **UN SDG 10: Reduced Inequalities**.

> **One Document → Understanding → Information Extraction → Simplification → Actionable Guidance → Deadline Tracking → Task Completion.**

---

## Key Features

1. **Authentication & Personalization** — JWT authentication, `bcryptjs` password hashing, token-based forgot/reset password, preferred language (`English`, `Marathi`, `Hindi`), explanation style (`simple`, `short`, `detailed`), accessibility & notification settings.
2. **Smart Document Vault** — Upload PDF, JPG, and PNG files (up to 15 MB) with private authenticated storage (private local disk outside static serving or private authenticated Cloudinary storage), AI auto-categorization across 7 categories, search, type filtering, sorting, metadata editing, secure blob preview, and deletion.
3. **AI Extraction & Human Verification Pipeline** — Extracts page-by-page text from digital PDFs (`pdf-parse`) and runs OCR on images (`tesseract.js`), analyzes content with **Google Gemini** using structured JSON responses, highlights uncertain fields, and requires user verification before scheduling extracted dates as reminders.
4. **Simplifier & Multilingual Translator** — Plain-language summaries, detailed breakdowns, legal/technical glossary, Marathi (मराठी) and Hindi (हिन्दी) translations, plus an instant paragraph simplifier.
5. **RAG AI Document Assistant** — Private per-user document Q&A using Retrieval-Augmented Generation (`DocumentChunk` collection with MongoDB Atlas `$vectorSearch` when enabled, cosine similarity fallback, and lexical fallback). Cites document names and page numbers, separates general guidance from document facts, and fences untrusted document text against prompt injection.
6. **Action Checklists** — Converts document-backed obligations and required paperwork into editable, trackable tasks with completion progress.
7. **Smart Reminders & Cron Scheduler** — Customizable alert intervals (e.g., 30, 7, 1 days before expiry), recurring schedules (`monthly`, `quarterly`, `yearly`), overdue/expired views, duplicate-proof `sentIntervals` tracking via `node-cron`, and optional `nodemailer` SMTP email alerts.
8. **Voice & Accessibility** — Web Speech API voice input (STT) and read-aloud (TTS) in supported browsers with text fallbacks, adjustable font sizes (`A` / `A+` / `A++`), high-contrast mode, reduced-motion toggle, skip links, and keyboard focus styles.
9. **Personal Dashboard & Notifications** — Dynamic MongoDB-backed KPIs, accessible SVG category donut chart, checklist progress bar, pending verification prompts, expiry alerts, notifications inbox (read/unread), and activity history.

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer
- **AI & Processing:** Google Gemini API (`@google/genai`), Tesseract.js (OCR), `pdf-parse`
- **Storage & Automation:** Private Local Disk or Cloudinary (`authenticated`), `node-cron`, `nodemailer`
- **Accessibility:** Web Speech API (STT & TTS), Devanagari font (`Noto Sans Devanagari`), scalable root typography

---

## Project Structure

```text
LifeEase/
├── client/                  # React + Vite frontend
│   └── src/
│       ├── components/      # Reusable UI, charts, DocumentPreview, ReadAloudButton
│       ├── context/         # AuthContext, AccessibilityContext, ToastContext
│       ├── hooks/           # useSpeech (Web Speech API)
│       ├── layouts/         # PublicLayout, DashboardLayout
│       ├── pages/
│       │   ├── public/      # Landing, About, Features, Login, Register, Forgot/Reset Password
│       │   └── app/         # Dashboard, Documents, DocumentDetail, Analysis, Assistant, Checklists, Reminders, Notifications, Profile
│       ├── services/        # Axios API client & authenticated file blob fetcher
│       └── utils/           # Constants & formatters
├── server/                  # Node.js + Express backend
│   ├── config/              # env.js, db.js
│   ├── controllers/         # REST API controllers
│   ├── middleware/          # JWT auth, Multer upload validation, error handler
│   ├── models/              # User, Document, DocumentChunk, ChatMessage, Task, Reminder, Notification, Activity
│   ├── routes/              # Modular Express routes
│   ├── services/            # storageService, extractionService, geminiService, ragService, emailService, schedulerService, pipelineService
│   ├── tests/               # Node built-in unit tests
│   ├── uploads/             # Gitignored private fallback file storage
│   └── server.js            # Express entrypoint
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Setup & Installation

### Prerequisites
- **Node.js** 18+ (tested with Node 24)
- **MongoDB** (local MongoDB Community Server **or** MongoDB Atlas cluster)
- **Google Gemini API key** (from Google AI Studio) for AI analysis, translation, embeddings, and assistant Q&A

### 1. Install Dependencies

```bash
npm run install:all
```

Or individually:

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment Variables

Copy `.env.example` into `server/.env`:

```bash
cp .env.example server/.env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example server\.env
```

Fill in at minimum:
- `MONGODB_URI` — your MongoDB connection string
- `JWT_SECRET` — a long random string
- `GEMINI_API_KEY` — your Google Gemini API key

Optional integrations:
- **Private Cloudinary storage:** set `STORAGE_PROVIDER=cloudinary` and fill `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`. Files are uploaded with `type: 'authenticated'` (never public). When left as `local`, files are stored in `server/uploads/private/` and streamed only through the authenticated `GET /api/documents/:id/file` endpoint.
- **SMTP Email alerts:** configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`. When omitted, in-app notifications continue working and emails are skipped safely.
- **MongoDB Atlas Vector Search:** create a vector search index on the `documentchunks` collection named `lifeease_chunk_vector_index` and set `ENABLE_ATLAS_VECTOR_SEARCH=true`:

```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 3072,
      "similarity": "cosine"
    },
    { "type": "filter", "path": "userId" },
    { "type": "filter", "path": "documentId" }
  ]
}
```

When Atlas Vector Search is disabled, LifeEase automatically falls back to exact cosine similarity over the authenticated user's stored Gemini embeddings, or lexical keyword matching if embeddings are unavailable.

### 3. Run Locally

Start the backend API (port `5000`):

```bash
npm run dev:server
```

In a second terminal, start the frontend (port `5173`):

```bash
npm run dev:client
```

Open `http://localhost:5173` in your browser. Vite proxies `/api` requests to `http://localhost:5000`.

### 4. Tests & Production Build

```bash
# Backend unit tests
npm run test:server

# Production frontend build
npm run build:client
```

---

## REST API Overview

| Group | Endpoints |
|---|---|
| Health | `GET /api/health` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| Profile | `GET /api/users/profile`, `PUT /api/users/profile`, `PUT /api/users/password` |
| Documents | `GET /api/documents`, `POST /api/documents/upload`, `GET /api/documents/:id`, `GET /api/documents/:id/file`, `PUT /api/documents/:id`, `POST /api/documents/:id/verify`, `POST /api/documents/:id/reanalyze`, `POST /api/documents/:id/translate`, `POST /api/documents/:id/checklist`, `POST /api/documents/explain-passage`, `DELETE /api/documents/:id` |
| AI Assistant | `GET /api/assistant/history`, `DELETE /api/assistant/history`, `POST /api/assistant/ask` |
| Checklists | `GET /api/tasks`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id` |
| Reminders | `GET /api/reminders`, `POST /api/reminders`, `POST /api/reminders/check-now`, `PUT /api/reminders/:id`, `DELETE /api/reminders/:id` |
| Notifications | `GET /api/notifications`, `GET /api/notifications/activities`, `PUT /api/notifications/read-all`, `PUT /api/notifications/:id/read`, `DELETE /api/notifications/:id` |
| Dashboard | `GET /api/dashboard/summary` |

All routes except `/api/health` and public `/api/auth/*` endpoints require a valid `Authorization: Bearer <token>` header and enforce strict per-user ownership on every database query.

---

## Security & Privacy Notes

- Passwords are hashed with `bcryptjs` (12 salt rounds) and never returned in API responses.
- Uploaded files are **never** exposed via `express.static`. Local storage is path-traversal guarded; Cloudinary uploads use `type: 'authenticated'`.
- Extracted document text is wrapped inside `<untrusted_document_content>` fences when sent to Gemini to reduce prompt-injection risk.
- AI-extracted fields and dates start as `pending` verification; reminders are only created from verified dates once confirmed by the user.
- API keys live exclusively in `server/.env` and are never exposed to the React client bundle.
- `server/uploads/` and all `.env` files are gitignored.
