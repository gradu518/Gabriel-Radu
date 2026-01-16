import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  colorClass?: string;
  highlight?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, subValue, colorClass = "text-white", highlight = false }) => {
  return (
    <div className={`p-4 rounded-xl border border-slate-700 bg-slate-800 flex flex-col items-center justify-center shadow-sm ${highlight ? 'ring-2 ring-sky-500/50 bg-slate-800/80' : ''}`}>
      <span className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">{label}</span>
      <span className={`text-2xl sm:text-3xl font-bold ${colorClass}`}>
        {value}
      </span>
      {subValue && <span className="text-slate-500 text-xs mt-1">{subValue}</span>}
    </div>
  );
};

export default StatCard;
