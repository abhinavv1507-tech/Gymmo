import { useMemo, useState } from 'react';
import { ChevronRight, Search, X } from 'lucide-react';
import { ExerciseDemo } from './ExerciseDemo.jsx';

const MUSCLE_FILTERS = ['All', 'Chest', 'Back', 'Legs', 'Arms', 'Core', 'Full Body'];
const EQUIPMENT_FILTERS = ['Any gear', 'Bodyweight', 'Dumbbell', 'Barbell', 'Cable', 'Kettlebell'];

export function ExercisesView({ exercises, sourceLabel, loading, onSelectExercise }) {
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState('All');
  const [equipment, setEquipment] = useState('Any gear');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (muscle !== 'All' && ex.muscle !== muscle) return false;
      if (equipment !== 'Any gear' && ex.equipment.toLowerCase() !== equipment.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.muscle.toLowerCase().includes(q) ||
        ex.rawTarget.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q)
      );
    });
  }, [exercises, query, muscle, equipment]);

  return (
    <div className="scroll-area flex-1 px-5 pt-5 pb-28">
      <h1 className="text-[32px] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F7F2]">
        Exercises
      </h1>
      <p className="tabular mt-1 text-[12px] text-[#A4AEA5]">
        {loading
          ? 'Loading open dataset...'
          : `${filtered.length} of ${exercises.length} movements · ${sourceLabel}`}
      </p>

      <div className="mt-4 flex items-center gap-2.5 rounded-[14px] border border-white/[0.09] bg-[#0E1410] px-3.5 py-2.5">
        <Search size={16} strokeWidth={1.75} className="shrink-0 text-[#A4AEA5]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search squats, push-ups, rows..."
          className="min-w-0 flex-1 bg-transparent text-[14px] text-[#F4F7F2] placeholder:text-[#A4AEA5]/55 outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="text-[#A4AEA5] hover:text-[#F4F7F2] cursor-pointer"
          >
            <X size={15} strokeWidth={1.75} />
          </button>
        )}
      </div>

      <div className="h-scroll -mx-5 mt-3.5 flex gap-2 px-5">
        {MUSCLE_FILTERS.map((m) => {
          const active = muscle === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setMuscle(m)}
              className="shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer"
              style={{
                background: active ? '#B7FF00' : '#0E1410',
                color: active ? '#101800' : '#F4F7F2',
                border: active ? '1px solid #B7FF00' : '1px solid rgba(255,255,255,0.09)',
              }}
            >
              {m}
            </button>
          );
        })}
      </div>

      <div className="h-scroll -mx-5 mt-2 flex gap-1.5 px-5 pb-1">
        {EQUIPMENT_FILTERS.map((eq) => {
          const active = equipment === eq;
          return (
            <button
              key={eq}
              type="button"
              onClick={() => setEquipment(eq)}
              className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer"
              style={{
                color: active ? '#B7FF00' : '#A4AEA5',
                background: active ? 'rgba(183,255,0,0.09)' : 'transparent',
                border: active ? '1px solid rgba(183,255,0,0.35)' : '1px solid rgba(255,255,255,0.07)',
              }}
            >
              {eq}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 border-t border-white/[0.08] pt-8">
          <p className="text-[14px] text-[#A4AEA5]">No matching movements found.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setMuscle('All');
              setEquipment('Any gear');
            }}
            className="btn-secondary mt-3 px-4 py-2 text-[12px]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {filtered.slice(0, 60).map((ex) => (
            <li key={ex.id}>
              <button
                type="button"
                onClick={() => onSelectExercise(ex)}
                className="flex w-full items-center gap-3.5 py-3 text-left transition-colors hover:bg-white/[0.02] cursor-pointer"
              >
                <ExerciseDemo
                  name={ex.name}
                  gifUrl={ex.gifUrl}
                  frameUrls={ex.frameUrls}
                  playing={false}
                  compact
                  className="h-14 w-14 shrink-0 rounded-[12px] border border-white/[0.08]"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-[#F4F7F2]">
                    {ex.name}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-[#A4AEA5]">
                    {ex.rawTarget} · {ex.equipment}
                    {ex.gifUrl ? ' · Looping GIF' : ''}
                  </p>
                </div>
                <ChevronRight
                  size={16}
                  strokeWidth={1.75}
                  className="shrink-0 text-[#A4AEA5]/65"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
