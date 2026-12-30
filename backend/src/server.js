import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI, Type } from '@google/genai';

// Official Flash-Lite text model ID (can also be overridden via GEMINI_MODEL in .env)
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
const PORT = Number(process.env.PORT || 8787);

const GOAL_LABELS = {
  consistency: 'Build consistency',
  lose_fat: 'Lose fat',
  build_muscle: 'Build muscle',
  stay_active: 'Stay active & fit',
};

// Classic, real-world 1–2 body-part splits (never random mixed exercises)
const SPLIT_BLUEPRINTS = {
  3: [
    'Day 1: Chest & Triceps',
    'Day 2: Back & Biceps',
    'Day 3: Legs & Shoulders (include 1 light 10-min cardio finisher as the final item)',
  ],
  4: [
    'Day 1: Chest & Triceps',
    'Day 2: Back & Biceps',
    'Day 3: Legs',
    'Day 4: Shoulders & Cardio',
  ],
  5: [
    'Day 1: Chest & Triceps',
    'Day 2: Back & Biceps',
    'Day 3: Legs',
    'Day 4: Shoulders',
    'Day 5: Cardio & Core',
  ],
  6: [
    'Day 1: Chest',
    'Day 2: Back',
    'Day 3: Legs',
    'Day 4: Shoulders',
    'Day 5: Biceps & Triceps',
    'Day 6: Cardio & Core',
  ],
};

const rawOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const app = express();
app.use(express.json({ limit: '512kb' }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || rawOrigins.includes('*') || rawOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS blocked origin: ${origin}`));
    },
  }),
);

function getApiKey() {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key || key === 'your_gemini_api_key_here') return '';
  return key;
}

function getClient() {
  const apiKey = getApiKey();
  if (!apiKey) return null;
  try {
    return new GoogleGenAI({ apiKey });
  } catch {
    return null;
  }
}

// Compact schema keeps Flash-Lite JSON reliable and fast (extra fields inferred server-side)
const COMPACT_EXERCISE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    setsReps: { type: Type.STRING },
    restTime: { type: Type.STRING },
    muscle: { type: Type.STRING },
    equipment: { type: Type.STRING },
  },
  required: ['name', 'setsReps', 'restTime', 'muscle', 'equipment'],
};

const WEEKLY_DAY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    dayNumber: { type: Type.NUMBER },
    dayLabel: { type: Type.STRING },
    focus: { type: Type.STRING },
    muscleGroups: { type: Type.ARRAY, items: { type: Type.STRING } },
    exercises: { type: Type.ARRAY, items: COMPACT_EXERCISE_SCHEMA },
  },
  required: ['dayNumber', 'dayLabel', 'focus', 'muscleGroups', 'exercises'],
};

const WEEKLY_PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    planName: { type: Type.STRING },
    overview: { type: Type.STRING },
    days: { type: Type.ARRAY, items: WEEKLY_DAY_SCHEMA },
  },
  required: ['planName', 'overview', 'days'],
};

const KRIS_CHAT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: { type: Type.STRING },
    planTitle: { type: Type.STRING },
    exercises: { type: Type.ARRAY, items: COMPACT_EXERCISE_SCHEMA },
  },
  required: ['reply', 'exercises'],
};

function parseRestSeconds(restTime, restSeconds) {
  const num = Number(restSeconds);
  if (Number.isFinite(num) && num >= 15 && num <= 240) return Math.round(num);
  const match = String(restTime || '').match(/(\d+)/);
  if (match) {
    const val = Number(match[1]);
    if (val >= 15 && val <= 240) return val;
  }
  return 60;
}

function safeParseJson(text) {
  if (!text) throw new Error('Empty Gemini response');
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error(`Invalid JSON from Gemini: ${cleaned.slice(0, 140)}`);
  }
}

function sanitizeExercises(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && typeof item === 'object' && item.name)
    .map((item) => {
      const restTime = String(item.restTime || '60s rest').trim();
      const restSeconds = parseRestSeconds(restTime, item.restSeconds);
      return {
        name: String(item.name || 'Movement').trim(),
        setsReps: String(item.setsReps || '3 × 10').trim(),
        restTime: restTime.includes('s') || restTime.includes('min') ? restTime : `${restSeconds}s rest`,
        restSeconds,
        muscle: String(item.muscle || 'Full Body').trim(),
        equipment: String(item.equipment || 'Dumbbell').trim(),
        estimatedMinutes: Math.max(3, Math.round(Number(item.estimatedMinutes || 6) || 6)),
        secondaryMuscles: Array.isArray(item.secondaryMuscles)
          ? item.secondaryMuscles.map((m) => String(m)).slice(0, 3)
          : [],
        instructions: Array.isArray(item.instructions) && item.instructions.length
          ? item.instructions.map((s) => String(s).trim()).filter(Boolean).slice(0, 4)
          : [
              'Start with a comfortable light weight so your form stays steady.',
              'Control both the lowering and lifting parts of every rep.',
              'Stop immediately if anything feels sharp or uncomfortable.',
            ],
      };
    })
    .slice(0, 4);
}

function buildKrisSystemInstruction(user, currentPlanSummary, activeExercises) {
  const safeGoal = GOAL_LABELS[user?.goal] || 'Build consistency';
  const days = user?.daysPerWeek ? `${user.daysPerWeek} days per week` : '4 days per week';
  const activeList = Array.isArray(activeExercises) && activeExercises.length
    ? activeExercises
        .map((e) => `  - ${e.name} (${e.setsReps}, ${e.muscle}, ${e.restTime || '60s rest'})`)
        .join('\n')
    : '  (No exercises loaded yet)';

  return [
    'You are Kris, a smart, empathetic, practical personal gym coach inside the mobile app Gymmo.',
    'Setting: Standard full gym (barbells, dumbbells, cables, machines, cardio equipment).',
    'User profile:',
    `- Name: ${user?.name || 'friend'}`,
    `- Gym Goal: ${safeGoal}`,
    `- Experience: ${user?.isBeginner ? 'Complete beginner' : 'Has some gym experience'}`,
    `- Weekly Split Commitment: ${days}`,
    currentPlanSummary ? `- Active Day: ${currentPlanSummary}` : '',
    'Active Day Exercises currently on user Dashboard:',
    activeList,
    'How to respond like a GREAT coach:',
    '- Always respond specifically to what the user just asked. Never give a generic copy-paste workout when they ask for a tweak!',
    '- If they want "less", "lighter", "shorter", "little", or say they are tired/sore: ACTUALLY reduce volume (e.g. 2–3 exercises or 2 × 8 sets/reps with easier variations) from their active day.',
    '- If they mention mild pain or discomfort: first show brief empathy and advise stopping if pain is sharp or seeing a doctor/PT for ongoing pain, AND STILL give a genuinely gentler, pain-free adjusted routine (avoiding heavy loading on the sore area) so they get practical help.',
    '- If they want to swap an exercise or target 1–2 body parts, return 3–4 focused gym exercises matching only those body parts.',
    '- If the user is only asking a question (e.g. food/nutrition around workouts, rest, motivation) and NOT asking for a workout change, return `exercises: []` and empty `planTitle: ""`.',
    '- Keep `reply` concise, natural, human (2-3 short sentences). No emojis, no em dashes, no markdown, no hype cliches, no extreme diets, no calorie math.',
  ]
    .filter(Boolean)
    .join('\n');
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'gymmo-backend',
    model: GEMINI_MODEL,
    geminiConfigured: getApiKey().length > 0,
  });
});

app.post('/api/kris/weekly-plan', async (req, res) => {
  const { user, daysPerWeek } = req.body || {};

  const safeDays = Math.min(6, Math.max(3, Math.round(Number(daysPerWeek || user?.daysPerWeek || 4))));
  const safeUser = {
    name: (user?.name || 'friend').trim() || 'friend',
    goal: user?.goal || 'consistency',
    isBeginner: user?.isBeginner ?? true,
    daysPerWeek: safeDays,
  };

  const ai = getClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the backend',
      code: 'GEMINI_UNAVAILABLE',
    });
    return;
  }

  const blueprintLines = (SPLIT_BLUEPRINTS[safeDays] || SPLIT_BLUEPRINTS[4]).join('\n');
  const systemInstruction = buildKrisSystemInstruction(safeUser, null, []);
  const prompt = [
    `Create a strict ${safeDays}-day gym split for ${safeUser.name} (${GOAL_LABELS[safeUser.goal] || 'Build consistency'}, ${safeUser.isBeginner ? 'beginner' : 'experienced'}).`,
    'Follow this EXACT day-by-day body-part split (1 or 2 body parts per day ONLY):',
    blueprintLines,
    'Return strictly 4 standard gym exercises per day belonging directly to that day focus.',
    'Keep planName short (2-4 words) and overview to 1-2 short sentences.',
  ].join('\n');

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: WEEKLY_PLAN_SCHEMA,
        temperature: 0.4,
        maxOutputTokens: 2048,
      },
    });

    const parsed = safeParseJson(response.text);
    const rawDays = Array.isArray(parsed.days) ? parsed.days : [];
    const days = rawDays
      .map((d, idx) => {
        const exercises = sanitizeExercises(d.exercises);
        return {
          dayNumber: Number(d.dayNumber || idx + 1),
          dayLabel: String(d.dayLabel || `Day ${idx + 1}`).trim(),
          focus: String(d.focus || 'Focused Day').trim(),
          muscleGroups: Array.isArray(d.muscleGroups)
            ? d.muscleGroups.map((m) => String(m).trim()).filter(Boolean).slice(0, 3)
            : [],
          estimatedMinutes: exercises.reduce((sum, e) => sum + e.estimatedMinutes, 0),
          exercises,
        };
      })
      .filter((d) => d.exercises.length > 0)
      .slice(0, 6);

    if (days.length === 0) throw new Error('No workout days returned');

    res.json({
      planName: String(parsed.planName || `${safeDays}-day gym split`).trim(),
      overview: String(
        parsed.overview || `A focused ${safeDays}-day split targeting 1–2 body parts each day.`,
      ).trim(),
      days,
      source: 'gemini',
      model: GEMINI_MODEL,
    });
  } catch (err) {
    console.error('[weekly-plan error]:', err?.message || err);
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Gemini weekly plan failed',
      code: 'GEMINI_ERROR',
    });
  }
});

app.post('/api/kris/chat', async (req, res) => {
  const { history, message, user, currentPlanTitle, activeExercises } = req.body || {};

  const userMessage = String(message || '').trim();
  if (!userMessage) {
    res.status(400).json({ error: 'message is required' });
    return;
  }

  const ai = getClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the backend',
      code: 'GEMINI_UNAVAILABLE',
    });
    return;
  }

  const systemInstruction = buildKrisSystemInstruction(user, currentPlanTitle, activeExercises);
  const safeHistory = Array.isArray(history) ? history.slice(-6) : [];
  const transcript = safeHistory
    .map((m) => `${m.role === 'user' ? 'User' : 'Kris'}: ${m.text}`)
    .join('\n');
  const prompt = `${transcript ? `${transcript}\n` : ''}User: ${userMessage}\nReturn valid JSON matching the schema.`;

  async function callChat(temperature) {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: KRIS_CHAT_SCHEMA,
        temperature,
        maxOutputTokens: 900,
      },
    });
    const parsed = safeParseJson(response.text);
    const replyText = String(parsed.reply || '').trim();
    if (!replyText) throw new Error('Missing reply text');
    return { parsed, replyText };
  }

  try {
    let outcome;
    try {
      outcome = await callChat(0.5);
    } catch (firstErr) {
      console.warn('[chat retry after parse/api issue]:', firstErr?.message || firstErr);
      outcome = await callChat(0.25);
    }

    const exercises = sanitizeExercises(outcome.parsed.exercises);
    res.json({
      text: outcome.replyText,
      planTitle: exercises.length
        ? String(outcome.parsed.planTitle || 'Adjusted plan').trim()
        : undefined,
      planMinutes: exercises.length
        ? exercises.reduce((sum, e) => sum + e.estimatedMinutes, 0)
        : undefined,
      planItems: exercises.length ? exercises : undefined,
      source: 'gemini',
      model: GEMINI_MODEL,
    });
  } catch (err) {
    console.error('[chat error]:', err?.message || err);
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Gemini chat failed',
      code: 'GEMINI_ERROR',
    });
  }
});

app.listen(PORT, () => {
  const configured = getApiKey().length > 0 ? 'configured' : 'missing (local fallback mode)';
  console.log(
    `Gymmo backend running on http://localhost:${PORT} · Model: ${GEMINI_MODEL} · Gemini key: ${configured}`,
  );
});
