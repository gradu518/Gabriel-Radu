import React from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, CartesianGrid, YAxis } from 'recharts';
import { ChartDataPoint } from '../types';

interface TrendChartProps {
  data: ChartDataPoint[];
}

const TrendChart: React.FC<TrendChartProps> = ({ data }) => {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 bg-slate-800 rounded-lg text-slate-500 text-sm">
        No data available for trends.
      </div>
    );
  }

  return (
    <div className="w-full h-64 bg-slate-800 p-4 rounded-xl shadow-lg animate-fade-in">
      <h3 className="text-lg font-bold text-sky-400 mb-4 text-center">30-Day Performance Trend</h3>
      <ResponsiveContainer width="100%" height="80%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
          <XAxis 
            dataKey="date" 
            tick={{ fill: '#94a3b8', fontSize: 10 }} 
            tickLine={false}
            axisLine={false}
            minTickGap={20}
          />
          <YAxis 
            hide 
          />
          <Tooltip 
            cursor={{ fill: 'rgba(56, 189, 248, 0.1)' }}
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
            itemStyle={{ color: '#38bdf8' }}
            formatter={(value: number) => [value.toFixed(2), 'RVU']}
            labelStyle={{ color: '#94a3b8', marginBottom: '0.25rem' }}
          />
          <Bar 
            dataKey="total" 
            fill="#38bdf8" 
            radius={[4, 4, 0, 0]}
            animationDuration={1000}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TrendChart;
