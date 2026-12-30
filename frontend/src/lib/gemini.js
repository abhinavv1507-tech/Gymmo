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

function buildLocalCommitmentPlan(user, timeCommitment, equipment) {
  const name = (user.name || '').trim() || 'friend';
  const targetMinutes =
    timeCommitment === '10 mins'
      ? 10
      : timeCommitment === '20 mins'
        ? 19
        : timeCommitment === '30 mins'
          ? 28
          : 42;

  const isHome = equipment === 'No Equipment (Home)';
  const isDumbbells = equipment === 'Dumbbells';
  const sets = timeCommitment === '10 mins' ? 2 : timeCommitment === '45+ mins' ? 4 : 3;

  let exercises;
  let planTitle;

  if (isHome) {
    planTitle = timeCommitment === '10 mins' ? 'Quick home reset' : 'Home bodyweight flow';
    exercises = [
      {
        name: 'Bodyweight Squat',
        setsReps: `${sets} × ${user.isBeginner ? '10' : '14'}`,
        restTime: '45s rest',
        muscle: 'Legs',
        equipment: 'Bodyweight',
        estimatedMinutes: Math.max(2, Math.round(targetMinutes * 0.25)),
        secondaryMuscles: ['Glutes'],
        instructions: [
          'Stand with feet shoulder-width apart and heels flat.',
          'Sit hips back and down at a calm pace.',
          'Press evenly through both feet to stand tall.',
        ],
      },
      {
        name: user.isBeginner ? 'Incline Push-Up' : 'Push-Up',
        setsReps: `${sets} × ${user.isBeginner ? '8' : '12'}`,
        restTime: '60s rest',
        muscle: 'Chest',
        equipment: 'Bodyweight',
        estimatedMinutes: Math.max(2, Math.round(targetMinutes * 0.25)),
        secondaryMuscles: ['Triceps', 'Shoulders'],
        instructions: [
          'Place hands slightly wider than shoulders on a sturdy surface or floor.',
          'Keep a straight line from shoulders through heels.',
          'Lower slowly and press smoothly back up.',
        ],
      },
      {
        name: 'Glute Bridge',
        setsReps: `${sets} × 12`,
        restTime: '45s rest',
        muscle: 'Legs',
        equipment: 'Bodyweight',
        estimatedMinutes: Math.max(2, Math.round(targetMinutes * 0.25)),
        secondaryMuscles: ['Hamstrings', 'Lower Back'],
        instructions: [
          'Lie on your back with knees bent and feet flat.',
          'Lift hips through your heels until torso is straight.',
          'Pause for a beat, then lower with control.',
        ],
      },
      {
        name: user.isBeginner ? 'Dead Bug' : 'Plank',
        setsReps: user.isBeginner ? '2 × 8 each' : `${sets} × 35 sec`,
        restTime: '45s rest',
        muscle: 'Core',
        equipment: 'Bodyweight',
        estimatedMinutes: Math.max(2, Math.round(targetMinutes * 0.25)),
        secondaryMuscles: ['Hip Flexors'],
        instructions: user.isBeginner
          ? [
              'Keep lower back softly pressed into the floor.',
              'Extend opposite arm and leg out slowly.',
              'Return to center before switching sides.',
            ]
          : [
              'Set forearms beneath shoulders with hips level.',
              'Breathe calmly and keep your neck relaxed.',
            ],
      },
    ];
  } else if (isDumbbells) {
    planTitle = user.goal === 'build_muscle' ? 'Dumbbell strength' : 'Dumbbell full-body';
    exercises = [
      {
        name: 'Goblet Squat',
        setsReps: `${sets} × 10`,
        restTime: '60s rest',
        muscle: 'Legs',
        equipment: 'Dumbbell',
        estimatedMinutes: Math.max(3, Math.round(targetMinutes * 0.24)),
        secondaryMuscles: ['Glutes', 'Core'],
        instructions: [
          'Cup one dumbbell close against your chest with both palms.',
          'Lower hips comfortably between knees with chest tall.',
          'Drive through your whole foot to stand back up.',
        ],
      },
      {
        name: 'Dumbbell Bench Press',
        setsReps: `${sets} × 10`,
        restTime: '60s rest',
        muscle: 'Chest',
        equipment: 'Dumbbell',
        estimatedMinutes: Math.max(3, Math.round(targetMinutes * 0.24)),
        secondaryMuscles: ['Triceps', 'Shoulders'],
        instructions: [
          'Lie flat with dumbbells held comfortably above chest.',
          'Lower elbows gently to about 45 degrees from ribs.',
          'Press smoothly back up without rushing.',
        ],
      },
      {
        name: 'Single-Arm Dumbbell Row',
        setsReps: `${sets} × 10 each`,
        restTime: '60s rest',
        muscle: 'Back',
        equipment: 'Dumbbell',
        estimatedMinutes: Math.max(3, Math.round(targetMinutes * 0.24)),
        secondaryMuscles: ['Biceps', 'Rear Delts'],
        instructions: [
          'Rest one hand and knee on a bench, keeping back flat.',
          'Pull the dumbbell toward your hip with elbow close.',
          'Lower with full control before switching sides.',
        ],
      },
      {
        name: 'Romanian Deadlift',
        setsReps: `${sets} × 10`,
        restTime: '60s rest',
        muscle: 'Legs',
        equipment: 'Dumbbell',
        estimatedMinutes: Math.max(2, Math.round(targetMinutes * 0.28)),
        secondaryMuscles: ['Glutes', 'Lower Back'],
        instructions: [
          'Keep dumbbells close along your thighs with knees softly unlocked.',
          'Push hips straight back until you feel a hamstring stretch.',
          'Stand tall by bringing hips forward smoothly.',
        ],
      },
    ];
  } else {
    planTitle = user.isBeginner ? 'Beginner gym start' : 'Full gym session';
    exercises = [
      {
        name: user.isBeginner ? 'Goblet Squat' : 'Barbell Back Squat',
        setsReps: `${sets} × ${user.isBeginner ? '10' : '8'}`,
        restTime: '90s rest',
        muscle: 'Legs',
        equipment: user.isBeginner ? 'Dumbbell' : 'Barbell',
        estimatedMinutes: Math.max(4, Math.round(targetMinutes * 0.25)),
        secondaryMuscles: ['Glutes', 'Core'],
        instructions: [
          'Set feet about shoulder-width apart and brace your midsection.',
          'Lower under steady control while heels stay flat.',
          'Press through mid-foot to stand back up.',
        ],
      },
      {
        name: 'Dumbbell Bench Press',
        setsReps: `${sets} × 10`,
        restTime: '75s rest',
        muscle: 'Chest',
        equipment: 'Dumbbell',
        estimatedMinutes: Math.max(3, Math.round(targetMinutes * 0.22)),
        secondaryMuscles: ['Triceps', 'Shoulders'],
        instructions: [
          'Keep feet planted and shoulder blades resting on the bench.',
          'Lower dumbbells smoothly until elbows dip below torso.',
          'Press up cleanly without banging weights together.',
        ],
      },
      {
        name: 'Lat Pulldown',
        setsReps: `${sets} × 10`,
        restTime: '60s rest',
        muscle: 'Back',
        equipment: 'Cable',
        estimatedMinutes: Math.max(3, Math.round(targetMinutes * 0.22)),
        secondaryMuscles: ['Biceps'],
        instructions: [
          'Hold the bar slightly wider than shoulders.',
          'Pull elbows down toward your sides until bar reaches upper chest.',
          'Control the bar back up to a comfortable stretch.',
        ],
      },
      {
        name: 'Plank',
        setsReps: `2 × ${user.isBeginner ? '30' : '45'} sec`,
        restTime: '45s rest',
        muscle: 'Core',
        equipment: 'Bodyweight',
        estimatedMinutes: Math.max(2, Math.round(targetMinutes * 0.16)),
        secondaryMuscles: ['Shoulders'],
        instructions: [
          'Forearms stacked beneath shoulders, hips level.',
          'Breathe steadily through the hold.',
        ],
      },
    ];
  }

  if (timeCommitment === '10 mins') {
    exercises = exercises.slice(0, 3);
  } else if (timeCommitment === '45+ mins') {
    exercises.push({
      name: 'Dumbbell Bicep Curl',
      setsReps: '3 × 12',
      restTime: '45s rest',
      muscle: 'Arms',
      equipment: isHome ? 'Bodyweight' : 'Dumbbell',
      estimatedMinutes: 5,
      secondaryMuscles: ['Forearms'],
      instructions: [
        'Keep elbows gently near your ribs.',
        'Lift smoothly and lower all the way down.',
      ],
    });
  }

  const totalMin = exercises.reduce((sum, e) => sum + e.estimatedMinutes, 0);

  return {
    planTitle,
    planMinutes: totalMin,
    introMessage: `Built a ${totalMin}-minute ${equipment.toLowerCase()} plan for you, ${name}. Start light and focus on steady reps.`,
    exercises,
    source: 'local',
  };
}

export async function generateDailyPlanWithGemini(user, timeCommitment, equipment) {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/kris/plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user, timeCommitment, equipment }),
    });
    if (!res.ok) throw new Error(`Backend HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data.exercises) || data.exercises.length === 0) {
      throw new Error('Invalid plan response');
    }
    return { ...data, source: 'gemini' };
  } catch {
    return buildLocalCommitmentPlan(user, timeCommitment, equipment);
  }
}

export async function chatWithKrisGemini(history, userMessage, user, currentPlanTitle) {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/kris/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        history: history.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        message: userMessage,
        user,
        currentPlanTitle,
      }),
    });
    if (!res.ok) throw new Error(`Backend HTTP ${res.status}`);
    const data = await res.json();
    if (!data.text) throw new Error('Invalid chat response');
    return { ...data, source: 'gemini' };
  } catch {
    const local = generateKrisReply(userMessage, user);
    return { ...local, source: 'local' };
  }
}
