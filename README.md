# Gymmo

A calm, mobile-only fitness companion built in **plain JavaScript / JSX** (no TypeScript), split cleanly into **`frontend/`** and **`backend/`** so each deploys independently and your `GEMINI_API_KEY` stays strictly on the server.

## Project Structure

```text
gymmo/
├── frontend/   # React + JavaScript + Vite + Tailwind + Lucide (deploy to Vercel / Netlify)
│   ├── public/cat-images/   # Hand-drawn egg & Level 1–5 cat sprites
│   ├── src/
│   └── .env.example         # VITE_API_URL
└── backend/    # Express + JavaScript + @google/genai (deploy to Render / Railway / Cloud Run)
    ├── src/server.js
    └── .env.example         # GEMINI_API_KEY, GEMINI_MODEL, PORT, CORS_ORIGIN
```

## Local Development

Run backend and frontend in two separate terminals:

### 1. Backend (`http://localhost:8787`)

```powershell
cd backend
npm.cmd install
Copy-Item .env.example .env   # add your GEMINI_API_KEY
npm.cmd run dev
```

*(Default model: `gemini-3.5-flash-lite` — override anytime via `GEMINI_MODEL` in `backend/.env`. Endpoints: `GET /api/health`, `POST /api/kris/plan`, `POST /api/kris/chat`)*

### 2. Frontend (`http://localhost:5173`)

```powershell
cd frontend
npm.cmd install
Copy-Item .env.example .env   # points VITE_API_URL to http://localhost:8787
npm.cmd run dev
```

If the backend is offline or `GEMINI_API_KEY` is not set yet, Kris automatically falls back to its built-in local planner so the app never crashes.

## Deployment

### Deploy Backend (`backend/`) — Render, Railway, or Fly.io
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `GEMINI_API_KEY` — your Google AI Studio Gemini API key
  - `GEMINI_MODEL` — `gemini-3.5-flash-lite` (optional override)
  - `CORS_ORIGIN` — your deployed frontend URL (e.g., `https://your-gymmo.vercel.app`)
  - `PORT` — provided automatically by the host

### Deploy Frontend (`frontend/`) — Vercel or Netlify
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_URL` — your deployed backend URL with no trailing slash (e.g., `https://gymmo-api.onrender.com`)

## Open-source exercise dataset credits

Gymmo uses public, keyless open-source exercise datasets and does not AI-generate exercise demonstrations:

1. **hasaneyldrm/exercises-dataset** — Primary looping GIF dataset (`https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/data/exercises.json`).
2. **ExerciseDB Open v1 (AscendAPI)** — Keyless secondary GIF endpoint (`https://oss.exercisedb.dev/api/v1/exercises`).
3. **yuhonas/free-exercise-db** — Fallback open-source JSON and dual-frame exercise photography (`https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@v1.0.0/dist/exercises.json`), cycled every 800ms as a smooth animated loop.

## Local pet assets

The egg illustration and 5 evolution sprites live in `frontend/public/cat-images/` (`egg.jpg`, `level-1.jpg` through `level-5.jpg`) and are blended into `#050706` with `mix-blend-mode: lighten` and soft radial vignetting.
