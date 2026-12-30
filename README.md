# Gymmo

A calm, mobile-only fitness companion and cat-evolution game built in **plain JavaScript / JSX**, separated cleanly into **`frontend/`**, **`backend/`**, and **`supabase/`**.

## Project Structure

```text
gymmo/
├── frontend/              # React + JS + Vite + Tailwind + Lucide + Supabase client
│   ├── public/cat-images/ # Consistent egg & Level 1–5 cat sprites + Kris portrait
│   ├── src/
│   └── .env.example       # VITE_API_URL, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
├── backend/               # Express + JS + @google/genai (Gemini proxy)
│   ├── src/server.js
│   └── .env.example       # GEMINI_API_KEY, GEMINI_MODEL, PORT, CORS_ORIGIN
└── supabase/
    └── schema.sql         # cat_profiles table, RLS policies, and idempotent seed data
```

## 1. Supabase Setup (Optional for Live Leaderboard)

1. Create a Supabase project and open **SQL Editor**.
2. Paste and run [supabase/schema.sql](supabase/schema.sql) — this creates `public.cat_profiles`, enables RLS with public `SELECT`/`INSERT`/`UPDATE` policies for the zero-login demo, and seeds `aarav_lifts`, `riya_moves`, `kabir_runs`, and `tara_zen`.
3. Copy your Project URL and anon key into `frontend/.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).

*(If Supabase keys are omitted or unreachable, the Arena runs cleanly offline using those exact 4 seeded contenders locally.)*

## 2. Local Development (2 Terminals)

### Backend (`http://localhost:8787`)
```powershell
cd backend
npm.cmd install
Copy-Item .env.example .env   # add your GEMINI_API_KEY
npm.cmd run dev
```

### Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm.cmd install
Copy-Item .env.example .env   # add VITE_API_URL and optional Supabase keys
npm.cmd run dev
```

## Key Features
- **5-Tab Navigation:** `Dashboard`, `Kris`, `Exercises`, `Pet`, `Arena` (floating glass bottom bar).
- **Seamless 2-Step Onboarding:** Enter Name, Days per Week, Goal, and Beginner status → Gemini builds your structured 1–2 body-part weekly gym split while you hatch and name your Level 1 cat (`HP: 100`, `Agility: 15`, `Power: 15`).
- **Hero Cat Dashboard (Zero Scroll):** Large tappable cat stage, live Coins/XP/Stats, equal-width day switcher, unified 4-row checklist, and tap-to-start rest timer pills.
- **Kris Coach:** Powered via backend `@google/genai` (with graceful local fallback), swaps workouts safely with zero medical claims or calorie counting.
- **Exercises & Open-Source Demos:** Fetches keyless GIFs (`hasaneyldrm/exercises-dataset`, `ExerciseDB v1`) with dual-frame `yuhonas/free-exercise-db` 800ms loop fallback.
- **Pet Space & Stat-Specific Food Store:** `Pet Me` is strictly for bonding (zero stats/XP/coins). Spend **Coins** on **HP Foods** (*Salmon Bowl*, *Bone Broth*), **Agility Foods** (*Matcha Milk*, *Berry Boost*), and **Power Foods** (*Protein Shake*, *Chicken & Rice*). Evolves every 5 levels (`+20 HP / +20 Agility / +20 Power`).
- **Arena Leaderboard & 3-Move Battles:** Optional **Sync to Leaderboard** with unique `username`, XP-ranked leaderboard, Agility `FIRST STRIKE` advantage, and animated **Power Strike**, **Swift Dash**, and **Guard & Recover** combat with floating damage/crit/dodge/heal feedback and post-battle XP/win sync (`+60 XP` win / `+15 XP` participation).

## Open-source exercise dataset credits
1. `hasaneyldrm/exercises-dataset` — primary looping GIF dataset
2. `ExerciseDB Open v1` (`oss.exercisedb.dev`) — keyless secondary GIFs
3. `yuhonas/free-exercise-db` — fallback dual-frame photography (`800ms` cycle)
