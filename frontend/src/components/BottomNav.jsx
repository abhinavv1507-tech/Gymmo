import { Compass, Dumbbell, Home, PawPrint } from 'lucide-react';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'kris', label: 'Kris', icon: Compass },
  { id: 'exercises', label: 'Exercises', icon: Dumbbell },
  { id: 'pet', label: 'Pet', icon: PawPrint },
];

export function BottomNav({ activeTab, onChange }) {
  return (
    <nav
      aria-label="Primary navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-3 min-[520px]:absolute"
      style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
    >
      <div className="bottom-nav-glass pointer-events-auto flex w-full max-w-[396px] items-center justify-between px-2 py-2">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className="flex flex-1 flex-col items-center justify-center gap-1 rounded-[16px] py-1.5 transition-colors cursor-pointer"
              style={{
                color: isActive ? '#B7FF00' : '#A4AEA5',
                background: isActive ? 'rgba(183, 255, 0, 0.08)' : 'transparent',
              }}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={19} strokeWidth={1.75} />
              <span className="text-[11px] font-semibold tracking-tight leading-none">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
