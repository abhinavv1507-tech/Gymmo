import { GOAL_META } from '../lib/storage.js';

export const QUICK_CHIPS = [
  'Adjust today’s plan',
  'I feel tired today',
  'I missed yesterday',
  'What should I eat around my workout?',
];

const PLANS = {
  beginnerFullBody: {
    title: 'Beginner full-body',
    minutes: 14,
    items: [
      {
        name: 'Goblet Squat',
        setsReps: '3 × 10',
        restTime: '60s rest',
        muscle: 'Legs',
        equipment: 'Dumbbell',
        estimatedMinutes: 4,
        secondaryMuscles: ['Glutes', 'Core'],
        instructions: [
          'Hold one dumbbell close against your chest with both palms cupping the top.',
          'Set feet slightly wider than shoulders, toes angled out a bit.',
          'Sit hips down between knees while keeping your chest tall.',
          'Press evenly through your whole foot to stand back up.',
        ],
      },
      {
        name: 'Incline Push-Up',
        setsReps: '3 × 8',
        restTime: '60s rest',
        muscle: 'Chest',
        equipment: 'Bodyweight',
        estimatedMinutes: 3,
        secondaryMuscles: ['Triceps', 'Shoulders'],
        instructions: [
          'Place hands on a sturdy bench or table, slightly wider than shoulders.',
          'Keep a straight line from shoulders through hips to heels.',
          'Lower your chest slowly with elbows tucked about 45 degrees.',
          'Press smoothly back up without shrugging.',
        ],
      },
      {
        name: 'Single-Arm Dumbbell Row',
        setsReps: '3 × 10 each',
        restTime: '60s rest',
        muscle: 'Back',
        equipment: 'Dumbbell',
        estimatedMinutes: 4,
        secondaryMuscles: ['Biceps', 'Rear Delts'],
        instructions: [
          'Support one hand and knee on a bench with a flat, quiet back.',
          'Let the working arm hang straight down with the weight.',
          'Drive your elbow back toward your hip bone.',
          'Lower under control for a full stretch at the bottom.',
        ],
      },
      {
        name: 'Dead Bug',
        setsReps: '2 × 8 each',
        restTime: '45s rest',
        muscle: 'Core',
        equipment: 'Bodyweight',
        estimatedMinutes: 3,
        secondaryMuscles: ['Hip Flexors'],
        instructions: [
          'Lie on your back with arms straight up and knees bent to 90 degrees.',
          'Press your lower back softly against the mat.',
          'Extend one arm and the opposite leg out slowly.',
          'Return to start before switching sides.',
        ],
      },
    ],
  },
  quick15: {
    title: '15-minute circuit',
    minutes: 13,
    items: [
      {
        name: 'Bodyweight Squat',
        setsReps: '3 × 12',
        restTime: '45s rest',
        muscle: 'Legs',
        equipment: 'Bodyweight',
        estimatedMinutes: 4,
        secondaryMuscles: ['Glutes'],
        instructions: [
          'Stand with feet shoulder-width apart and arms lightly out front.',
          'Sit hips back and down until comfortable depth.',
          'Keep knees tracking over toes and stand tall.',
        ],
      },
      {
        name: 'Push-Up',
        setsReps: '3 × 8',
        restTime: '60s rest',
        muscle: 'Chest',
        equipment: 'Bodyweight',
        estimatedMinutes: 3,
        secondaryMuscles: ['Triceps', 'Core'],
        instructions: [
          'Hands under shoulders, body steady like a plank.',
          'Drop knees or elevate hands if reps feel rushed.',
          'Lower chest with control, then press firmly up.',
        ],
      },
      {
        name: 'Glute Bridge',
        setsReps: '3 × 12',
        restTime: '45s rest',
        muscle: 'Legs',
        equipment: 'Bodyweight',
        estimatedMinutes: 3,
        secondaryMuscles: ['Hamstrings', 'Lower Back'],
        instructions: [
          'Lie on your back with knees bent and feet flat near your glutes.',
          'Drive through your heels to lift hips until torso is straight.',
          'Pause for 1 second at the top, then lower slowly.',
        ],
      },
      {
        name: 'Plank',
        setsReps: '2 × 30 sec',
        restTime: '45s rest',
        muscle: 'Core',
        equipment: 'Bodyweight',
        estimatedMinutes: 3,
        secondaryMuscles: ['Shoulders'],
        instructions: [
          'Rest on forearms with elbows stacked directly beneath shoulders.',
          'Keep hips steady and breathe smoothly.',
        ],
      },
    ],
  },
  restart: {
    title: 'Easy restart',
    minutes: 9,
    items: [
      {
        name: 'Wall Push-Up',
        setsReps: '2 × 10',
        restTime: '45s rest',
        muscle: 'Chest',
        equipment: 'Bodyweight',
        estimatedMinutes: 3,
        secondaryMuscles: ['Shoulders', 'Triceps'],
        instructions: [
          'Stand an arm’s length from a wall with palms flat at chest height.',
          'Bend elbows slowly until your nose nears the wall.',
          'Press smoothly back to start.',
        ],
      },
      {
        name: 'Chair Squat',
        setsReps: '2 × 10',
        restTime: '45s rest',
        muscle: 'Legs',
        equipment: 'Bodyweight',
        estimatedMinutes: 3,
        secondaryMuscles: ['Glutes'],
        instructions: [
          'Stand in front of a sturdy chair with feet shoulder-width apart.',
          'Sit back until you lightly tap the seat, then stand back up.',
        ],
      },
      {
        name: 'Bird Dog',
        setsReps: '2 × 6 each',
        restTime: '45s rest',
        muscle: 'Core',
        equipment: 'Bodyweight',
        estimatedMinutes: 3,
        secondaryMuscles: ['Lower Back', 'Glutes'],
        instructions: [
          'Start on hands and knees with a relaxed, flat spine.',
          'Reach opposite arm and leg straight out without twisting your hips.',
          'Hold for a beat and switch sides.',
        ],
      },
    ],
  },
  chest: {
    title: 'Chest & triceps',
    minutes: 16,
    items: [
      {
        name: 'Dumbbell Bench Press',
        setsReps: '3 × 10',
        restTime: '60s rest',
        muscle: 'Chest',
        equipment: 'Dumbbell',
        estimatedMinutes: 5,
        secondaryMuscles: ['Triceps', 'Front Delts'],
        instructions: [
          'Lie flat on a bench with dumbbells above your chest.',
          'Lower elbows gently to about 45 degrees from your ribs.',
          'Press up smoothly without locking elbows hard.',
        ],
      },
      {
        name: 'Incline Dumbbell Press',
        setsReps: '3 × 10',
        restTime: '60s rest',
        muscle: 'Chest',
        equipment: 'Dumbbell',
        estimatedMinutes: 5,
        secondaryMuscles: ['Shoulders', 'Triceps'],
        instructions: [
          'Set the bench to a modest 30-degree incline.',
          'Lower dumbbells toward your upper chest with control.',
          'Press back up in a smooth vertical path.',
        ],
      },
      {
        name: 'Push-Up',
        setsReps: '2 × 10',
        restTime: '60s rest',
        muscle: 'Chest',
        equipment: 'Bodyweight',
        estimatedMinutes: 3,
        secondaryMuscles: ['Core', 'Triceps'],
        instructions: [
          'Brace your midsection and keep hips level.',
          'Use an incline bench if needed to keep reps clean.',
        ],
      },
      {
        name: 'Dumbbell Triceps Extension',
        setsReps: '2 × 12',
        restTime: '45s rest',
        muscle: 'Arms',
        equipment: 'Dumbbell',
        estimatedMinutes: 3,
        secondaryMuscles: ['Triceps'],
        instructions: [
          'Hold one dumbbell overhead with both hands.',
          'Bend elbows gently to lower behind your head.',
          'Extend smoothly back overhead.',
        ],
      },
    ],
  },
  legs: {
    title: 'Leg day',
    minutes: 18,
    items: [
      {
        name: 'Goblet Squat',
        setsReps: '3 × 10',
        restTime: '75s rest',
        muscle: 'Legs',
        equipment: 'Dumbbell',
        estimatedMinutes: 5,
        secondaryMuscles: ['Glutes', 'Core'],
        instructions: [
          'Cup a dumbbell at chest height and keep elbows tucked.',
          'Lower hips comfortably between knees.',
          'Stand tall pressing evenly through both feet.',
        ],
      },
      {
        name: 'Romanian Deadlift',
        setsReps: '3 × 10',
        restTime: '75s rest',
        muscle: 'Legs',
        equipment: 'Dumbbell',
        estimatedMinutes: 5,
        secondaryMuscles: ['Glutes', 'Lower Back'],
        instructions: [
          'Keep dumbbells brushing gently near your thighs.',
          'Push hips straight back until you feel your hamstrings lengthen.',
          'Stand back up without overarching your back.',
        ],
      },
      {
        name: 'Reverse Lunge',
        setsReps: '2 × 8 each',
        restTime: '60s rest',
        muscle: 'Legs',
        equipment: 'Bodyweight',
        estimatedMinutes: 4,
        secondaryMuscles: ['Glutes', 'Core'],
        instructions: [
          'Step one foot softly behind you and lower your back knee toward the mat.',
          'Push through your front heel to return standing.',
        ],
      },
      {
        name: 'Calf Raise',
        setsReps: '3 × 15',
        restTime: '45s rest',
        muscle: 'Legs',
        equipment: 'Bodyweight',
        estimatedMinutes: 4,
        secondaryMuscles: ['Calves'],
        instructions: [
          'Stand near a wall for light balance if helpful.',
          'Rise smoothly onto the balls of your feet and lower slowly.',
        ],
      },
    ],
  },
  back: {
    title: 'Back & biceps',
    minutes: 16,
    items: [
      {
        name: 'Single-Arm Dumbbell Row',
        setsReps: '3 × 10 each',
        restTime: '60s rest',
        muscle: 'Back',
        equipment: 'Dumbbell',
        estimatedMinutes: 5,
        secondaryMuscles: ['Biceps'],
        instructions: [
          'Brace one hand on a bench and pull your elbow back toward your hip.',
          'Lower smoothly for a full shoulder stretch.',
        ],
      },
      {
        name: 'Lat Pulldown',
        setsReps: '3 × 10',
        restTime: '60s rest',
        muscle: 'Back',
        equipment: 'Cable',
        estimatedMinutes: 4,
        secondaryMuscles: ['Biceps'],
        instructions: [
          'Grip the bar slightly wider than shoulders and lean back slightly.',
          'Pull the bar toward your upper chest while squeezing shoulder blades down.',
        ],
      },
      {
        name: 'Dumbbell Bicep Curl',
        setsReps: '3 × 12',
        restTime: '45s rest',
        muscle: 'Arms',
        equipment: 'Dumbbell',
        estimatedMinutes: 4,
        secondaryMuscles: ['Forearms'],
        instructions: [
          'Keep elbows softly pinned near your ribs.',
          'Curl smoothly up without swinging your shoulders.',
        ],
      },
      {
        name: 'Face Pull',
        setsReps: '2 × 12',
        restTime: '45s rest',
        muscle: 'Back',
        equipment: 'Cable',
        estimatedMinutes: 3,
        secondaryMuscles: ['Rear Delts'],
        instructions: [
          'Pull the rope attachment toward your forehead with elbows high.',
          'Pause briefly and return slowly.',
        ],
      },
    ],
  },
  arms: {
    title: 'Arms & shoulders',
    minutes: 14,
    items: [
      {
        name: 'Dumbbell Shoulder Press',
        setsReps: '3 × 10',
        restTime: '60s rest',
        muscle: 'Arms',
        equipment: 'Dumbbell',
        estimatedMinutes: 4,
        secondaryMuscles: ['Triceps'],
        instructions: [
          'Start with dumbbells just above shoulder height, palms facing forward.',
          'Press smoothly overhead without arching your lower back.',
        ],
      },
      {
        name: 'Dumbbell Bicep Curl',
        setsReps: '3 × 12',
        restTime: '45s rest',
        muscle: 'Arms',
        equipment: 'Dumbbell',
        estimatedMinutes: 4,
        secondaryMuscles: ['Forearms'],
        instructions: ['Curl with steady control, pausing slightly at the top.'],
      },
      {
        name: 'Lateral Raise',
        setsReps: '2 × 12',
        restTime: '45s rest',
        muscle: 'Arms',
        equipment: 'Dumbbell',
        estimatedMinutes: 3,
        secondaryMuscles: ['Delts'],
        instructions: [
          'Lift light weights out to your sides until arms are level with shoulders.',
          'Lower slowly without dropping.',
        ],
      },
      {
        name: 'Triceps Dip (Bench)',
        setsReps: '2 × 10',
        restTime: '45s rest',
        muscle: 'Arms',
        equipment: 'Bodyweight',
        estimatedMinutes: 3,
        secondaryMuscles: ['Chest'],
        instructions: [
          'Hands on a sturdy bench edge, feet flat on the floor.',
          'Lower comfortably and press straight back up.',
        ],
      },
    ],
  },
  core: {
    title: 'Core reset',
    minutes: 11,
    items: [
      {
        name: 'Dead Bug',
        setsReps: '3 × 8 each',
        restTime: '45s rest',
        muscle: 'Core',
        equipment: 'Bodyweight',
        estimatedMinutes: 4,
        secondaryMuscles: ['Hip Flexors'],
        instructions: [
          'Keep your lower back pressed lightly into the floor as opposite limbs extend.',
        ],
      },
      {
        name: 'Plank',
        setsReps: '3 × 30 sec',
        restTime: '45s rest',
        muscle: 'Core',
        equipment: 'Bodyweight',
        estimatedMinutes: 4,
        secondaryMuscles: ['Shoulders'],
        instructions: ['Hold a steady straight line and breathe calmly.'],
      },
      {
        name: 'Side Plank',
        setsReps: '2 × 20 sec each',
        restTime: '45s rest',
        muscle: 'Core',
        equipment: 'Bodyweight',
        estimatedMinutes: 3,
        secondaryMuscles: ['Obliques'],
        instructions: ['Rest on one forearm with hips lifted off the ground.'],
      },
    ],
  },
  muscleDay: {
    title: 'Strength foundation',
    minutes: 19,
    items: [
      {
        name: 'Barbell Back Squat',
        setsReps: '3 × 8',
        restTime: '90s rest',
        muscle: 'Legs',
        equipment: 'Barbell',
        estimatedMinutes: 6,
        secondaryMuscles: ['Glutes', 'Core'],
        instructions: ['Brace before each rep, lower smoothly, drive through mid-foot.'],
      },
      {
        name: 'Dumbbell Bench Press',
        setsReps: '3 × 10',
        restTime: '75s rest',
        muscle: 'Chest',
        equipment: 'Dumbbell',
        estimatedMinutes: 5,
        secondaryMuscles: ['Triceps'],
        instructions: ['Control the descent and press smoothly overhead.'],
      },
      {
        name: 'Dumbbell Row',
        setsReps: '3 × 10 each',
        restTime: '60s rest',
        muscle: 'Back',
        equipment: 'Dumbbell',
        estimatedMinutes: 5,
        secondaryMuscles: ['Biceps'],
        instructions: ['Pull elbow smoothly toward your hip with a steady torso.'],
      },
      {
        name: 'Plank',
        setsReps: '2 × 40 sec',
        restTime: '45s rest',
        muscle: 'Core',
        equipment: 'Bodyweight',
        estimatedMinutes: 3,
        secondaryMuscles: ['Shoulders'],
        instructions: ['Steady breath, level hips.'],
      },
    ],
  },
};

