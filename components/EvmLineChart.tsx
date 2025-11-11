import React from 'react';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Line } from 'recharts';
import type { EvmDataPoint } from '../types';
import Card from './Card';

interface EvmLineChartProps {
  data: EvmDataPoint[];
}

const currencyFormatter = (value: number) => `$${(value / 1000).toFixed(0)}k`;

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-2 bg-slate-700 border border-slate-600 rounded-md shadow-lg">
        <p className="font-bold text-white">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }}>
            {`${p.name}: ${p.value ? currencyFormatter(p.value) : 'N/A'}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const EvmLineChart: React.FC<EvmLineChartProps> = ({ data }) => {
  return (
    <Card title="EVM">
      <div className="w-full h-72 lg:h-96 print:h-[40vh]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis dataKey="month" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" tickFormatter={currencyFormatter} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line type="monotone" dataKey="BAC" stroke="#f87171" strokeWidth={2} dot={false} name="BAC" />
            <Line type="monotone" dataKey="PV" stroke="#38bdf8" strokeWidth={2} name="PV" />
            <Line type="monotone" dataKey="EV" stroke="#fbbf24" strokeWidth={2} name="EV" />
            <Line type="monotone" dataKey="AC" stroke="#a78bfa" strokeWidth={2} name="AC" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default EvmLineChart;