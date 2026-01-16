import React from 'react';
import { CptCodeDefinition } from '../types';

interface CptInputRowProps {
  item: CptCodeDefinition;
  count: number;
  onChange: (code: string, value: string) => void;
}

const CptInputRow: React.FC<CptInputRowProps> = ({ item, count, onChange }) => {
  return (
    <div className="bg-slate-800/50 p-3 rounded-lg flex items-center justify-between border border-slate-700/50 hover:border-slate-600 transition-colors group">
      <div className="flex-1 pr-4 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-sky-400 text-lg font-mono">{item.code}</span>
          <span className="text-xs text-slate-500 font-medium bg-slate-900/50 px-1.5 py-0.5 rounded">
            {item.rvu.toFixed(2)} RVU
          </span>
        </div>
        <div className="text-xs text-slate-400 truncate group-hover:text-slate-300 transition-colors" title={item.description}>
          {item.description}
        </div>
      </div>
      <div className="flex items-center">
        <input
          type="number"
          min="0"
          value={count || ''}
          placeholder="0"
          onChange={(e) => onChange(item.code, e.target.value)}
          className="w-16 h-10 p-2 bg-slate-900 border border-slate-600 rounded-lg text-center text-white focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none transition-all placeholder-slate-700 font-mono text-lg"
          onFocus={(e) => e.target.select()}
        />
      </div>
    </div>
  );
};

export default CptInputRow;
