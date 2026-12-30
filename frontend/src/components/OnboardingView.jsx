import { useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  Dumbbell,
  Flame,
  HeartPulse,
  Loader2,
} from 'lucide-react';

const GOAL_TILES = [
  { id: 'consistency', title: 'Build consistency', sub: 'Show up steady', icon: CalendarCheck },
  { id: 'lose_fat', title: 'Lose fat', sub: 'Steady fat loss', icon: Flame },
  { id: 'build_muscle', title: 'Build muscle', sub: 'Strength & size', icon: Dumbbell },
  { id: 'stay_active', title: 'Stay active & fit', sub: 'Feel good daily', icon: HeartPulse },
];

const DAY_OPTIONS = [3, 4, 5, 6];
const TAPS_TO_HATCH = 3;

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning. Glad you are here.';
  if (hour < 17) return 'Good afternoon. Glad you are here.';
  return 'Good evening. Glad you are here.';
}

export function OnboardingView({
  initialName,
  initialGoal,
  initialIsBeginner,
  onStartPlanGeneration,
  onComplete,
}) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState(initialName);
  const [goal, setGoal] = useState(initialGoal);
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [isBeginner, setIsBeginner] = useState(initialIsBeginner);

  const [taps, setTaps] = useState(0);
  const [eggAnim, setEggAnim] = useState('');
  const [hatched, setHatched] = useState(false);
  const [petName, setPetName] = useState('');
  const [enteringDashboard, setEnteringDashboard] = useState(false);

  const tapsLeft = Math.max(0, TAPS_TO_HATCH - taps);

  function handleContinueStep1() {
    const cleanName = name.trim();
    if (!cleanName) return;
    // Start generating the personalized weekly gym plan via Gemini immediately
    // while the user hatches and names their cat!
    onStartPlanGeneration({
      name: cleanName,
      goal,
      isBeginner,
      daysPerWeek,
    });
    setStep(2);
  }

  function handleEggTap() {
    if (hatched) return;
    const nextTaps = taps + 1;
    setTaps(nextTaps);

    if (nextTaps < TAPS_TO_HATCH) {
      setEggAnim('');
      window.requestAnimationFrame(() => setEggAnim('anim-egg-wobble'));
    } else {
      setEggAnim('anim-egg-pop');
      window.setTimeout(() => {
        setHatched(true);
      }, 390);
    }
  }

  async function handleFinish() {
    setEnteringDashboard(true);
    try {
      await onComplete({
        name: name.trim(),
        goal,
        isBeginner,
        daysPerWeek,
        petName: petName.trim() || 'Miso',
      });
    } finally {
      setEnteringDashboard(false);
    }
  }

  // Step 1: Redesigned via Google Stitch (Gymmo Onboarding Step 1)
  if (step === 1) {
    return (
      <div
        className="relative flex h-full flex-col justify-between overflow-hidden px-4 pt-3.5 sm:px-5 sm:pt-4"
        style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}
      >
        {/* Top Slim Bar */}
        <header className="w-full shrink-0 space-y-2">
          <div className="flex items-center justify-between text-[12px] font-medium tracking-tight">
            <span className="font-semibold tracking-tight text-[#F4F7F2]">Gymmo</span>
            <span className="text-[#A4AEA5]">Step 1 of 2</span>
          </div>
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div className="h-full w-1/2 rounded-full bg-[#B7FF00] transition-all duration-300" />
          </div>
        </header>

        {/* Main Content (scroll-area safety net for keyboard / ultra-short screens) */}
        <main className="scroll-area flex flex-1 flex-col justify-center space-y-3 py-2 [@media(min-height:780px)]:space-y-4">
          {/* Airy Hero Greeting Area */}
          <section className="relative pt-0.5 pr-16">
            <div
              className="pointer-events-none absolute -top-2 right-0 h-16 w-16 rounded-full blur-md"
              style={{ background: 'rgba(183, 255, 0, 0.06)' }}
            />
            <div
              className="pointer-events-none absolute top-0.5 right-0.5 flex h-12 w-12 items-center justify-center rounded-full"
              style={{
                border: '1px solid rgba(183, 255, 0, 0.16)',
                background: 'rgba(14, 20, 16, 0.85)',
              }}
            >
              <svg
                aria-hidden="true"
                width="22"
                height="26"
                viewBox="0 0 26 30"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M5 10L6.5 3.5L10.5 7.5C11.3 7.2 12.1 7 13 7C13.9 7 14.7 7.2 15.5 7.5L19.5 3.5L21 10C22.3 12 23 14.6 23 17.5C23 23.3 18.5 27.5 13 27.5C7.5 27.5 3 23.3 3 17.5C3 14.6 3.7 12 5 10Z"
                  stroke="#B7FF00"
                  strokeOpacity="0.48"
                  strokeWidth="1.35"
                  strokeLinejoin="round"
                />
                <circle cx="9.8" cy="16.5" r="1" fill="#B7FF00" fillOpacity="0.6" />
                <circle cx="16.2" cy="16.5" r="1" fill="#B7FF00" fillOpacity="0.6" />
              </svg>
            </div>

            <p className="mb-1 text-[11.5px] font-medium tracking-tight text-[#B7FF00]">
              {getGreeting()}
            </p>
            <h1 className="text-[29px] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F7F2] [@media(min-height:780px)]:text-[33px]">
              Start small.
            </h1>
            <p className="mt-1 text-[12.5px] leading-snug text-[#A4AEA5]">
              A few quick details so Kris can build your week.
            </p>
          </section>

          {/* YOUR NAME */}
          <section className="space-y-1">
            <label
              htmlFor="user-name"
              className="block text-[10.5px] font-semibold tracking-[0.08em] text-[#A4AEA5] uppercase"
            >
              Your name
            </label>
            <input
              id="user-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Maya"
              maxLength={24}
              autoComplete="off"
              className="gymmo-card h-[42px] w-full rounded-[14px] px-3.5 text-[14.5px] font-medium text-[#F4F7F2] placeholder:text-[#A4AEA5]/45 outline-none focus:border-[#B7FF00]/70 transition-colors [@media(min-height:780px)]:h-[46px]"
            />
          </section>

          {/* DAYS PER WEEK */}
          <section className="space-y-1">
            <span className="block text-[10.5px] font-semibold tracking-[0.08em] text-[#A4AEA5] uppercase">
              Days per week
            </span>
            <div
              className="grid grid-cols-4 gap-1 rounded-[14px] p-1"
              style={{
                background: '#0B0F0C',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              {DAY_OPTIONS.map((days) => {
                const active = daysPerWeek === days;
                return (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setDaysPerWeek(days)}
                    className="tabular h-[34px] rounded-[10px] text-[12.5px] transition-colors cursor-pointer [@media(min-height:780px)]:h-[38px]"
                    style={{
                      background: active ? '#B7FF00' : 'transparent',
                      color: active ? '#101800' : '#A4AEA5',
                      fontWeight: active ? 700 : 500,
                    }}
                  >
                    {days === 6 ? '6 days' : days}
                  </button>
                );
              })}
            </div>
          </section>

          {/* YOUR GOAL (2x2 Tile Grid) */}
          <section className="space-y-1.5">
            <span className="block text-[10.5px] font-semibold tracking-[0.08em] text-[#A4AEA5] uppercase">
              Your goal
            </span>
            <div className="grid grid-cols-2 gap-2">
              {GOAL_TILES.map(({ id, title, sub, icon: Icon }) => {
                const selected = goal === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setGoal(id)}
                    className="flex min-h-[86px] flex-col justify-between rounded-[16px] p-2.5 text-left transition-all duration-150 cursor-pointer [@media(min-height:780px)]:min-h-[104px] [@media(min-height:780px)]:p-3.5"
                    style={{
                      background: selected
                        ? 'linear-gradient(180deg, rgba(183, 255, 0, 0.09) 0%, rgba(21, 31, 22, 0.95) 100%)'
                        : 'linear-gradient(180deg, #0E1410 0%, #151F16 100%)',
                      border: selected
                        ? '1px solid rgba(183, 255, 0, 0.55)'
                        : '1px solid rgba(255, 255, 255, 0.09)',
                    }}
                  >
                    <div className="flex w-full items-start justify-between">
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-[9px] [@media(min-height:780px)]:h-8 [@media(min-height:780px)]:w-8"
                        style={{
                          background: selected
                            ? 'rgba(183, 255, 0, 0.15)'
                            : 'rgba(255, 255, 255, 0.05)',
                          color: selected ? '#B7FF00' : '#A4AEA5',
                        }}
                      >
                        <Icon size={15} strokeWidth={1.75} />
                      </span>
                      {selected && (
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#B7FF00] text-[#101800]">
                          <Check size={10} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 [@media(min-height:780px)]:mt-2.5">
                      <p className="text-[13px] font-semibold leading-tight text-[#F4F7F2] [@media(min-height:780px)]:text-[14px]">
                        {title}
                      </p>
                      <p className="mt-0.5 text-[10.5px] leading-tight text-[#A4AEA5] [@media(min-height:780px)]:text-[11.5px]">
                        {sub}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* EXPERIENCE */}
          <section className="space-y-1">
            <span className="block text-[10.5px] font-semibold tracking-[0.08em] text-[#A4AEA5] uppercase">
              Experience
            </span>
            <div
              className="grid grid-cols-2 gap-1 rounded-[14px] p-1"
              style={{
                background: '#0B0F0C',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <button
                type="button"
                onClick={() => setIsBeginner(true)}
                className="h-[36px] rounded-[10px] text-[12.5px] transition-all duration-150 cursor-pointer [@media(min-height:780px)]:h-[40px] [@media(min-height:780px)]:text-[13px]"
                style={{
                  background: isBeginner ? '#151F16' : 'transparent',
                  border: isBeginner
                    ? '1px solid rgba(183, 255, 0, 0.45)'
                    : '1px solid transparent',
                  color: isBeginner ? '#F4F7F2' : '#A4AEA5',
                  fontWeight: isBeginner ? 600 : 500,
                }}
              >
                Complete beginner
              </button>
              <button
                type="button"
                onClick={() => setIsBeginner(false)}
                className="h-[36px] rounded-[10px] text-[12.5px] transition-all duration-150 cursor-pointer [@media(min-height:780px)]:h-[40px] [@media(min-height:780px)]:text-[13px]"
                style={{
                  background: !isBeginner ? '#151F16' : 'transparent',
                  border: !isBeginner
                    ? '1px solid rgba(183, 255, 0, 0.45)'
                    : '1px solid transparent',
                  color: !isBeginner ? '#F4F7F2' : '#A4AEA5',
                  fontWeight: !isBeginner ? 600 : 500,
                }}
              >
                Some experience
              </button>
            </div>
          </section>
        </main>

        {/* Anchored Bottom CTA */}
        <footer className="shrink-0 pt-2">
          <button
            type="button"
            className="btn-lime !min-h-[46px] [@media(min-height:780px)]:!min-h-[50px]"
            onClick={handleContinueStep1}
            disabled={!name.trim()}
          >
            Continue
          </button>
        </footer>
      </div>
    );
  }

  // Step 2: Egg hatching & naming while Gemini builds the weekly gym plan in the background
  return (
    <div className="flex h-full flex-col justify-between px-5 pt-6 pb-6">
      <div className="flex flex-1 flex-col">
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-[12px] font-medium text-[#A4AEA5]">
            <button
              type="button"
              disabled={enteringDashboard}
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 text-[#A4AEA5] hover:text-[#F4F7F2] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ArrowLeft size={15} strokeWidth={1.75} />
              <span>Back</span>
            </button>
            <span>Step 2 of 2</span>
          </div>
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-full rounded-full bg-[#B7FF00]" />
          </div>
        </div>

        <h1 className="text-[34px] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F7F2]">
          {hatched ? 'Say hello.' : 'Tap to hatch.'}
        </h1>
        <p className="mt-2 text-[14px] text-[#A4AEA5]">
          {hatched
            ? `Your ${daysPerWeek}-day gym plan is ready on the Dashboard.`
            : tapsLeft === 1
              ? 'One more tap and it opens.'
              : `${tapsLeft} taps left before your buddy wakes up.`}
        </p>

        <div className="flex flex-1 flex-col items-center justify-center py-4">
          {!hatched ? (
            <button
              type="button"
              onClick={handleEggTap}
              aria-label={`Tap egg to hatch (${tapsLeft} taps remaining)`}
              className="group relative flex flex-col items-center focus:outline-none cursor-pointer"
            >
              <div
                className={`pet-sprite-wrap h-64 w-64 rounded-full ${eggAnim}`}
                style={{
                  background:
                    'radial-gradient(circle at 50% 52%, rgba(183,255,0,0.24) 0%, rgba(183,255,0,0.09) 40%, rgba(5,7,6,0) 70%)',
                }}
              >
                <img
                  src="/cat-images/egg.jpg"
                  alt="Glowing cat egg ready to hatch"
                  className="pet-sprite-img"
                />
              </div>

              <div className="mt-6 flex items-center gap-2.5">
                {Array.from({ length: TAPS_TO_HATCH }).map((_, i) => (
                  <span
                    key={i}
                    className="h-1 w-10 rounded-full transition-colors duration-200"
                    style={{
                      background: i < taps ? '#B7FF00' : 'rgba(255,255,255,0.14)',
                    }}
                  />
                ))}
              </div>
              <span className="mt-3 text-[13px] font-medium text-[#A4AEA5]">
                Tap the egg
              </span>
            </button>
          ) : (
            <div className="flex flex-col items-center anim-hatch-reveal">
              <div className="pet-sprite-wrap h-56 w-56">
                <img
                  src="/cat-images/level-1.jpg"
                  alt="Level 1 newly hatched Gymmo cat"
                  className="pet-sprite-img"
                />
              </div>
              <span className="mt-1 text-[12px] font-semibold tracking-wide text-[#B7FF00] uppercase">
                Level 1 · Kitten
              </span>
            </div>
          )}
        </div>

        {hatched && (
          <div className="gymmo-card p-4 anim-hatch-reveal">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="pet-name"
                className="text-[12px] font-semibold tracking-wide text-[#A4AEA5] uppercase"
              >
                Name your cat
              </label>
              <span className="tabular text-[11px] font-medium text-[#A4AEA5]">
                Stage 1 of 5
              </span>
            </div>
            <input
              id="pet-name"
              type="text"
              autoFocus
              value={petName}
              onChange={(e) => setPetName(e.target.value)}
              placeholder="Miso"
              maxLength={18}
              className="mt-2 w-full rounded-[12px] border border-white/[0.09] bg-[#050706]/70 px-3.5 py-2.5 text-[15px] font-semibold text-[#F4F7F2] placeholder:text-[#A4AEA5]/50 outline-none focus:border-[#B7FF00]/60"
            />

              <div className="mt-3.5 flex items-center divide-x divide-white/[0.08] border-t border-white/[0.08] pt-3">
                <div className="flex-1 pr-2">
                  <p className="text-[11px] text-[#A4AEA5]">HP</p>
                  <p className="tabular text-[15px] font-bold text-[#F4F7F2]">100</p>
                </div>
                <div className="flex-1 px-3">
                  <p className="text-[11px] text-[#A4AEA5]">Agility</p>
                  <p className="tabular text-[15px] font-bold text-[#F4F7F2]">15</p>
                </div>
                <div className="flex-1 pl-3">
                  <p className="text-[11px] text-[#A4AEA5]">Power</p>
                  <p className="tabular text-[15px] font-bold text-[#F4F7F2]">15</p>
                </div>
              </div>
          </div>
        )}
      </div>

      {hatched && (
        <div className="pt-4 anim-hatch-reveal">
          <button
            type="button"
            className="btn-lime"
            disabled={enteringDashboard}
            onClick={handleFinish}
          >
            {enteringDashboard ? (
              <>
                <Loader2 size={17} strokeWidth={2.2} className="animate-spin" />
                <span>Finishing your gym plan...</span>
              </>
            ) : (
              'Go to Dashboard'
            )}
          </button>
        </div>
      )}
    </div>
  );
}
