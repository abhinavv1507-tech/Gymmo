const HASAN_BASE = 'https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/';
const HASAN_JSON = `${HASAN_BASE}data/exercises.json`;
const EXERCISEDB_URL = 'https://oss.exercisedb.dev/api/v1/exercises?limit=100';
const FREE_DB_BASE = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@v1.0.0/exercises/';
const FREE_DB_JSON = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@v1.0.0/dist/exercises.json';

function mapMuscle(raw) {
  const s = (raw || '').toLowerCase();
  if (s.includes('chest') || s.includes('pector')) return 'Chest';
  if (s.includes('back') || s.includes('lat') || s.includes('trap') || s.includes('spine') || s.includes('rear delt')) return 'Back';
  if (
    s.includes('quad') ||
    s.includes('hamstring') ||
    s.includes('glute') ||
    s.includes('calf') ||
    s.includes('calves') ||
    s.includes('adductor') ||
    s.includes('abductor') ||
    s.includes('leg') ||
    s.includes('thigh')
  ) {
    return 'Legs';
  }
  if (s.includes('bicep') || s.includes('tricep') || s.includes('forearm') || s.includes('arm') || s.includes('delt') || s.includes('shoulder')) return 'Arms';
  if (s.includes('ab') || s.includes('core') || s.includes('waist') || s.includes('oblique') || s.includes('lower back')) return 'Core';
  return 'Full Body';
}