export function createWelcomeMessage(user) {
  const name = (user.name || '').trim() || 'there';
  const goalLabel = GOAL_META[user.goal]?.krisHint || 'building consistency';
  const levelText = user.isBeginner ? 'keeping things beginner-friendly' : 'ready for moderate volume';
  return {
    id: 'kris-welcome',
    role: 'kris',
    text: `Hey ${name}. I'm Kris — I keep things simple since you're ${goalLabel} and ${levelText}. Pick a shortcut below or ask for any muscle group.`,
    timestamp: Date.now(),
  };
}

export function generateKrisReply(input, user, activeExercises = []) {
  const q = input.toLowerCase().trim();
  const name = (user.name || '').trim() || 'there';

  // Helper: scale down the user's ACTUAL active day plan instead of spitting out a canned template
  function makeLighterFromActive(targetCount = 3) {
    if (Array.isArray(activeExercises) && activeExercises.length > 0) {
      return activeExercises.slice(0, targetCount).map((item) => ({
        name: item.name,
        setsReps: String(item.setsReps || '3 × 10').replace(/^4\s*×/, '2 ×').replace(/^3\s*×/, '2 ×'),
        restTime: '75s rest',
        restSeconds: 75,
        muscle: item.muscle || 'Full Body',
        equipment: item.equipment || 'Dumbbell',
        estimatedMinutes: 4,
      }));
    }
    return PLANS.restart.items.slice(0, targetCount);
  }

  if (q.includes('pain') || q.includes('hurt') || q.includes('ache') || q.includes('injury')) {
    return {
      text: `Take care of that first, ${name} — never push through sharp or joint pain, and check with a doctor or PT if it sticks around. If it's just mild soreness, here is a gentler, lower-volume version of today you can stop anytime.`,
      planTitle: 'Gentle low-load session',
      planMinutes: 10,
      planItems: [
        {
          name: 'Incline Treadmill Walk',
          setsReps: '1 × 8 min',
          restTime: 'Easy pace',
          restSeconds: 45,
          muscle: 'Full Body',
          equipment: 'Machine',
          estimatedMinutes: 8,
        },
        {
          name: 'Dead Bug',
          setsReps: '2 × 6 each',
          restTime: '60s rest',
          restSeconds: 60,
          muscle: 'Core',
          equipment: 'Bodyweight',
          estimatedMinutes: 3,
        },
        {
          name: 'Bird Dog',
          setsReps: '2 × 6 each',
          restTime: '60s rest',
          restSeconds: 60,
          muscle: 'Core',
          equipment: 'Bodyweight',
          estimatedMinutes: 3,
        },
      ],
    };
  }

  if (
    q.includes('little') ||
    q.includes('less') ||
    q.includes('lighter') ||
    q.includes('easier') ||
    q.includes('light') ||
    q.includes('smaller') ||
    q.includes('fewer') ||
    q.includes('reduce') ||
    q.includes('tired') ||
    q.includes('low energy') ||
    q.includes('exhausted') ||
    q.includes('sore')
  ) {
    const items = makeLighterFromActive(3);
    return {
      text: `Got it, ${name} — I trimmed your day down to ${items.length} lighter sets with extra rest. Keep it easy and stop with reps in the tank.`,
      planTitle: 'Lighter session today',
      planMinutes: items.length * 4,
      planItems: items,
    };
  }

  if (q.includes('missed') || q.includes('restart') || q.includes('skipped') || q.includes('break')) {
    const p = PLANS.restart;
    return {
      text: `Missing a day happens, ${name}. Do not double up to catch up. Here is a gentle 9-minute reset just to get moving again.`,
      planTitle: p.title,
      planMinutes: p.minutes,
      planItems: p.items,
    };
  }

  if (
    q.includes('15') ||
    q.includes('10') ||
    q.includes('quick') ||
    q.includes('short') ||
    q.includes('busy') ||
    q.includes('home') ||
    q.includes('no equipment') ||
    q.includes('bodyweight')
  ) {
    const p = PLANS.quick15;
    return {
      text: `10 to 15 minutes is enough. No equipment needed for this one, ${name} — just move through each set at a calm pace and rest when you need to.`,
      planTitle: p.title,
      planMinutes: p.minutes,
      planItems: p.items,
    };
  }

  if (q.includes('chest') || q.includes('push') || q.includes('pec')) {
    const p = PLANS.chest;
    return {
      text: 'Here is a straightforward chest session. Start with a weight where the last 2 reps feel steady but doable.',
      planTitle: p.title,
      planMinutes: p.minutes,
      planItems: p.items,
    };
  }

  if (q.includes('leg') || q.includes('squat') || q.includes('glute') || q.includes('hamstring') || q.includes('lower')) {
    const p = PLANS.legs;
    return {
      text: `Simple lower-body plan, ${name}. Take 60 to 90 seconds between sets so your breathing settles before the next round.`,
      planTitle: p.title,
      planMinutes: p.minutes,
      planItems: p.items,
    };
  }

  if (q.includes('back') || q.includes('pull') || q.includes('lat') || q.includes('row')) {
    const p = PLANS.back;
    return {
      text: 'Good choice for posture and upper-body strength. Focus on pulling with your elbows rather than rushing the reps.',
      planTitle: p.title,
      planMinutes: p.minutes,
      planItems: p.items,
    };
  }

  if (q.includes('arm') || q.includes('bicep') || q.includes('tricep') || q.includes('shoulder')) {
    const p = PLANS.arms;
    return {
      text: 'A quick arm and shoulder session. Keep weights light enough that your shoulders stay relaxed away from your ears.',
      planTitle: p.title,
      planMinutes: p.minutes,
      planItems: p.items,
    };
  }

  if (q.includes('core') || q.includes('ab') || q.includes('stomach') || q.includes('plank')) {
    const p = PLANS.core;
    return {
      text: 'Slow core work beats rushing crunches. Breathe steadily through every rep of these three moves.',
      planTitle: p.title,
      planMinutes: p.minutes,
      planItems: p.items,
    };
  }

  if (q.includes('beginner') || q.includes('full')) {
    const p = PLANS.beginnerFullBody;
    return {
      text: 'This covers legs, push, pull, and core with zero guesswork. Pick light weights first so form feels natural.',
      planTitle: p.title,
      planMinutes: p.minutes,
      planItems: p.items,
    };
  }

  if (
    q.includes('eat') ||
    q.includes('food') ||
    q.includes('meal') ||
    q.includes('snack') ||
    q.includes('breakfast') ||
    q.includes('lunch') ||
    q.includes('dinner')
  ) {
    return {
      text: `Keep it simple, ${name}. Before moving, something light like a banana, toast with peanut butter, or a small bowl of yogurt works well. Afterward, eat your normal meal with a steady mix of protein, carbs, and water—no need to track calories or follow strict rules.`,
    };
  }

  if (q.includes('diet') || q.includes('calories') || q.includes('pain') || q.includes('injury') || q.includes('hurt')) {
    return {
      text: "I only plan safe, general workouts — I can't give medical advice or strict diets. For ongoing pain or injuries, check with a doctor or physical therapist. For food, regular balanced meals and plenty of water go a long way.",
    };
  }

  if (q.includes('tired') || q.includes('low energy') || q.includes('exhausted') || q.includes('sore')) {
    const p = PLANS.restart;
    return {
      text: `Low energy days happen, ${name}. You do not need to skip everything or push hard—here is a gentler 9-minute session just to keep the habit alive.`,
      planTitle: p.title,
      planMinutes: p.minutes,
      planItems: p.items,
    };
  }

  if (q.includes('plan') || q.includes('today') || q.includes('day') || q.includes('workout') || q.includes('routine') || q.includes('adjust')) {
    if (!user.isBeginner && user.goal === 'build_muscle') {
      const p = PLANS.muscleDay;
      return {
        text: `Since you have some experience and want to build muscle, here is a focused 19-minute foundation session, ${name}.`,
        planTitle: p.title,
        planMinutes: p.minutes,
        planItems: p.items,
      };
    }
    if (user.goal === 'lose_fat') {
      const p = PLANS.quick15;
      return {
        text: `Keep it moving steadily today, ${name}. 4 basic movements, about 13 minutes total. Pair it with normal meals and a walk if you have time.`,
        planTitle: p.title,
        planMinutes: p.minutes,
        planItems: p.items,
      };
    }
    const p = PLANS.beginnerFullBody;
    return {
      text: `Keep it light today, ${name}. 4 movements, about 14 minutes total. Stop a rep or two before form breaks down.`,
      planTitle: p.title,
      planMinutes: p.minutes,
      planItems: p.items,
    };
  }

  const p = user.isBeginner ? PLANS.beginnerFullBody : PLANS.muscleDay;
  return {
    text: `Here is a simple full-body option to start with, ${name}. You can also ask me for chest, back, legs, arms, core, or what to eat around a workout.`,
    planTitle: p.title,
    planMinutes: p.minutes,
    planItems: p.items,
  };
}
