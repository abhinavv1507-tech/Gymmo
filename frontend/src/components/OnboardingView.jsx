import { useState } from 'react';
import { Activity, ArrowLeft, Check, Flame, Loader2, Repeat, Target } from 'lucide-react';
import { GOAL_META } from '../lib/storage.js';

const GOAL_LIST = [
  { id: 'consistency', icon: Repeat },
  { id: 'lose_fat', icon: Flame },
  { id: 'build_muscle', icon: Target },
  { id: 'stay_active', icon: Activity },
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

  // Step 1: Name, Goal, Days per Week, Beginner Status (no equipment question, full gym)
  if (step === 1) {
    return (
      <div className="flex h-full flex-col justify-between px-5 pt-5 pb-5">
        <div className="scroll-area flex-1 pr-0.5">
          <div className="mb-4">
            <div className="mb-1.5 flex items-center justify-between text-[12px] font-medium text-[#A4AEA5]">
              <span>Step 1 of 2</span>
              <span>Gymmo</span>
            </div>
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-1/2 rounded-full bg-[#B7FF00] transition-all duration-300" />
            </div>
          </div>

          <p className="text-[12px] font-medium text-[#B7FF00]">
            {getGreeting()}
          </p>
          <h1 className="mt-1 text-[34px] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F7F2]">
            Start small.
          </h1>
          <p className="mt-1.5 text-[13.5px] leading-[1.4] text-[#A4AEA5]">
            Tell Kris a bit about you. Your weekly gym plan builds while you hatch your buddy.
          </p>

          <div className="mt-4">
            <label
              htmlFor="user-name"
              className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[#A4AEA5] uppercase"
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
              className="w-full rounded-[14px] border border-white/[0.09] bg-[#0E1410] px-4 py-2.5 text-[15px] font-medium text-[#F4F7F2] placeholder:text-[#A4AEA5]/50 outline-none focus:border-[#B7FF00]/60 transition-colors"
            />
          </div>

          <div className="mt-4">
            <p className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
              Days at the gym per week
            </p>
            <div className="grid grid-cols-4 gap-2">
              {DAY_OPTIONS.map((days) => {
                const active = daysPerWeek === days;
                return (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setDaysPerWeek(days)}
                    className="tabular rounded-[13px] py-2.5 text-center text-[13px] font-bold transition-colors cursor-pointer"
                    style={{
                      background: active ? '#B7FF00' : '#0E1410',
                      color: active ? '#101800' : '#F4F7F2',
                      border: active
                        ? '1px solid #B7FF00'
                        : '1px solid rgba(255,255,255,0.09)',
                    }}
                  >
                    {days} days
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <p className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
              What brings you here?
            </p>
            <div className="flex flex-col gap-2">
              {GOAL_LIST.map(({ id, icon: Icon }) => {
                const selected = goal === id;
                const meta = GOAL_META[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setGoal(id)}
                    className="flex w-full items-center gap-3 rounded-[15px] px-3.5 py-2.5 text-left transition-colors cursor-pointer"
                    style={{
                      background: selected
                        ? 'linear-gradient(180deg, #121B11 0%, #172315 100%)'
                        : 'linear-gradient(180deg, #0E1410 0%, #121A13 100%)',
                      border: selected
                        ? '1px solid #B7FF00'
                        : '1px solid rgba(255,255,255,0.09)',
                    }}
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
                      style={{
                        background: selected ? 'rgba(183,255,0,0.12)' : 'rgba(255,255,255,0.04)',
                        color: selected ? '#B7FF00' : '#A4AEA5',
                      }}
                    >
                      <Icon size={16} strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-semibold leading-tight text-[#F4F7F2]">
                        {meta.label}
                      </p>
                      <p className="truncate text-[11px] leading-[1.3] text-[#A4AEA5]">
                        {meta.subtitle}
                      </p>
                    </div>
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                      style={{
                        background: selected ? '#B7FF00' : 'transparent',
                        border: selected ? 'none' : '1px solid rgba(255,255,255,0.18)',
                        color: '#101800',
                      }}
                    >
                      {selected && <Check size={12} strokeWidth={2.5} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pb-2">
            <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
              Are you a beginner?
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setIsBeginner(true)}
                className="rounded-[13px] px-3 py-2.5 text-center text-[13px] font-semibold transition-colors cursor-pointer"
                style={{
                  background: isBeginner ? 'rgba(183,255,0,0.1)' : '#0E1410',
                  border: isBeginner
                    ? '1px solid #B7FF00'
                    : '1px solid rgba(255,255,255,0.09)',
                  color: isBeginner ? '#F4F7F2' : '#A4AEA5',
                }}
              >
                Complete beginner
              </button>
              <button
                type="button"
                onClick={() => setIsBeginner(false)}
                className="rounded-[13px] px-3 py-2.5 text-center text-[13px] font-semibold transition-colors cursor-pointer"
                style={{
                  background: !isBeginner ? 'rgba(183,255,0,0.1)' : '#0E1410',
                  border: !isBeginner
                    ? '1px solid #B7FF00'
                    : '1px solid rgba(255,255,255,0.09)',
                  color: !isBeginner ? '#F4F7F2' : '#A4AEA5',
                }}
              >
                Some experience
              </button>
            </div>
          </div>
        </div>

        <div className="pt-3">
          <button
            type="button"
            className="btn-lime"
            onClick={handleContinueStep1}
            disabled={!name.trim()}
          >
            Continue
          </button>
        </div>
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
