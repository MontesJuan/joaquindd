import React from 'react';
import { ResponsiveContainer, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Area } from 'recharts';
import type { WBSItem } from '../types';
import Card from './Card';

interface WbsProgressChartProps {
  wbs: WBSItem[];
}

// A simple color palette for the chart areas
const COLORS = ['#38bdf8', '#fbbf24', '#a78bfa', '#f87171', '#4ade80'];

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-2 bg-slate-700 border border-slate-600 rounded-md shadow-lg">
        <p className="font-bold text-white">{`Fecha: ${label}`}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }}>
            {`${p.name}: ${p.value.toFixed(2)} (Total)`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const WbsProgressChart: React.FC<WbsProgressChartProps> = ({ wbs }) => {
  const processChartData = () => {
    const progressByDate: { [date: string]: { [wbsId: string]: number } } = {};

    wbs.forEach(item => {
      if (item.progressHistory && item.progressHistory.length > 0) {
        item.progressHistory.forEach(entry => {
          if (!progressByDate[entry.date]) {
            progressByDate[entry.date] = {};
          }
          progressByDate[entry.date][item.id] = (progressByDate[entry.date][item.id] || 0) + entry.quantity;
        });
      }
    });

    const sortedDates = Object.keys(progressByDate).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    
    if (sortedDates.length === 0) {
        return [];
    }

    const cumulativeProgress: { [wbsId: string]: number } = {};
    wbs.forEach(item => {
      cumulativeProgress[item.id] = 0;
    });

    const chartData = sortedDates.map(date => {
      const dailyProgress = progressByDate[date];
      Object.keys(dailyProgress).forEach(wbsId => {
        cumulativeProgress[wbsId] += dailyProgress[wbsId];
      });
      return { date, ...cumulativeProgress };
    });

    return chartData;
  };

  const chartData = processChartData();
  const relevantWbsItems = wbs.filter(item => item.progressHistory && item.progressHistory.length > 0);

  if (relevantWbsItems.length === 0) {
    return (
        <Card title="PROGRESO ACUMULADO DE TAREAS (WBS)">
            <div className="flex items-center justify-center h-72 text-slate-500">
                No hay datos de progreso histórico para mostrar.
            </div>
        </Card>
    );
  }

  return (
    <Card title="PROGRESO ACUMULADO DE TAREAS (WBS)">
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <AreaChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis dataKey="date" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {relevantWbsItems.map((item, index) => (
              <Area
                key={item.id}
                type="monotone"
                dataKey={item.id}
                stackId="1"
                stroke={COLORS[index % COLORS.length]}
                fill={COLORS[index % COLORS.length]}
                fillOpacity={0.6}
                name={`${item.code} - ${item.description}`}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default WbsProgressChart;