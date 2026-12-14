import React from 'react';

interface StatCardProps {
  label: string;
  value: number | string;
  helperText?: string;
  accent?: 'default' | 'amber' | 'navy' | 'emerald';
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  helperText,
  accent = 'default',
}) => {
  const valueColor =
    accent === 'amber'
      ? 'text-amber-700'
      : accent === 'navy'
      ? 'text-[#0F2140]'
      : accent === 'emerald'
      ? 'text-emerald-700'
      : 'text-slate-900';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className={`text-3xl font-bold tracking-tight tabular-nums ${valueColor}`}>
        {value}
      </p>
      {helperText && (
        <p className="text-xs text-slate-500 border-t border-slate-100 pt-2.5">
          {helperText}
        </p>
      )}
    </div>
  );
};
