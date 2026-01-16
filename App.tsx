import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { CPT_CODES_DATA, CATEGORIES_ORDER, STORAGE_KEYS } from './constants';
import { RvuHistory, ChartDataPoint, DailyCounts, CptCodeDefinition, DayRecord } from './types';
import TrendChart from './components/TrendChart';
import StatCard from './components/StatCard';
import CptInputRow from './components/CptInputRow';

// SVG Icons
const ChartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
);
const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
);
const RefreshIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>
);

export default function App() {
  // --- State Initialization ---
  const [date, setDate] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.LAST_DATE) || new Date().toISOString().slice(0, 10);
  });

  const [rvuHistory, setRvuHistory] = useState<RvuHistory>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [counts, setCounts] = useState<DailyCounts>({});

  const [extraRvu, setExtraRvu] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.EXTRA_ANNUAL);
    return saved ? parseFloat(saved) : 0;
  });

  const [showGraph, setShowGraph] = useState(false);

  // --- Effects ---

  // Load counts for the selected date
  useEffect(() => {
    const dayData = rvuHistory[date];
    const defaultCounts: DailyCounts = {};
    CPT_CODES_DATA.forEach(c => defaultCounts[c.code] = 0);
    
    if (dayData && dayData.counts) {
      setCounts({ ...defaultCounts, ...dayData.counts });
    } else {
      setCounts(defaultCounts);
    }
    
    localStorage.setItem(STORAGE_KEYS.LAST_DATE, date);
  }, [date, rvuHistory]);

  // Persist extra RVU
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXTRA_ANNUAL, extraRvu.toString());
  }, [extraRvu]);

  // --- Computations ---

  const currentDailyTotal = useMemo(() => {
    return CPT_CODES_DATA.reduce((sum, item) => sum + ((counts[item.code] || 0) * item.rvu), 0);
  }, [counts]);

  // Bonus Formula: ((DailyTotal * 200) + ExtraRVU - 4850) * 47.42
  // Note: 4850 is a threshold, 47.42 is the conversion factor.
  const projectedBonus = useMemo(() => {
    const base = (currentDailyTotal * 200) + extraRvu - 4850;
    return Math.max(0, base * 47.42);
  }, [currentDailyTotal, extraRvu]);

  const stats = useMemo(() => {
    const sortedDates = Object.keys(rvuHistory)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
      .slice(0, 30);
    
    const last30Sum = sortedDates.reduce((acc, d) => acc + ((rvuHistory[d] as DayRecord)?.totalRvu || 0), 0);
    const avg30 = sortedDates.length ? last30Sum / sortedDates.length : 0;
    
    const currentMonthPrefix = date.substring(0, 7);
    const monthSum = Object.keys(rvuHistory)
      .filter(d => d.startsWith(currentMonthPrefix))
      .reduce((acc, d) => acc + ((rvuHistory[d] as DayRecord)?.totalRvu || 0), 0);
      
    return { avg30, monthSum };
  }, [rvuHistory, date]);

  const chartData: ChartDataPoint[] = useMemo(() => {
    const entries = Object.entries(rvuHistory).map(([d, val]) => ({
      date: d,
      total: (val as DayRecord).totalRvu || 0
    }));
    return entries
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-30);
  }, [rvuHistory]);

  const groupedCodes = useMemo(() => {
    return CPT_CODES_DATA.reduce((acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {} as Record<string, CptCodeDefinition[]>);
  }, []);

  // --- Handlers ---

  const handleCountChange = useCallback((code: string, valStr: string) => {
    let val = parseInt(valStr, 10);
    if (isNaN(val) || val < 0) val = 0;
    
    setCounts(prevCounts => {
      const newCounts = { ...prevCounts, [code]: val };
      
      // We calculate total immediately to update history without waiting for an effect
      const total = CPT_CODES_DATA.reduce((sum, item) => sum + ((newCounts[item.code] || 0) * item.rvu), 0);
      
      setRvuHistory(prevHistory => {
        const newHistory = { 
          ...prevHistory, 
          [date]: { totalRvu: total, counts: newCounts } 
        };
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(newHistory));
        return newHistory;
      });
      
      return newCounts;
    });
  }, [date]);

  const handleResetDay = () => {
    if (!window.confirm("Are you sure you want to reset all counts for today?")) return;
    
    const newCounts: DailyCounts = {};
    CPT_CODES_DATA.forEach(c => newCounts[c.code] = 0);
    setCounts(newCounts);
    
    const newHistory = { ...rvuHistory, [date]: { totalRvu: 0, counts: newCounts } };
    setRvuHistory(newHistory);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(newHistory));
  };

  const handleExport = () => {
    const header = ['Date', 'Total RVU', ...CPT_CODES_DATA.map(c => c.code)];
    const rows = Object.entries(rvuHistory).map(([d, val]) => {
      const data = val as DayRecord;
      const row = [d, (data.totalRvu || 0).toFixed(2)];
      CPT_CODES_DATA.forEach(c => row.push((data.counts?.[c.code] || 0).toString()));
      return row.join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rvu_export_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center pb-12 font-sans selection:bg-sky-500/30">
      
      {/* Header Section */}
      <div className="w-full bg-slate-800 border-b border-slate-700 shadow-md sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-500 rounded-lg flex items-center justify-center shadow-lg shadow-sky-500/20">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white leading-tight">RVU Pro Tracker</h1>
              <p className="text-xs text-slate-400">Productivity & Projection</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 bg-slate-900/50 p-1 rounded-lg border border-slate-700">
             <button 
               onClick={() => {
                 const d = new Date(date);
                 d.setDate(d.getDate() - 1);
                 setDate(d.toISOString().slice(0, 10));
               }}
               className="p-2 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors"
             >
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
             </button>
             <input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent text-white text-sm font-medium focus:outline-none p-1 text-center w-32"
            />
            <button 
               onClick={() => {
                 const d = new Date(date);
                 d.setDate(d.getDate() + 1);
                 setDate(d.toISOString().slice(0, 10));
               }}
               className="p-2 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors"
             >
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
             </button>
          </div>
        </div>
      </div>

      <main className="w-full max-w-4xl px-4 mt-6 space-y-6">
        
        {/* Top Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard 
            label="Daily Total" 
            value={currentDailyTotal.toFixed(2)} 
            subValue="RVUs"
            highlight={true}
            colorClass="text-sky-400"
          />
          <StatCard 
            label="Projected Bonus" 
            value={`$${projectedBonus.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} 
            colorClass="text-emerald-400"
            subValue="Annualized"
          />
          <StatCard 
            label="30-Day Avg" 
            value={stats.avg30.toFixed(2)} 
            colorClass="text-amber-400"
            subValue="RVUs / Day"
          />
           <StatCard 
            label="Monthly Total" 
            value={stats.monthSum.toFixed(2)} 
            colorClass="text-fuchsia-400"
            subValue={new Date(date).toLocaleString('default', { month: 'long' })}
          />
        </div>

        {/* Chart Toggle & Chart */}
        <div className="space-y-4">
          <button 
            onClick={() => setShowGraph(!showGraph)} 
            className="w-full flex items-center justify-center gap-2 py-2 text-sm text-slate-400 hover:text-sky-400 transition-colors border-t border-b border-slate-800"
          >
            <ChartIcon />
            {showGraph ? "Hide Trends" : "Show 30-Day Trends"}
          </button>
          
          {showGraph && <TrendChart data={chartData} />}
        </div>

        {/* Input Sections */}
        <div className="space-y-8">
          {CATEGORIES_ORDER.map(category => (
            <div key={category} className="animate-fade-in-up">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 pl-1 border-l-4 border-sky-600">
                {category}
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {groupedCodes[category]?.map(item => (
                  <CptInputRow 
                    key={item.code} 
                    item={item} 
                    count={counts[item.code] || 0} 
                    onChange={handleCountChange} 
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Settings & Actions Area */}
        <div className="mt-12 bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-4">Settings & Actions</h3>
          
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end justify-between">
             {/* Extra RVU Input */}
            <div className="flex flex-col gap-2 w-full md:w-auto">
              <label className="text-sm text-slate-400">
                Additional Annual RVUs (e.g. Teaching/Admin)
              </label>
              <div className="relative">
                <input 
                  type="number" 
                  value={extraRvu || ''} 
                  onChange={(e) => setExtraRvu(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full md:w-64 bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:border-sky-500 focus:outline-none pl-4"
                />
                <span className="absolute right-4 top-3 text-slate-600 text-sm">RVUs</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 w-full md:w-auto">
              <button 
                onClick={handleResetDay} 
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/50 rounded-lg transition-all text-sm font-medium"
              >
                <RefreshIcon />
                Reset Day
              </button>
              <button 
                onClick={handleExport} 
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 bg-sky-600 hover:bg-sky-500 text-white rounded-lg shadow-lg shadow-sky-900/50 transition-all text-sm font-medium"
              >
                <DownloadIcon />
                Export CSV
              </button>
            </div>
          </div>
        </div>

      </main>
      
      <footer className="mt-12 text-center text-slate-600 text-xs">
        <p>&copy; {new Date().getFullYear()} RVU Pro Tracker. Stored locally on your device.</p>
      </footer>
    </div>
  );
}