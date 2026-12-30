import { useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { computeHistoryStats } from '../lib/storage.js';

function formatDayHeading(isoDate) {
  const [y, m, d] = String(isoDate).split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function heatCellBg(count) {
  if (count <= 0) return 'rgba(255, 255, 255, 0.05)';
  if (count === 1) return 'rgba(183, 255, 0, 0.28)';
  if (count === 2) return 'rgba(183, 255, 0, 0.55)';
  return '#B7FF00';
}

export function HistoryModal({
  workoutHistory,
  streakDays,
  weightUnit = 'kg',
  onClose,
}) {
  const stats = useMemo(() => computeHistoryStats(workoutHistory), [workoutHistory]);
  const maxWeekMin = Math.max(10, ...stats.weeklyBuckets.map((b) => b.minutes));
  const activeDaysIn28 = stats.heatmap.filter((d) => d.count > 0).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center bg-[#050706]/96 min-[520px]:absolute min-[520px]:rounded-[36px]"
      role="dialog"
      aria-modal="true"
      aria-label="Workout history and training log"
    >
      <div
        className="flex h-full w-full max-w-[420px] flex-col px-5 pt-5 pb-6"
        style={{
          background:
            'radial-gradient(ellipse 95% 42% at 50% -4%, #101A10 0%, rgba(16,26,16,0.22) 45%, #050706 78%), #050706',
        }}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between text-[12px] text-[#A4AEA5]">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-[#F4F7F2] hover:opacity-80 transition-opacity cursor-pointer"
          >
            <ArrowLeft size={18} strokeWidth={1.75} />
            <span className="text-[13px] font-medium">Back</span>
          </button>
          <span>Training Log</span>
        </div>

        <h1 className="tabular mt-3 text-[34px] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F7F2]">
          {stats.totalMinutes} min
        </h1>
        <p className="mt-1 text-[12px] text-[#A4AEA5]">
          Total moved across your completed sessions.
        </p>

        <div className="scroll-area mt-4 flex-1 space-y-5 pb-4">
          {/* Summary strip */}
          <div className="flex divide-x divide-white/[0.08] border-y border-white/[0.08] py-3">
            <div className="flex-1 pr-2">
              <p className="text-[10.5px] text-[#A4AEA5]">Days active</p>
              <p className="tabular mt-0.5 text-[18px] font-bold text-[#F4F7F2]">
                {stats.totalSessions}
              </p>
            </div>
            <div className="flex-1 px-3">
              <p className="text-[10.5px] text-[#A4AEA5]">Volume</p>
              <p className="tabular mt-0.5 text-[18px] font-bold text-[#F4F7F2]">
                {stats.totalVolume > 0
                  ? `${stats.totalVolume.toLocaleString()} ${weightUnit}`
                  : '—'}
              </p>
            </div>
            <div className="flex-1 pl-3">
              <p className="text-[10.5px] text-[#A4AEA5]">Streak</p>
              <p className="tabular mt-0.5 text-[18px] font-bold text-[#B7FF00]">
                {streakDays}d
              </p>
            </div>
          </div>

          {/* 28-day consistency calendar */}
          <section className="gymmo-card p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[12px] font-semibold tracking-wide text-[#F4F7F2] uppercase">
                Last 28 days
              </h2>
              <span className="tabular text-[11px] text-[#A4AEA5]">
                {activeDaysIn28} / 28 days
              </span>
            </div>
            <div className="mt-3 grid grid-cols-7 gap-1.5">
              {stats.heatmap.map((cell) => (
                <div
                  key={cell.date}
                  title={`${cell.date}: ${cell.count} logged (${cell.minutes} min)`}
                  className="tabular flex aspect-square items-center justify-center rounded-[7px] text-[10px] font-semibold"
                  style={{
                    backgroundColor: heatCellBg(cell.count),
                    color: cell.count >= 2 ? '#101800' : '#A4AEA5',
                    border: cell.isToday
                      ? '1.5px solid #B7FF00'
                      : '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  {cell.dayNum}
                </div>
              ))}
            </div>
          </section>

          {/* 4-week consistency & minutes bar chart */}
          <section className="gymmo-card p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[12px] font-semibold tracking-wide text-[#F4F7F2] uppercase">
                Weekly trend
              </h2>
              <span className="tabular text-[11px] text-[#A4AEA5]">
                {stats.totalLogs} {stats.totalLogs === 1 ? 'log' : 'logs'}
              </span>
            </div>
            <div className="mt-4 grid h-24 grid-cols-4 items-end gap-3">
              {stats.weeklyBuckets.map((bucket) => {
                const pct =
                  bucket.minutes > 0
                    ? Math.max(12, Math.round((bucket.minutes / maxWeekMin) * 100))
                    : 4;
                return (
                  <div
                    key={bucket.label}
                    className="flex h-full flex-col items-center justify-end gap-1.5"
                  >
                    <span className="tabular text-[10.5px] font-semibold text-[#F4F7F2]">
                      {bucket.minutes > 0 ? `${bucket.minutes}m` : '0'}
                    </span>
                    <div className="flex w-full flex-1 items-end">
                      <div
                        className="w-full rounded-[6px] transition-all duration-300"
                        style={{
                          height: `${pct}%`,
                          backgroundColor:
                            bucket.minutes > 0 ? '#B7FF00' : 'rgba(255,255,255,0.08)',
                        }}
                      />
                    </div>
                    <span className="tabular text-[10px] font-medium text-[#A4AEA5]">
                      {bucket.label} · {bucket.activeDays}d
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Session Timeline */}
          <section>
            <h2 className="mb-2 text-[12px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
              Timeline
            </h2>
            {stats.timeline.length === 0 ? (
              <div className="gymmo-card p-4">
                <p className="text-[13px] leading-relaxed text-[#A4AEA5]">
                  No workouts logged yet. Check off an exercise or tap any movement on the
                  Dashboard to record exact sets, reps, and weights.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.timeline.map((day) => (
                  <div key={day.date} className="gymmo-card overflow-hidden">
                    <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5">
                      <span className="text-[12px] font-bold text-[#F4F7F2]">
                        {formatDayHeading(day.date)}
                      </span>
                      <span className="tabular text-[11px] text-[#A4AEA5]">
                        {day.minutes} min · {day.entries.length}{' '}
                        {day.entries.length === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                    <ul className="divide-y divide-white/[0.07]">
                      {day.entries.map((entry) => {
                        const loggedSets = Array.isArray(entry.sets) ? entry.sets : [];
                        const summaryText = loggedSets.length
                          ? loggedSets
                              .slice(0, 3)
                              .map((s) =>
                                s.weight > 0
                                  ? `${s.weight}${entry.unit || weightUnit}×${s.reps}`
                                  : `${s.reps} reps`,
                              )
                              .join(' · ') +
                            (loggedSets.length > 3 ? ` +${loggedSets.length - 3}` : '')
                          : entry.setsReps || 'Completed';

                        return (
                          <li
                            key={entry.id}
                            className="flex items-center justify-between gap-3 px-4 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-semibold text-[#F4F7F2]">
                                {entry.name}
                              </p>
                              <p className="tabular mt-0.5 truncate text-[11px] text-[#A4AEA5]">
                                {summaryText}
                              </p>
                            </div>
                            <span className="tabular shrink-0 text-[11px] font-medium text-[#A4AEA5]">
                              {entry.totalVolume > 0
                                ? `${Math.round(entry.totalVolume)} ${entry.unit || weightUnit}`
                                : `${entry.durationMin || 5}m`}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

