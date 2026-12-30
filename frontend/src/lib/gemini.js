import { generateKrisReply } from '../data/kris.js';

export function getApiBaseUrl() {
  const configured = import.meta.env.VITE_API_URL;
  if (typeof configured === 'string' && configured.trim()) {
    return configured.trim().replace(/\/+$/, '');
  }
  return 'http://localhost:8787';
}

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/health`);
    if (!res.ok) return { online: false, geminiConfigured: false, model: '' };
    const data = await res.json();
    return {
      online: Boolean(data.ok),
      geminiConfigured: Boolean(data.geminiConfigured),
      model: data.model || 'gemini-3.5-flash-lite',
    };
  } catch {
    return { online: false, geminiConfigured: false, model: '' };
  }
}

function ex(name, setsReps, restSeconds, muscle, equipment, estimatedMinutes, secondaryMuscles, instructions) {
  return {
    name,
    setsReps,
    restTime: `${restSeconds}s rest`,
    restSeconds,
    muscle,
    equipment,
    estimatedMinutes,
    secondaryMuscles,
    instructions,
  };
}

// Goal-aware, 1-2 body-part local fallback gym splits (4 focused exercises per day)
function buildLocalWeeklyPlan(user, daysPerWeek) {
  const safeDays = Math.min(6, Math.max(3, Number(daysPerWeek || 4)));
  const goal = user.goal || 'consistency';
  const sets = user.isBeginner ? 3 : goal === 'build_muscle' ? 4 : 3;
  const repRange =
    goal === 'build_muscle'
      ? user.isBeginner ? '10' : '8'
      : goal === 'lose_fat'
        ? '12'
        : goal === 'stay_active'
          ? '10'
          : '10';
  const restBase =
    goal === 'build_muscle' ? 75 : goal === 'lose_fat' ? 45 : 60;
  const restMain = restBase + (goal === 'build_muscle' ? 15 : 0);
  const name = (user.name || '').trim() || 'friend';
  const goalNote =
    goal === 'build_muscle'
      ? 'higher effort sets and longer rest'
      : goal === 'lose_fat'
        ? 'higher reps and shorter rest'
        : goal === 'stay_active'
          ? 'smooth tempo and balanced recovery'
          : 'approachable volume to build the habit';

  const chestAndTriceps = {
    focus: 'Chest & Triceps',
    muscleGroups: ['Chest', 'Triceps'],
    exercises: [
      ex(
        'Dumbbell Bench Press',
        `${sets} × ${repRange}`,
        restMain,
        'Chest',
        'Dumbbell',
        8,
        ['Triceps', 'Shoulders'],
        [
          'Keep shoulder blades gently down on the bench.',
          'Lower dumbbells smoothly until elbows dip slightly below your chest.',
          'Press up cleanly without banging weights together.',
        ],
      ),
      ex(
        'Incline Dumbbell Press',
        `3 × ${repRange}`,
        restBase,
        'Chest',
        'Dumbbell',
        7,
        ['Shoulders', 'Triceps'],
        ['Set bench to about 30 degrees, lower with control, press smoothly up.'],
      ),
      ex(
        'Cable Chest Fly',
        `3 × ${goal === 'lose_fat' ? '15' : '12'}`,
        restBase,
        'Chest',
        'Cable',
        6,
        ['Front Delts'],
        ['Keep a soft bend in elbows and bring hands together smoothly in front of chest.'],
      ),
      ex(
        'Triceps Rope Pushdown',
        `3 × ${goal === 'lose_fat' ? '15' : '12'}`,
        Math.max(40, restBase - 15),
        'Arms',
        'Cable',
        5,
        ['Triceps'],
        ['Pin elbows gently beside ribs and extend hands straight down.'],
      ),
    ],
  };

  const chestOnly = {
    focus: 'Chest',
    muscleGroups: ['Chest'],
    exercises: [
      ex(
        user.isBeginner ? 'Dumbbell Bench Press' : 'Barbell Bench Press',
        `${sets} × ${user.isBeginner ? '10' : '8'}`,
        90,
        'Chest',
        user.isBeginner ? 'Dumbbell' : 'Barbell',
        8,
        ['Triceps', 'Front Delts'],
        ['Keep feet flat, lower bar or dumbbells with calm control, press straight up.'],
      ),
      ex(
        'Incline Dumbbell Press',
        '3 × 10',
        60,
        'Chest',
        'Dumbbell',
        7,
        ['Shoulders', 'Triceps'],
        ['30-degree incline, lower slowly to upper chest.'],
      ),
      ex(
        'Cable Chest Fly',
        '3 × 12',
        60,
        'Chest',
        'Cable',
        6,
        ['Front Delts'],
        ['Soft elbows, gentle squeeze at the center.'],
      ),
      ex(
        'Incline Push-Up',
        '2 × 12',
        45,
        'Chest',
        'Bodyweight',
        4,
        ['Triceps'],
        ['Straight body line, controlled tempo to finish.'],
      ),
    ],
  };

  const backAndBiceps = {
    focus: 'Back & Biceps',
    muscleGroups: ['Back', 'Biceps'],
    exercises: [
      ex(
        'Lat Pulldown',
        `${sets} × ${repRange}`,
        restMain,
        'Back',
        'Cable',
        7,
        ['Biceps', 'Upper Back'],
        ['Grip just outside shoulders, pull elbows down toward your sides.'],
      ),
      ex(
        'Seated Cable Row',
        `3 × ${repRange}`,
        restBase,
        'Back',
        'Cable',
        7,
        ['Biceps', 'Rear Delts'],
        ['Sit tall and pull handle to lower ribs without leaning far back.'],
      ),
      ex(
        'Single-Arm Dumbbell Row',
        `3 × ${repRange} each`,
        restBase,
        'Back',
        'Dumbbell',
        7,
        ['Biceps'],
        ['Keep back flat and drive dumbbell toward your hip bone.'],
      ),
      ex(
        'Dumbbell Bicep Curl',
        `3 × ${goal === 'lose_fat' ? '15' : '12'}`,
        Math.max(40, restBase - 15),
        'Arms',
        'Dumbbell',
        5,
        ['Forearms'],
        ['Elbows stay quiet near ribs; lower all the way down slowly.'],
      ),
    ],
  };

  const backOnly = {
    focus: 'Back',
    muscleGroups: ['Back'],
    exercises: [
      ex(
        'Lat Pulldown',
        `${sets} × 10`,
        75,
        'Back',
        'Cable',
        7,
        ['Biceps'],
        ['Lead each rep by driving elbows down toward your ribs.'],
      ),
      ex(
        'Seated Cable Row',
        '3 × 10',
        60,
        'Back',
        'Cable',
        7,
        ['Biceps', 'Upper Back'],
        ['Squeeze shoulder blades together gently at the finish.'],
      ),
      ex(
        'Single-Arm Dumbbell Row',
        '3 × 10 each',
        60,
        'Back',
        'Dumbbell',
        7,
        ['Lats'],
        ['Brace cleanly on bench, full stretch at the bottom.'],
      ),
      ex(
        'Face Pull',
        '3 × 12',
        45,
        'Back',
        'Cable',
        5,
        ['Rear Delts'],
        ['Pull rope toward forehead with elbows high and relaxed neck.'],
      ),
    ],
  };

  const legsOnly = {
    focus: 'Legs',
    muscleGroups: ['Legs'],
    exercises: [
      ex(
        user.isBeginner ? 'Goblet Squat' : 'Barbell Back Squat',
        `${sets} × ${user.isBeginner ? '10' : '8'}`,
        90,
        'Legs',
        user.isBeginner ? 'Dumbbell' : 'Barbell',
        8,
        ['Glutes', 'Core'],
        ['Feet slightly wider than shoulders, heels flat, sit hips cleanly down.'],
      ),
      ex(
        'Romanian Deadlift',
        '3 × 10',
        75,
        'Legs',
        'Dumbbell',
        7,
        ['Hamstrings', 'Glutes'],
        ['Hinge hips back cleanly with weights close to your legs.'],
      ),
      ex(
        'Leg Press',
        '3 × 10',
        75,
        'Legs',
        'Machine',
        7,
        ['Quads', 'Glutes'],
        ['Lower until knees reach about 90 degrees, press smoothly without locking hard.'],
      ),
      ex(
        'Calf Raise',
        '3 × 15',
        45,
        'Legs',
        'Machine',
        5,
        ['Calves'],
        ['Pause briefly at top and lower gently all the way down.'],
      ),
    ],
  };

  const legsAndShoulders = {
    focus: 'Legs & Shoulders',
    muscleGroups: ['Legs', 'Shoulders'],
    exercises: [
      ex(
        user.isBeginner ? 'Goblet Squat' : 'Barbell Back Squat',
        `${sets} × 10`,
        90,
        'Legs',
        user.isBeginner ? 'Dumbbell' : 'Barbell',
        8,
        ['Glutes', 'Core'],
        ['Lower with control, heels planted, stand tall smoothly.'],
      ),
      ex(
        'Romanian Deadlift',
        '3 × 10',
        75,
        'Legs',
        'Dumbbell',
        7,
        ['Hamstrings', 'Glutes'],
        ['Flat back, hinge hips back until you feel a clean hamstring stretch.'],
      ),
      ex(
        'Dumbbell Shoulder Press',
        '3 × 10',
        60,
        'Arms',
        'Dumbbell',
        6,
        ['Shoulders', 'Triceps'],
        ['Press straight overhead without arching your lower back.'],
      ),
      ex(
        'Lateral Raise',
        '3 × 12',
        45,
        'Arms',
        'Dumbbell',
        5,
        ['Shoulders'],
        ['Raise lightly out to sides to shoulder height, lower calmly.'],
      ),
    ],
  };

  const shouldersOnly = {
    focus: 'Shoulders',
    muscleGroups: ['Shoulders'],
    exercises: [
      ex(
        'Dumbbell Shoulder Press',
        `${sets} × 10`,
        75,
        'Arms',
        'Dumbbell',
        7,
        ['Triceps'],
        ['Keep core braced and press smoothly overhead.'],
      ),
      ex(
        'Lateral Raise',
        '3 × 12',
        45,
        'Arms',
        'Dumbbell',
        5,
        ['Side Delts'],
        ['Soft elbows, lift to shoulder height without swinging.'],
      ),
      ex(
        'Face Pull',
        '3 × 12',
        45,
        'Back',
        'Cable',
        5,
        ['Rear Delts'],
        ['Pull rope evenly toward your forehead, elbows wide.'],
      ),
      ex(
        'Dumbbell Front Raise',
        '2 × 12',
        45,
        'Arms',
        'Dumbbell',
        5,
        ['Front Delts'],
        ['Lift light dumbbells calmly to chest/shoulder height.'],
      ),
    ],
  };

  const shouldersAndCardio = {
    focus: 'Shoulders & Cardio',
    muscleGroups: ['Shoulders', 'Cardio'],
    exercises: [
      ex(
        'Dumbbell Shoulder Press',
        '3 × 10',
        60,
        'Arms',
        'Dumbbell',
        7,
        ['Triceps'],
        ['Press smoothly overhead with calm breathing.'],
      ),
      ex(
        'Lateral Raise',
        '3 × 12',
        45,
        'Arms',
        'Dumbbell',
        5,
        ['Side Delts'],
        ['Control both the lift and lowering phase.'],
      ),
      ex(
        'Face Pull',
        '3 × 12',
        45,
        'Back',
        'Cable',
        5,
        ['Rear Delts'],
        ['Keep neck relaxed and elbows high.'],
      ),
      ex(
        'Incline Treadmill Walk',
        '1 × 15 min',
        60,
        'Full Body',
        'Machine',
        15,
        ['Cardio'],
        ['Steady brisk walk at a comfortable incline.'],
      ),
    ],
  };

  const bicepsAndTriceps = {
    focus: 'Biceps & Triceps',
    muscleGroups: ['Biceps', 'Triceps'],
    exercises: [
      ex(
        'Dumbbell Bicep Curl',
        '3 × 12',
        45,
        'Arms',
        'Dumbbell',
        6,
        ['Forearms'],
        ['Keep elbows steady beside your ribs.'],
      ),
      ex(
        'Hammer Curl',
        '3 × 12',
        45,
        'Arms',
        'Dumbbell',
        6,
        ['Biceps', 'Forearms'],
        ['Neutral palms facing inward, lower with calm control.'],
      ),
      ex(
        'Triceps Rope Pushdown',
        '3 × 12',
        45,
        'Arms',
        'Cable',
        6,
        ['Triceps'],
        ['Extend forearms smoothly down and control the return.'],
      ),
      ex(
        'Dumbbell Triceps Extension',
        '3 × 12',
        45,
        'Arms',
        'Dumbbell',
        6,
        ['Triceps'],
        ['Hold one dumbbell overhead and bend only at the elbows.'],
      ),
    ],
  };

  const cardioAndCore = {
    focus: 'Cardio & Core',
    muscleGroups: ['Cardio', 'Core'],
    exercises: [
      ex(
        'Incline Treadmill Walk',
        '1 × 15 min',
        60,
        'Full Body',
        'Machine',
        15,
        ['Cardio'],
        ['Steady pace where speaking short sentences feels comfortable.'],
      ),
      ex(
        'Stationary Bike',
        '1 × 10 min',
        60,
        'Full Body',
        'Machine',
        10,
        ['Cardio', 'Legs'],
        ['Light to moderate resistance, relaxed shoulders.'],
      ),
      ex(
        'Plank',
        '3 × 35 sec',
        45,
        'Core',
        'Bodyweight',
        4,
        ['Shoulders'],
        ['Hips level, steady calm breathing.'],
      ),
      ex(
        'Dead Bug',
        '3 × 8 each',
        45,
        'Core',
        'Bodyweight',
        4,
        ['Hip Flexors'],
        ['Keep your lower back softly resting on the mat.'],
      ),
    ],
  };

  let templates;
  if (safeDays === 3) {
    templates = [chestAndTriceps, backAndBiceps, legsAndShoulders];
  } else if (safeDays === 4) {
    templates = [chestAndTriceps, backAndBiceps, legsOnly, shouldersAndCardio];
  } else if (safeDays === 5) {
    templates = [chestAndTriceps, backAndBiceps, legsOnly, shouldersOnly, cardioAndCore];
  } else {
    templates = [chestOnly, backOnly, legsOnly, shouldersOnly, bicepsAndTriceps, cardioAndCore];
  }

  return {
    planName: `${safeDays}-day gym split`,
    overview: `Built a focused ${safeDays}-day split for ${name} (${goalNote}).`,
    days: templates.map((t, idx) => ({
      dayNumber: idx + 1,
      dayLabel: `Day ${idx + 1}`,
      focus: t.focus,
      muscleGroups: t.muscleGroups,
      estimatedMinutes: t.exercises.reduce((s, e) => s + e.estimatedMinutes, 0),
      exercises: t.exercises,
    })),
    source: 'local',
    model: 'local',
  };
}

async function fetchJsonWithRetry(url, options, retries = 2) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const res = await fetch(url, options);
      if (!res.ok) throw new Error(`Backend HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 1800 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