function titleCase(str) {
  return (str || '')
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function normalizeEquipment(raw) {
  const s = (raw || '').toLowerCase().trim();
  if (!s || s === 'body weight' || s === 'body only' || s === 'none' || s === 'bodyweight') return 'Bodyweight';
  if (s.includes('dumbbell')) return 'Dumbbell';
  if (s.includes('barbell') || s.includes('ez')) return 'Barbell';
  if (s.includes('cable')) return 'Cable';
  if (s.includes('kettlebell')) return 'Kettlebell';
  if (s.includes('band')) return 'Band';
  if (s.includes('machine') || s.includes('leverage')) return 'Machine';
  return titleCase(raw);
}

// Built-in lightweight index referencing real open-source yuhonas/free-exercise-db image frames.
export const BUILTIN_EXERCISES = [
  {
    id: 'Goblet_Squat',
    name: 'Goblet Squat',
    muscle: 'Legs',
    rawTarget: 'Quadriceps',
    secondaryMuscles: ['Glutes', 'Core'],
    equipment: 'Dumbbell',
    level: 'Beginner',
    frameUrls: [`${FREE_DB_BASE}Goblet_Squat/0.jpg`, `${FREE_DB_BASE}Goblet_Squat/1.jpg`],
    instructions: [
      'Hold one dumbbell vertically against your chest with both palms cupping the top.',
      'Stand with feet slightly wider than shoulder-width and toes turned out slightly.',
      'Sit hips down between your knees while keeping your chest upright.',
      'Press through your whole foot to return smoothly to standing.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Pushups',
    name: 'Push-Up',
    muscle: 'Chest',
    rawTarget: 'Chest',
    secondaryMuscles: ['Triceps', 'Shoulders'],
    equipment: 'Bodyweight',
    level: 'Beginner',
    frameUrls: [`${FREE_DB_BASE}Pushups/0.jpg`, `${FREE_DB_BASE}Pushups/1.jpg`],
    instructions: [
      'Set hands just wider than shoulders and keep your body in one straight line.',
      'Lower your chest slowly toward the floor with elbows at about 45 degrees.',
      'Press back up cleanly without letting your hips sag.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Incline_Push-Up',
    name: 'Incline Push-Up',
    muscle: 'Chest',
    rawTarget: 'Chest',
    secondaryMuscles: ['Triceps', 'Shoulders'],
    equipment: 'Bodyweight',
    level: 'Beginner',
    frameUrls: [`${FREE_DB_BASE}Incline_Push-Up/0.jpg`, `${FREE_DB_BASE}Incline_Push-Up/1.jpg`],
    instructions: [
      'Rest hands on a sturdy bench or raised surface, body straight.',
      'Lower your chest toward the edge with calm control.',
      'Push away firmly until arms are nearly straight.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'One-Arm_Dumbbell_Row',
    name: 'Single-Arm Dumbbell Row',
    muscle: 'Back',
    rawTarget: 'Middle Back',
    secondaryMuscles: ['Biceps', 'Lats'],
    equipment: 'Dumbbell',
    level: 'Beginner',
    frameUrls: [
      `${FREE_DB_BASE}One-Arm_Dumbbell_Row/0.jpg`,
      `${FREE_DB_BASE}One-Arm_Dumbbell_Row/1.jpg`,
    ],
    instructions: [
      'Support one knee and hand on a flat bench, spine straight.',
      'Hold the dumbbell in the opposite hand with your arm extended down.',
      'Pull your elbow straight back toward your hip bone.',
      'Lower slowly to a comfortable stretch.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Dead_Bug',
    name: 'Dead Bug',
    muscle: 'Core',
    rawTarget: 'Abdominals',
    secondaryMuscles: ['Hip Flexors'],
    equipment: 'Bodyweight',
    level: 'Beginner',
    frameUrls: [`${FREE_DB_BASE}Dead_Bug/0.jpg`, `${FREE_DB_BASE}Dead_Bug/1.jpg`],
    instructions: [
      'Lie on your back with arms pointed straight up and knees bent to 90 degrees.',
      'Press your lower back softly into the floor.',
      'Extend one arm overhead and the opposite leg straight out.',
      'Bring both back to start before switching sides.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Romanian_Deadlift_With_Dumbbells',
    name: 'Romanian Deadlift',
    muscle: 'Legs',
    rawTarget: 'Hamstrings',
    secondaryMuscles: ['Glutes', 'Lower Back'],
    equipment: 'Dumbbell',
    level: 'Beginner',
    frameUrls: [
      `${FREE_DB_BASE}Romanian_Deadlift_With_Dumbbells/0.jpg`,
      `${FREE_DB_BASE}Romanian_Deadlift_With_Dumbbells/1.jpg`,
    ],
    instructions: [
      'Hold dumbbells in front of your thighs with knees softly unlocked.',
      'Hinge your hips straight back while keeping weights close to your legs.',
      'Stop when you feel a clear hamstring stretch with a flat back.',
      'Drive hips forward to stand back up.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Dumbbell_Bench_Press',
    name: 'Dumbbell Bench Press',
    muscle: 'Chest',
    rawTarget: 'Chest',
    secondaryMuscles: ['Triceps', 'Shoulders'],
    equipment: 'Dumbbell',
    level: 'Beginner',
    frameUrls: [
      `${FREE_DB_BASE}Dumbbell_Bench_Press/0.jpg`,
      `${FREE_DB_BASE}Dumbbell_Bench_Press/1.jpg`,
    ],
    instructions: [
      'Lie on a flat bench with feet planted and dumbbells held over your chest.',
      'Lower dumbbells slowly until elbows pass slightly below your torso.',
      'Press smoothly back up.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Incline_Dumbbell_Press',
    name: 'Incline Dumbbell Press',
    muscle: 'Chest',
    rawTarget: 'Chest',
    secondaryMuscles: ['Shoulders', 'Triceps'],
    equipment: 'Dumbbell',
    level: 'Intermediate',
    frameUrls: [
      `${FREE_DB_BASE}Incline_Dumbbell_Press/0.jpg`,
      `${FREE_DB_BASE}Incline_Dumbbell_Press/1.jpg`,
    ],
    instructions: [
      'Set bench to roughly 30 degrees and hold dumbbells at shoulder width.',
      'Lower gently toward your upper chest.',
      'Press up with smooth control.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Wide-Grip_Lat_Pulldown',
    name: 'Lat Pulldown',
    muscle: 'Back',
    rawTarget: 'Lats',
    secondaryMuscles: ['Biceps', 'Upper Back'],
    equipment: 'Cable',
    level: 'Beginner',
    frameUrls: [
      `${FREE_DB_BASE}Wide-Grip_Lat_Pulldown/0.jpg`,
      `${FREE_DB_BASE}Wide-Grip_Lat_Pulldown/1.jpg`,
    ],
    instructions: [
      'Grip the bar slightly wider than shoulders and sit tall under the pads.',
      'Pull the bar down toward your upper chest by driving elbows down.',
      'Control the return until your arms fully straighten.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Dumbbell_Bicep_Curl',
    name: 'Dumbbell Bicep Curl',
    muscle: 'Arms',
    rawTarget: 'Biceps',
    secondaryMuscles: ['Forearms'],
    equipment: 'Dumbbell',
    level: 'Beginner',
    frameUrls: [
      `${FREE_DB_BASE}Dumbbell_Bicep_Curl/0.jpg`,
      `${FREE_DB_BASE}Dumbbell_Bicep_Curl/1.jpg`,
    ],
    instructions: [
      'Stand tall holding dumbbells at your sides with palms forward.',
      'Curl weights up while keeping elbows quietly near your ribs.',
      'Lower slowly all the way down.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Dumbbell_Shoulder_Press',
    name: 'Dumbbell Shoulder Press',
    muscle: 'Arms',
    rawTarget: 'Shoulders',
    secondaryMuscles: ['Triceps'],
    equipment: 'Dumbbell',
    level: 'Beginner',
    frameUrls: [
      `${FREE_DB_BASE}Dumbbell_Shoulder_Press/0.jpg`,
      `${FREE_DB_BASE}Dumbbell_Shoulder_Press/1.jpg`,
    ],
    instructions: [
      'Start with dumbbells just above shoulder height, elbows slightly forward.',
      'Press straight up without overarching your lower back.',
      'Lower smoothly back to shoulder height.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Side_Lateral_Raise',
    name: 'Lateral Raise',
    muscle: 'Arms',
    rawTarget: 'Shoulders',
    secondaryMuscles: ['Traps'],
    equipment: 'Dumbbell',
    level: 'Beginner',
    frameUrls: [
      `${FREE_DB_BASE}Side_Lateral_Raise/0.jpg`,
      `${FREE_DB_BASE}Side_Lateral_Raise/1.jpg`,
    ],
    instructions: [
      'Hold light dumbbells at your sides with a soft bend in the elbows.',
      'Raise arms out to shoulder height smoothly.',
      'Lower under control without dropping.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Plank',
    name: 'Plank',
    muscle: 'Core',
    rawTarget: 'Abdominals',
    secondaryMuscles: ['Shoulders'],
    equipment: 'Bodyweight',
    level: 'Beginner',
    frameUrls: [`${FREE_DB_BASE}Plank/0.jpg`, `${FREE_DB_BASE}Plank/1.jpg`],
    instructions: [
      'Place forearms directly beneath your shoulders.',
      'Keep hips level with head and heels.',
      'Breathe calmly through the hold.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Bodyweight_Squat',
    name: 'Bodyweight Squat',
    muscle: 'Legs',
    rawTarget: 'Quadriceps',
    secondaryMuscles: ['Glutes'],
    equipment: 'Bodyweight',
    level: 'Beginner',
    frameUrls: [
      `${FREE_DB_BASE}Bodyweight_Squat/0.jpg`,
      `${FREE_DB_BASE}Bodyweight_Squat/1.jpg`,
    ],
    instructions: [
      'Set feet shoulder-width apart with toes turned out slightly.',
      'Lower hips down while keeping heels flat.',
      'Stand tall and repeat smoothly.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Barbell_Squat',
    name: 'Barbell Back Squat',
    muscle: 'Legs',
    rawTarget: 'Quadriceps',
    secondaryMuscles: ['Glutes', 'Core'],
    equipment: 'Barbell',
    level: 'Intermediate',
    frameUrls: [`${FREE_DB_BASE}Barbell_Squat/0.jpg`, `${FREE_DB_BASE}Barbell_Squat/1.jpg`],
    instructions: [
      'Rest the bar securely on your upper back and brace your core.',
      'Sit hips back and down until thighs are near parallel.',
      'Drive upward evenly through the middle of your foot.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Butt_Lift_Bridge',
    name: 'Glute Bridge',
    muscle: 'Legs',
    rawTarget: 'Glutes',
    secondaryMuscles: ['Hamstrings'],
    equipment: 'Bodyweight',
    level: 'Beginner',
    frameUrls: [`${FREE_DB_BASE}Butt_Lift_Bridge/0.jpg`, `${FREE_DB_BASE}Butt_Lift_Bridge/1.jpg`],
    instructions: [
      'Lie on your back with knees bent and feet flat on the floor.',
      'Press through heels to lift hips straight up.',
      'Pause briefly and lower slowly.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Face_Pull',
    name: 'Face Pull',
    muscle: 'Back',
    rawTarget: 'Shoulders',
    secondaryMuscles: ['Upper Back'],
    equipment: 'Cable',
    level: 'Beginner',
    frameUrls: [`${FREE_DB_BASE}Face_Pull/0.jpg`, `${FREE_DB_BASE}Face_Pull/1.jpg`],
    instructions: [
      'Attach a rope at upper-chest height and step back gently.',
      'Pull handles toward your forehead with elbows high.',
      'Pause and return slowly.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Standing_Dumbbell_Triceps_Extension',
    name: 'Dumbbell Triceps Extension',
    muscle: 'Arms',
    rawTarget: 'Triceps',
    secondaryMuscles: [],
    equipment: 'Dumbbell',
    level: 'Beginner',
    frameUrls: [
      `${FREE_DB_BASE}Standing_Dumbbell_Triceps_Extension/0.jpg`,
      `${FREE_DB_BASE}Standing_Dumbbell_Triceps_Extension/1.jpg`,
    ],
    instructions: [
      'Hold one dumbbell overhead with both palms supporting the top.',
      'Lower behind your head by bending only at the elbows.',
      'Extend smoothly back upward.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Bird_Dog',
    name: 'Bird Dog',
    muscle: 'Core',
    rawTarget: 'Lower Back',
    secondaryMuscles: ['Glutes', 'Core'],
    equipment: 'Bodyweight',
    level: 'Beginner',
    frameUrls: [`${FREE_DB_BASE}Bird_Dog/0.jpg`, `${FREE_DB_BASE}Bird_Dog/1.jpg`],
    instructions: [
      'Start on hands and knees with a relaxed flat back.',
      'Reach one arm forward and the opposite leg back without twisting.',
      'Hold a beat and switch sides.',
    ],
    source: 'free-exercise-db',
  },
  {
    id: 'Kettlebell_Swing',
    name: 'Kettlebell Swing',
    muscle: 'Full Body',
    rawTarget: 'Hamstrings',
    secondaryMuscles: ['Glutes', 'Core', 'Back'],
    equipment: 'Kettlebell',
    level: 'Intermediate',
    frameUrls: [
      `${FREE_DB_BASE}One-Arm_Kettlebell_Swings/0.jpg`,
      `${FREE_DB_BASE}One-Arm_Kettlebell_Swings/1.jpg`,
    ],
    instructions: [
      'Hinge hips back with a flat spine to swing the kettlebell between thighs.',
      'Snap hips forward smoothly to float the bell to chest height.',
      'Let gravity guide the bell back into the next hinge.',
    ],
    source: 'free-exercise-db',
  },
];

let cachedExercises = null;
let cachedSourceLabel = 'Open dataset';

async function fetchJsonWithTimeout(url, timeoutMs = 6500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function mergeWithFallbackFrames(primary) {
  const byName = new Map();
  for (const b of BUILTIN_EXERCISES) {
    byName.set(b.name.toLowerCase(), b);
  }
  return primary.map((item) => {
    const match = byName.get(item.name.toLowerCase());
    if (match && (!item.frameUrls || item.frameUrls.length === 0)) {
      return { ...item, frameUrls: match.frameUrls };
    }
    return item;
  });
}

export async function loadExerciseDataset() {
  if (cachedExercises) {
    return { items: cachedExercises, sourceLabel: cachedSourceLabel };
  }

  // 1) Primary: hasaneyldrm/exercises-dataset (real looping GIFs)
  try {
    const raw = await fetchJsonWithTimeout(HASAN_JSON, 6000);
    if (Array.isArray(raw) && raw.length > 0) {
      const parsed = raw.slice(0, 260).map((ex, i) => {
        const name = String(ex.name ?? ex.title ?? `Exercise ${i + 1}`);
        const targetRaw = String(
          ex.target ??
            ex.muscle_group ??
            (Array.isArray(ex.target_muscles) ? ex.target_muscles[0] : '') ??
            ex.body_part ??
            '',
        );
        const gifPath = String(ex.gif_url ?? ex.gifUrl ?? '');
        const gifUrl = gifPath
          ? gifPath.startsWith('http')
            ? gifPath
            : `${HASAN_BASE}${gifPath.replace(/^\//, '')}`
          : undefined;

        const secRaw = ex.secondary_muscles ?? ex.secondaryMuscles ?? [];
        const secondaryMuscles = Array.isArray(secRaw)
          ? secRaw.map((m) => titleCase(String(m))).slice(0, 3)
          : [];

        const instrRaw = ex.instructions ?? ex.steps ?? [];
        const instructions = Array.isArray(instrRaw)
          ? instrRaw.map((s) => String(s).replace(/^Step:\s*\d+\s*/i, '').trim()).filter(Boolean)
          : [];

        return {
          id: String(ex.id ?? `hasan-${i}`),
          name: titleCase(name),
          muscle: mapMuscle(targetRaw || String(ex.body_part ?? '')),
          rawTarget: titleCase(targetRaw || 'Full body'),
          secondaryMuscles,
          equipment: normalizeEquipment(
            String(ex.equipment ?? (Array.isArray(ex.equipments) ? ex.equipments[0] : 'Bodyweight')),
          ),
          level: titleCase(String(ex.difficulty ?? ex.level ?? 'Beginner')),
          instructions: instructions.length ? instructions : ['Keep each rep slow and controlled.'],
          gifUrl,
          source: 'hasaneyldrm',
        };
      });

      const merged = mergeWithFallbackFrames(parsed);
      cachedExercises = merged;
      cachedSourceLabel = 'hasaneyldrm open GIF dataset';
      return { items: merged, sourceLabel: cachedSourceLabel };
    }
  } catch {
    // Fall through to ExerciseDB keyless V1
  }

  // 2) Secondary keyless endpoint: ExerciseDB V1 (real 180p GIFs)
  try {
    const rawResp = await fetchJsonWithTimeout(EXERCISEDB_URL, 6000);
    const list = Array.isArray(rawResp) ? rawResp : Array.isArray(rawResp?.data) ? rawResp.data : [];
    if (list.length > 0) {
      const parsed = list.map((ex, i) => {
        const targets = Array.isArray(ex.targetMuscles) ? ex.targetMuscles : [];
        const bodyParts = Array.isArray(ex.bodyParts) ? ex.bodyParts : [];
        const equipments = Array.isArray(ex.equipments) ? ex.equipments : [];
        const sec = Array.isArray(ex.secondaryMuscles) ? ex.secondaryMuscles : [];
        const instr = Array.isArray(ex.instructions) ? ex.instructions : [];

        return {
          id: String(ex.exerciseId ?? `edb-${i}`),
          name: titleCase(String(ex.name ?? 'Exercise')),
          muscle: mapMuscle(String(targets[0] ?? bodyParts[0] ?? '')),
          rawTarget: titleCase(String(targets[0] ?? bodyParts[0] ?? 'Full body')),
          secondaryMuscles: sec.map((s) => titleCase(String(s))).slice(0, 3),
          equipment: normalizeEquipment(String(equipments[0] ?? 'Bodyweight')),
          level: 'Beginner',
          instructions: instr
            .map((s) => String(s).replace(/^Step:\s*\d+\s*/i, '').trim())
            .filter(Boolean),
          gifUrl: typeof ex.gifUrl === 'string' ? ex.gifUrl : undefined,
          source: 'exercisedb',
        };
      });

      const merged = mergeWithFallbackFrames(parsed);
      cachedExercises = merged;
      cachedSourceLabel = 'ExerciseDB open v1';
      return { items: merged, sourceLabel: cachedSourceLabel };
    }
  } catch {
    // Fall through to free-exercise-db jsDelivr
  }

  // 3) Fallback: yuhonas/free-exercise-db (start & peak image frames cycled every 800ms)
  try {
    const raw = await fetchJsonWithTimeout(FREE_DB_JSON, 7000);
    if (Array.isArray(raw) && raw.length > 0) {
      const parsed = raw.slice(0, 320).map((ex, i) => {
        const primary = Array.isArray(ex.primaryMuscles) ? ex.primaryMuscles : [];
        const secondary = Array.isArray(ex.secondaryMuscles) ? ex.secondaryMuscles : [];
        const images = Array.isArray(ex.images) ? ex.images : [];
        const instructions = Array.isArray(ex.instructions) ? ex.instructions : [];
        const rawTarget = String(primary[0] ?? ex.category ?? 'Full body');

        return {
          id: String(ex.id ?? `fdb-${i}`),
          name: String(ex.name ?? `Exercise ${i + 1}`),
          muscle: mapMuscle(rawTarget),
          rawTarget: titleCase(rawTarget),
          secondaryMuscles: secondary.map((s) => titleCase(String(s))).slice(0, 3),
          equipment: normalizeEquipment(String(ex.equipment ?? 'Bodyweight')),
          level: titleCase(String(ex.level ?? 'Beginner')),
          instructions: instructions.map((s) => String(s).trim()).filter(Boolean),
          frameUrls: images.map((p) => `${FREE_DB_BASE}${String(p)}`),
          source: 'free-exercise-db',
        };
      });

      cachedExercises = parsed;
      cachedSourceLabel = 'free-exercise-db (open dataset)';
      return { items: parsed, sourceLabel: cachedSourceLabel };
    }
  } catch {
    // Offline fallback
  }

  cachedExercises = BUILTIN_EXERCISES;
  cachedSourceLabel = 'free-exercise-db starter set';
  return { items: BUILTIN_EXERCISES, sourceLabel: cachedSourceLabel };
}

export function findExerciseMatch(name, dataset) {
  const lower = name.toLowerCase().trim();
  const exact = dataset.find((e) => e.name.toLowerCase() === lower);
  if (exact) return exact;
  const builtinExact = BUILTIN_EXERCISES.find((e) => e.name.toLowerCase() === lower);
  if (builtinExact) return builtinExact;
  const partial = dataset.find(
    (e) => e.name.toLowerCase().includes(lower) || lower.includes(e.name.toLowerCase()),
  );
  if (partial) return partial;
  return BUILTIN_EXERCISES.find(
    (e) => e.name.toLowerCase().includes(lower) || lower.includes(e.name.toLowerCase()),
  );
}
