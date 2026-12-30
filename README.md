# Gymmo

A calm, mobile-only fitness companion and cat-evolution game built in **plain JavaScript / JSX**, separated cleanly into **`frontend/`**, **`backend/`**, and **`supabase/`**.

## Project Structure

```text
gymmo/
├── frontend/              # React + JS + Vite + Tailwind + Lucide + Supabase client
│   ├── public/
│   │   ├── cat-images/    # Egg, Level 1–5 evolution stages, sad & petting reaction frames
│   │   └── kris-coach.jpg # Hand-drawn Kris coach portrait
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
2. Paste and run [supabase/schema.sql](supabase/schema.sql). This creates `public.cat_profiles`, enables RLS with public `SELECT`/`INSERT`/`UPDATE` policies for the zero-login demo, and seeds `aarav_lifts`, `riya_moves`, `kabir_runs`, and `tara_zen`.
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
- **5-Tab Navigation:** `Dashboard`, `Kris`, `Exercises`, `Pet`, `Arena` (floating glass bottom bar, centered mobile phone frame on desktop).
- **Seamless 2-Step Onboarding:** Enter Name, Days per Week (`3–6`), Goal, and Beginner status. Gemini builds your structured 1–2 body-part weekly gym split in the background while you tap to hatch and name your Level 1 cat (`HP: 100`, `Agility: 15`, `Power: 15`).
- **Hero Cat Dashboard (Zero Scroll):** Large tappable cat stage, live Coins/XP/Stats, login streak multiplier badge, equal-width day switcher, unified 4-row checklist, tap-to-start rest timer pills, and quick **`Log`** button for Workout History.
- **Set / Rep / Weight & Per-Set Timer Logging:** Tap any Dashboard exercise to log exact weights and reps (`kg` / `lb` toggle, pre-filled from your last session for progressive overload), check off individual sets to trigger a live rest countdown (`+15s` / `Skip`), and save directly to your Training Log.
- **Workout History / Training Log:** Tracks total minutes moved, active days, total volume lifted, a **28-day consistency calendar heatmap**, a **4-week trend bar chart**, and a date-grouped session timeline.
- **Daily Login Streak & Sad Cat State:** Consecutive daily visits build a reward multiplier (`1.0×` on Day 1, `+0.1×` per day up to **`2.0×`**) applied to XP and coins earned from workouts and Arena battles. Missing **2+ full days** switches the cat to the sad **`Missed me?`** state (`sad.jpg`) until you check off a workout, pet it, feed it, or finish a battle.
- **Kris Coach:** Powered via backend `@google/genai` (`gemini-3.5-flash-lite`) with compact structured JSON output, auto-retry, and active-day exercise context. Adjusts workouts safely for pain, fatigue, or time (with a subtle `offline fallback` badge when running locally without Gemini).
- **Exercises & Open-Source Demos:** Searchable library with muscle/equipment filters using keyless GIFs (`hasaneyldrm/exercises-dataset`, `ExerciseDB v1`) and `yuhonas/free-exercise-db` 800ms dual-frame fallback.
- **Pet Space, Stat Foods & Move Shop:**
  - **Tap-to-Pet Animation:** Tap directly on the cat to trigger a multi-frame hand-drawn expression cycle (`pet-happy.jpg` / `pet-purr.jpg`) with scattered `purrr`, `happy`, `mrrp`, `cozy`, and heart floaters. Bonding only (zero XP, stats, or coins).
  - **Stat-Specific Food Store:** Spend coins on **HP Foods** (*Salmon Bowl*, *Bone Broth*), **Agility Foods** (*Matcha Milk*, *Berry Boost*), and **Power Foods** (*Protein Shake*, *Chicken & Rice*).
  - **Tiered XP & Evolution Curve:** Fast first evolution to Stage 2 (`Lv 1–4`: `80 / 115 / 150 / 185 XP`), then steeper progression for Stages 3–5 (`Lv 5–9`: `280–580 XP`, `Lv 10+`: `+110 XP/level`). Every 5 levels evolves the cat (`level-1.jpg` → `level-5.jpg`) and grants **`+20 HP / +20 Agility / +20 Power`**.
  - **Move Shop & Custom Loadout:** Unlock 6 gym-themed moves (*Deadlift Slam*, *Pre-Workout Surge*, *Cardio Flurry*, *Iron Spotter*, *Protein Drain*, *PR Roar*) alongside the 3 starters (*Power Strike*, *Swift Dash*, *Guard*) and equip up to 3 active battle moves.
- **Arena Leaderboard & Animated Battles:** Optional **Sync to Leaderboard** with unique `username`, XP-ranked leaderboard, Agility `FIRST STRIKE` advantage, glowing custom move animations, cooldowns, buffs/debuffs, opponent AI special moves, and post-battle XP/coin/win sync (`+60 XP` / `+35 coins` win, `+15 XP` / `+10 coins` participation, scaled by streak multiplier).

## Game Progression Summary
- **Starting Cat (Lv 1):** `HP 100`, `Agility 15`, `Power 15`, `95 coins`, `1× Bone Broth`
- **Per Level Up:** `+4 HP`, `+2 Agility`, `+2 Power`
- **Every 5 Levels (Evolution):** `+20 HP`, `+20 Agility`, `+20 Power` (Stages: *Kitten*, *Scout*, *Steady Athlete*, *Strider*, *Guardian*)
- **XP Formula:**
  - `Lv 1–4`: `80 + (level - 1) × 35` *(530 XP total to Stage 2)*
  - `Lv 5–9`: `280 + (level - 5) × 75`
  - `Lv 10+`: `680 + (level - 10) × 110`

## Open-source exercise dataset credits
1. `hasaneyldrm/exercises-dataset` — primary looping GIF dataset
2. `ExerciseDB Open v1` (`oss.exercisedb.dev`) — keyless secondary GIFs
3. `yuhonas/free-exercise-db` — fallback dual-frame photography (`800ms` cycle)