export function warmupBackend() {
  try {
    fetch(`${getApiBaseUrl()}/api/health`).catch(() => {});
  } catch {
    // Ignore warmup failures
  }
}

export async function generateWeeklyPlanWithGemini(user, daysPerWeek) {
  try {
    const data = await fetchJsonWithRetry(`${getApiBaseUrl()}/api/kris/weekly-plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user, daysPerWeek }),
    });
    if (!Array.isArray(data.days) || data.days.length === 0) {
      throw new Error('Invalid weekly plan response');
    }
    return { ...data, source: 'gemini' };
  } catch (err) {
    console.warn('[Gymmo] Weekly plan fell back to local template:', err?.message || err);
    return buildLocalWeeklyPlan(user, daysPerWeek);
  }
}

export async function chatWithKrisGemini(
  history,
  userMessage,
  user,
  currentPlanTitle,
  activeExercises = [],
) {
  try {
    const data = await fetchJsonWithRetry(`${getApiBaseUrl()}/api/kris/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        history: history.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        message: userMessage,
        user,
        currentPlanTitle,
        activeExercises: (activeExercises || []).map((e) => ({
          name: e.name,
          setsReps: e.setsReps,
          muscle: e.muscle,
          restTime: e.restTime || '60s rest',
        })),
      }),
    });
    if (!data.text) throw new Error('Invalid chat response');
    return { ...data, source: 'gemini' };
  } catch (err) {
    console.warn('[Gymmo] Kris chat fell back to local reply:', err?.message || err);
    const local = generateKrisReply(userMessage, user, activeExercises);
    return { ...local, source: 'local' };
  }
}
