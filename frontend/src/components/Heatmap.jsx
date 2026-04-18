import { useMemo } from 'react';

function getIntensityClass(count) {
  if (count >= 4) return 'bg-emerald-400';
  if (count >= 3) return 'bg-emerald-500/70';
  if (count >= 2) return 'bg-emerald-600/50';
  if (count >= 1) return 'bg-emerald-700/30';
  return 'bg-dark-700';
}

export default function Heatmap({ data }) {
  const weeks = useMemo(() => {
    const result = [];
    const today = new Date();
    for (let w = 0; w < 52; w++) {
      const week = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(today);
        date.setDate(today.getDate() - (w * 7 + (6 - d)));
        const iso = date.toISOString().split('T')[0];
        week.push({ date: iso, count: data?.[iso] || 0 });
      }
      result.unshift(week);
    }
    return result;
  }, [data]);

  const total = useMemo(() => Object.values(data || {}).reduce((a, b) => a + b, 0), [data]);

  return (
    <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Activity Heatmap</h3>
        <span className="text-sm text-gray-500">{total} contributions in the last year</span>
      </div>
      <div className="overflow-x-auto">
        <div className="flex gap-1 min-w-max">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((day, di) => (
                <div
                  key={di}
                  title={`${day.date}: ${day.count} activities`}
                  className={`w-3 h-3 rounded-sm ${getIntensityClass(day.count)} transition-colors hover:ring-1 ring-white/30`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
        <span>Less</span>
        <div className="flex gap-1">
          <div className="w-3 h-3 rounded-sm bg-dark-700" />
          <div className="w-3 h-3 rounded-sm bg-emerald-700/30" />
          <div className="w-3 h-3 rounded-sm bg-emerald-600/50" />
          <div className="w-3 h-3 rounded-sm bg-emerald-500/70" />
          <div className="w-3 h-3 rounded-sm bg-emerald-400" />
        </div>
        <span>More</span>
      </div>
    </div>
  );
}
