import { useEffect, useState } from 'react';
import { Calendar, Check, ChevronRight, Clock, Loader2, RotateCcw } from 'lucide-react';
import {
  formatShortDate,
  getEncouragementLine,
  getEvolutionStage,
  getPetSpritePath,
  getStreakMultiplier,
  xpRequiredForNextLevel,
} from '../lib/storage.js';

const DAY_OPTIONS = [3, 4, 5, 6];

function parseRestSeconds(item) {
  if (typeof item.restSeconds === 'number' && item.restSeconds >= 10) return item.restSeconds;
  const match = String(item.restTime || '').match(/(\d+)/);
  if (match) {
    const val = Number(match[1]);
    if (val >= 10 && val <= 300) return val;
  }
  return 60;
}

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`;
}

export function DashboardView({
  user,
  pet,
  weeklyPlan,
  activeDayIndex,
  planTitle,
  planSource,
  generatingPlan,
  onSelectDay,
  onGenerateWeeklyPlan,
  onToggleExercise,
  onOpenExercise,
  onOpenHistory,
  onAskKris,
  onOpenPet,
  onResetDemo,
}) {
  const [selectedDays, setSelectedDays] = useState(user.daysPerWeek || 4);
  const [showEditWeek, setShowEditWeek] = useState(false);

  // Built-in lightweight rest timer (tap any exercise's rest pill to start/stop)
  const [activeTimerId, setActiveTimerId] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!activeTimerId || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setActiveTimerId(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTimerId, secondsLeft > 0]);

  const hasWeeklyPlan = Array.isArray(weeklyPlan) && weeklyPlan.length > 0;
  const safeDayIndex = hasWeeklyPlan ? Math.min(activeDayIndex, weeklyPlan.length - 1) : 0;
  const activeDay = hasWeeklyPlan ? weeklyPlan[safeDayIndex] : null;
  const dayExercises = (activeDay?.exercises || []).slice(0, 4);

  const completedCount = dayExercises.filter((item) => item.completed).length;
  const totalCount = dayExercises.length;
  const xpNeeded = xpRequiredForNextLevel(pet.level);
  const xpPct = Math.min(100, Math.round((pet.xp / Math.max(1, xpNeeded)) * 100));
  const stage = getEvolutionStage(pet.level);
  const loginStreak = Math.max(1, Number(user.loginStreak) || Number(user.streakDays) || 1);
  const streakMultiplier = getStreakMultiplier(loginStreak);
  const isSad = Boolean(user.sadActive);
  const missedDays = Number(user.missedDays) || 0;
  const encouragement = getEncouragementLine(
    user.name,
    completedCount,
    totalCount,
    isSad,
    missedDays,
  );

  const showSetup = !hasWeeklyPlan || showEditWeek;

  const dayColsClass =
    weeklyPlan.length === 3
      ? 'grid-cols-3'
      : weeklyPlan.length === 5
        ? 'grid-cols-5'
        : weeklyPlan.length >= 6
          ? 'grid-cols-6'
          : 'grid-cols-4';

  function handleRebuild() {
    setShowEditWeek(false);
    setActiveTimerId(null);
    setSecondsLeft(0);
    onGenerateWeeklyPlan(selectedDays);
  }

  function handleToggleTimer(e, item) {
    e.stopPropagation();
    if (activeTimerId === item.id) {
      setActiveTimerId(null);
      setSecondsLeft(0);
    } else {
      setActiveTimerId(item.id);
      setSecondsLeft(parseRestSeconds(item));
    }
  }

  return (
    <div
      className="flex h-full flex-col justify-between overflow-hidden px-4 pt-3 pb-[calc(84px+env(safe-area-inset-bottom,0px))] select-none"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 80% 34% at 28% 0%, #101A10 0%, rgba(16, 26, 16, 0) 100%)',
      }}
    >
      {/* 1. Top Utility Row */}
      <header className="flex h-6 shrink-0 items-center justify-between">
        <span className="text-[12px] font-medium tracking-tight text-[#A4AEA5]">
          {formatShortDate()}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#A4AEA5] transition-colors hover:text-[#B7FF00] cursor-pointer"
          >
            <Calendar size={12} strokeWidth={1.75} />
            <span>Log</span>
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#A4AEA5] transition-colors hover:text-[#F4F7F2] cursor-pointer"
          >
            <RotateCcw size={12} strokeWidth={1.75} />
            <span>Reset Demo</span>
          </button>
        </div>
      </header>

      {/* 2. HERO PET STAGE (Open & unboxed, large cat, entire stage opens Pet tab) */}
      <button
        type="button"
        onClick={onOpenPet}
        aria-label={`Open ${pet.name}'s pet space`}
        className="group flex w-full shrink-0 items-center gap-3 py-1 text-left focus:outline-none cursor-pointer"
      >
        {/* Left: Large unboxed zoomed cat sprite (tuned cleanly for narrow phones) */}
        <div className="pet-sprite-wrap -ml-3 h-[160px] w-[140px] shrink-0 overflow-hidden min-[400px]:h-[172px] min-[400px]:w-[154px]">
          <img
            src={getPetSpritePath(pet.level, isSad)}
            alt={isSad ? `${pet.name} missed you` : `${pet.name} stage ${stage}`}
            className="pet-sprite-img scale-[1.52] transition-transform duration-200 group-active:scale-[1.45]"
          />
        </div>

        {/* Right: Streak, Pts, Cat Name, Quote, Stats, XP */}
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h1 className="tabular whitespace-nowrap text-[22px] font-bold leading-[1.08] tracking-[-0.03em] text-[#F4F7F2] min-[400px]:text-[25px]">
            {isSad
              ? 'Missed me?'
              : `${loginStreak} ${loginStreak === 1 ? 'day' : 'days'} streak`}
          </h1>

          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="tabular inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: 'rgba(183, 255, 0, 0.12)',
                border: '1px solid rgba(183, 255, 0, 0.28)',
                color: '#B7FF00',
              }}
            >
              {pet.coins ?? pet.points ?? 0} coins
            </span>
            <span
              className="tabular inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
              style={{
                backgroundColor: isSad
                  ? 'rgba(255, 118, 118, 0.12)'
                  : 'rgba(255, 255, 255, 0.05)',
                border: isSad
                  ? '1px solid rgba(255, 118, 118, 0.3)'
                  : '1px solid rgba(255, 255, 255, 0.1)',
                color: isSad ? '#FF9B9B' : '#F4F7F2',
              }}
            >
              {isSad ? `Lv ${pet.level} · Sad` : `${streakMultiplier}× XP`}
            </span>
          </div>

          <div className="mt-0.5 flex items-center gap-1">
            <span className="truncate text-[19px] font-bold leading-none tracking-tight text-[#F4F7F2]">
              {pet.name}
            </span>
            <ChevronRight
              size={16}
              strokeWidth={1.75}
              className="shrink-0 text-[#A4AEA5] transition-transform group-hover:translate-x-0.5"
            />
          </div>

          <p className="text-[12px] leading-snug text-[#A4AEA5]">{encouragement}</p>

          <div className="mt-0.5 flex flex-nowrap items-center gap-1">
            <span className="tabular whitespace-nowrap rounded-md border border-white/10 bg-[#151F16]/80 px-1.5 py-0.5 text-[10px] font-semibold text-[#F4F7F2] min-[400px]:px-2 min-[400px]:text-[10.5px]">
              HP {pet.stats.hp}
            </span>
            <span className="tabular whitespace-nowrap rounded-md border border-white/10 bg-[#151F16]/80 px-1.5 py-0.5 text-[10px] font-semibold text-[#F4F7F2] min-[400px]:px-2 min-[400px]:text-[10.5px]">
              AGI {pet.stats.agility ?? pet.stats.speed ?? 15}
            </span>
            <span className="tabular whitespace-nowrap rounded-md border border-white/10 bg-[#151F16]/80 px-1.5 py-0.5 text-[10px] font-semibold text-[#F4F7F2] min-[400px]:px-2 min-[400px]:text-[10.5px]">
              PWR {pet.stats.power}
            </span>
          </div>

          <div className="mt-1">
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#B7FF00] transition-all duration-300"
                style={{ width: `${xpPct}%` }}
              />
            </div>
            <p className="tabular mt-1 text-[10.5px] font-medium text-[#A4AEA5]">
              {pet.xp} / {xpNeeded} XP
            </p>
          </div>
        </div>
      </button>

      {showSetup ? (
        <section className="gymmo-card flex shrink-0 flex-col gap-3.5 rounded-[18px] p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="pet-sprite-wrap h-9 w-9 rounded-full bg-[#050706]/60">
                <img src="/kris-coach.jpg" alt="Kris coach" className="pet-sprite-img" />
              </div>
              <span className="text-[11px] font-semibold tracking-wide text-[#B7FF00] uppercase">
                Kris · Weekly split
              </span>
            </div>
            {hasWeeklyPlan && (
              <button
                type="button"
                onClick={() => setShowEditWeek(false)}
                className="text-[12px] font-medium text-[#A4AEA5] hover:text-[#F4F7F2] cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>

          <div>
            <h2 className="text-[18px] font-bold leading-tight text-[#F4F7F2]">
              Days at the gym per week
            </h2>
            <p className="mt-1 text-[12px] text-[#A4AEA5]">
              Strictly 1–2 focused body parts each day.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {DAY_OPTIONS.map((d) => {
              const active = selectedDays === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDays(d)}
                  className="tabular rounded-[12px] py-2.5 text-[12px] font-semibold transition-colors cursor-pointer"
                  style={{
                    background: active ? '#B7FF00' : '#0E1410',
                    color: active ? '#101800' : '#F4F7F2',
                    border: active
                      ? '1px solid #B7FF00'
                      : '1px solid rgba(255,255,255,0.09)',
                  }}
                >
                  {d} days
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={generatingPlan}
            onClick={handleRebuild}
            className="btn-lime"
          >
            {generatingPlan ? (
              <>
                <Loader2 size={17} strokeWidth={2.2} className="animate-spin" />
                <span>Building split...</span>
              </>
            ) : (
              'Update Weekly Plan'
            )}
          </button>
        </section>
      ) : (
        <>
          {/* 3. Day Switcher Section */}
          <section className="flex shrink-0 flex-col gap-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate text-[18px] font-bold leading-tight tracking-tight text-[#F4F7F2]">
                  {activeDay?.focus || planTitle || 'Workout day'}
                </h2>
                <p className="tabular mt-0.5 text-[12px] text-[#A4AEA5]">
                  {completedCount} of {totalCount} done ·{' '}
                  <button
                    type="button"
                    onClick={() => setShowEditWeek(true)}
                    className="text-[#F4F7F2]/80 hover:text-[#B7FF00] hover:underline transition-colors cursor-pointer"
                  >
                    Edit split
                  </button>
                  {planSource === 'gemini' ? '' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={onAskKris}
                className="pill-lime shrink-0 px-3 py-1.5 text-[12px] font-semibold tracking-tight"
              >
                Ask Kris
              </button>
            </div>

            <div className={`grid gap-2 ${dayColsClass}`}>
              {weeklyPlan.map((day, idx) => {
                const selected = idx === safeDayIndex;
                const doneInDay = day.exercises.slice(0, 4).filter((e) => e.completed).length;
                const totalInDay = Math.min(4, day.exercises.length);
                const shortLabel =
                  weeklyPlan.length >= 5 ? `D${idx + 1}` : day.dayLabel || `Day ${idx + 1}`;
                return (
                  <button
                    key={`${day.dayLabel}-${idx}`}
                    type="button"
                    onClick={() => {
                      onSelectDay(idx);
                      setActiveTimerId(null);
                      setSecondsLeft(0);
                    }}
                    className="flex flex-col items-center justify-center rounded-xl py-2 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: selected ? '#B7FF00' : 'rgba(255,255,255,0.03)',
                      color: selected ? '#101800' : '#A4AEA5',
                      border: selected
                        ? '1px solid #B7FF00'
                        : '1px solid rgba(255,255,255,0.1)',
                    }}
                  >
                    <span className="tabular text-[12px] font-bold leading-tight">
                      {shortLabel}
                    </span>
                    <span
                      className="tabular mt-0.5 text-[10.5px] font-medium leading-tight"
                      style={{
                        color: selected ? 'rgba(16,24,0,0.78)' : '#A4AEA5',
                      }}
                    >
                      {doneInDay}/{totalInDay}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Unified Workout Checklist Card */}
          <section className="gymmo-card shrink-0 overflow-hidden rounded-[18px]">
            <div className="divide-y divide-white/[0.08]">
              {dayExercises.map((item) => {
                const isTiming = activeTimerId === item.id;
                const defaultRest = parseRestSeconds(item);
                return (
                  <div
                    key={item.id}
                    onClick={() => onOpenExercise(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenExercise(item);
                      }
                    }}
                    className="flex h-[54px] items-center justify-between gap-2.5 px-3.5 transition-colors hover:bg-white/[0.02] active:bg-white/[0.04] cursor-pointer min-[400px]:h-[58px]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={item.completed}
                        aria-label={`Mark ${item.name} complete`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleExercise(item.id);
                        }}
                        className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[6px] transition-colors cursor-pointer"
                        style={{
                          backgroundColor: item.completed ? '#B7FF00' : 'transparent',
                          border: item.completed
                            ? '1.5px solid #B7FF00'
                            : '1.5px solid rgba(164, 174, 165, 0.55)',
                          color: '#101800',
                        }}
                      >
                        {item.completed && <Check size={13} strokeWidth={2.75} />}
                      </button>

                      <div className="min-w-0">
                        <p
                          className="truncate text-[14px] font-semibold leading-tight transition-colors"
                          style={{
                            color: item.completed ? '#A4AEA5' : '#F4F7F2',
                            textDecoration: item.completed ? 'line-through' : 'none',
                          }}
                        >
                          {item.name}
                        </p>
                        <p className="tabular mt-0.5 text-[11.5px] text-[#A4AEA5]">
                          {item.setsReps}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => handleToggleTimer(e, item)}
                        aria-label={
                          isTiming
                            ? `Stop timer (${secondsLeft} seconds remaining)`
                            : `Start ${defaultRest} second rest timer`
                        }
                        className="tabular inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
                        style={{
                          backgroundColor: isTiming ? '#B7FF00' : 'rgba(255,255,255,0.05)',
                          color: isTiming ? '#101800' : '#A4AEA5',
                          border: isTiming
                            ? '1px solid #B7FF00'
                            : '1px solid rgba(255,255,255,0.1)',
                        }}
                      >
                        <Clock size={11} strokeWidth={isTiming ? 2 : 1.75} />
                        <span>{isTiming ? formatTimer(secondsLeft) : `${defaultRest}s`}</span>
                      </button>
                      <ChevronRight size={15} strokeWidth={1.75} className="text-[#A4AEA5]/60" />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
