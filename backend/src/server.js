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

const PLAN_EXERCISE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    setsReps: { type: Type.STRING },
    restTime: { type: Type.STRING },
    muscle: { type: Type.STRING },
    equipment: { type: Type.STRING },
    estimatedMinutes: { type: Type.NUMBER },
    secondaryMuscles: { type: Type.ARRAY, items: { type: Type.STRING } },
    instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ['name', 'setsReps', 'restTime', 'muscle', 'equipment', 'estimatedMinutes', 'instructions'],
};

const DAILY_PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    planTitle: { type: Type.STRING },
    planMinutes: { type: Type.NUMBER },
    introMessage: { type: Type.STRING },
    exercises: { type: Type.ARRAY, items: PLAN_EXERCISE_SCHEMA },
  },
  required: ['planTitle', 'planMinutes', 'introMessage', 'exercises'],
};

const KRIS_CHAT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: { type: Type.STRING },
    includePlan: { type: Type.BOOLEAN },
    planTitle: { type: Type.STRING },
    planMinutes: { type: Type.NUMBER },
    exercises: { type: Type.ARRAY, items: PLAN_EXERCISE_SCHEMA },
  },
  required: ['reply', 'includePlan'],
};

function sanitizeExercises(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      name: String(item.name || 'Movement').trim(),
      setsReps: String(item.setsReps || '3 × 10').trim(),
      restTime: String(item.restTime || '60s rest').trim(),
      muscle: String(item.muscle || 'Full Body').trim(),
      equipment: String(item.equipment || 'Bodyweight').trim(),
      estimatedMinutes: Math.max(1, Math.round(Number(item.estimatedMinutes || 4) || 4)),
      secondaryMuscles: Array.isArray(item.secondaryMuscles)
        ? item.secondaryMuscles.map((m) => String(m)).slice(0, 3)
        : [],
      instructions: Array.isArray(item.instructions)
        ? item.instructions.map((s) => String(s).trim()).filter(Boolean).slice(0, 5)
        : ['Move calmly with steady breathing and controlled form.'],
    }))
    .slice(0, 6);
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'gymmo-backend',
    model: GEMINI_MODEL,
    geminiConfigured: getApiKey().length > 0,
  });
});

app.post('/api/kris/plan', async (req, res) => {
  const { user, timeCommitment, equipment } = req.body || {};

  const safeTime = timeCommitment || '20 mins';
  const safeEquipment = equipment || 'No Equipment (Home)';
  const safeName = (user?.name || 'friend').trim() || 'friend';
  const safeGoal = GOAL_LABELS[user?.goal] || 'Build consistency';
  const isBeginner = user?.isBeginner ?? true;

  const ai = getClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the backend',
      code: 'GEMINI_UNAVAILABLE',
    });
    return;
  }

  const prompt = [
    `Create a personalized, beginner-safe daily workout plan for ${safeName}.`,
    `Goal: ${safeGoal}.`,
    `Experience: ${isBeginner ? 'Complete beginner' : 'Has some experience'}.`,
    `Time available today: ${safeTime}.`,
    `Available equipment: ${safeEquipment}.`,
    `Exercise count: ${safeTime === '10 mins' ? '3' : safeTime === '45+ mins' ? '5 to 6' : '4'}.`,
    `Rules: Keep exercises practical and safe. Include realistic setsReps (e.g. "3 × 10"), restTime (e.g. "60s rest"), and 3 short form cues each. Zero medical claims, zero extreme diets, zero emojis, no hype phrases.`,
  ].join('\n');

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: DAILY_PLAN_SCHEMA,
        temperature: 0.6,
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) throw new Error('Empty Gemini response');
    const parsed = JSON.parse(rawText);
    const exercises = sanitizeExercises(parsed.exercises);
    if (exercises.length === 0) throw new Error('No exercises returned');

    res.json({
      planTitle: String(parsed.planTitle || "Today's plan").trim(),
      planMinutes:
        Math.round(Number(parsed.planMinutes || 0)) ||
        exercises.reduce((sum, e) => sum + e.estimatedMinutes, 0),
      introMessage: String(parsed.introMessage || 'Your plan is ready.').trim(),
      exercises,
      source: 'gemini',
      model: GEMINI_MODEL,
    });
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Gemini request failed',
      code: 'GEMINI_ERROR',
    });
  }
});

app.post('/api/kris/chat', async (req, res) => {
  const { history, message, user, currentPlanTitle } = req.body || {};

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

  const safeGoal = GOAL_LABELS[user?.goal] || 'Build consistency';
  const systemInstruction = [
    'You are Kris, a calm, friendly, supportive fitness companion inside the mobile app Gymmo.',
    'User context:',
    `- Name: ${user?.name || 'friend'}`,
    `- Goal: ${safeGoal}`,
    `- Experience: ${user?.isBeginner ? 'Complete beginner' : 'Has some gym experience'}`,
    `- Daily time commitment: ${user?.timeCommitment || 'Not chosen yet'}`,
    `- Equipment: ${user?.equipment || 'Not chosen yet'}`,
    `- Current dashboard plan title: ${currentPlanTitle || 'None yet'}`,
    'Style rules:',
    '- Speak concisely, warmly, and practically like a helpful human coach (2-4 short sentences).',
    '- Keep advice guilt-free and safe: ZERO medical claims, ZERO extreme diets, ZERO stressful calorie counting, ZERO emojis, ZERO hype cliches.',
    '- If the user asks about food or eating around a workout, share simple, realistic meal/snack ideas without calorie math.',
    "- If the user wants a workout, wants to adjust today's plan, is tired, missed a day, or wants to swap an exercise, set includePlan=true and provide a tailored routine matching their equipment and time.",
    '- Otherwise set includePlan=false.',
  ].join('\n');

  const safeHistory = Array.isArray(history) ? history.slice(-6) : [];
  const transcript = safeHistory
    .map((m) => `${m.role === 'user' ? 'User' : 'Kris'}: ${m.text}`)
    .join('\n');
  const prompt = `${transcript ? `${transcript}\n` : ''}User: ${userMessage}`;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: KRIS_CHAT_SCHEMA,
        temperature: 0.65,
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) throw new Error('Empty Gemini chat response');
    const parsed = JSON.parse(rawText);
    const replyText = String(parsed.reply || '').trim();
    if (!replyText) throw new Error('Missing reply text');

    const includePlan = Boolean(parsed.includePlan);
    const exercises = includePlan ? sanitizeExercises(parsed.exercises) : [];

    res.json({
      text: replyText,
      planTitle: exercises.length ? String(parsed.planTitle || 'Updated plan').trim() : undefined,
      planMinutes: exercises.length
        ? Math.round(Number(parsed.planMinutes || 0)) ||
          exercises.reduce((sum, e) => sum + e.estimatedMinutes, 0)
        : undefined,
      planItems: exercises.length ? exercises : undefined,
      source: 'gemini',
      model: GEMINI_MODEL,
    });
  } catch (err) {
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
