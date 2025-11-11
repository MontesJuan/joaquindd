import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { DonutChartData } from '../types';
import Card from './Card';

interface KpiDonutChartProps {
  title: string;
  data: DonutChartData[];
  colors: string[];
  centerValue: string;
  isSpent?: boolean;
}

const KpiDonutChart: React.FC<KpiDonutChartProps> = ({ title, data, colors, centerValue, isSpent = false }) => {
  const displayData = isSpent ? [...data].reverse() : data;
  const displayColors = isSpent ? [...colors].reverse() : colors;

  return (
    <Card title={title} titleCenter>
      <div className="relative w-full h-40">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={displayData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={70}
              startAngle={90}
              endAngle={450}
              paddingAngle={0}
              dataKey="value"
            >
              {displayData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={displayColors[index % displayColors.length]} stroke={displayColors[index % displayColors.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-2xl font-bold text-white">{centerValue}</span>
        </div>
      </div>
    </Card>
  );
};

export default KpiDonutChart;
