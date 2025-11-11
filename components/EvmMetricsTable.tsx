import React from 'react';
import Card from './Card';
import type { EvmMetrics } from '../types';

interface EvmMetricsTableProps {
  metrics: EvmMetrics;
}

const formatCurrency = (value: number) => {
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    const formatted = `$ ${absValue.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return isNegative ? `-${formatted}` : formatted;
};

const MetricBox: React.FC<{ label: string; value: string | number; isNegative?: boolean }> = ({ label, value, isNegative }) => (
  <div className="bg-slate-700/50 rounded-lg p-3 text-center transition-transform duration-200 hover:scale-105 hover:bg-slate-700 shadow-md">
    <div className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{label}</div>
    <div className={`text-xl font-bold mt-1 ${isNegative ? 'text-red-400' : 'text-white'}`}>{value}</div>
  </div>
);

const EvmMetricsTable: React.FC<EvmMetricsTableProps> = ({ metrics }) => {
  return (
    <Card title="INDICADORES EVM">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        <MetricBox label="EV" value={formatCurrency(metrics.EV)} />
        <MetricBox label="AC" value={formatCurrency(metrics.AC)} />
        <MetricBox label="PV" value={formatCurrency(metrics.PV)} />
        <MetricBox label="CV" value={formatCurrency(metrics.CV)} isNegative={metrics.CV < 0} />
        <MetricBox label="SV" value={formatCurrency(metrics.SV)} isNegative={metrics.SV < 0} />
        <MetricBox label="CPI" value={metrics.CPI.toFixed(2)} isNegative={metrics.CPI < 1} />
        <MetricBox label="SPI" value={metrics.SPI.toFixed(2)} isNegative={metrics.SPI < 1} />
        <MetricBox label="EAC" value={formatCurrency(metrics.EAC)} />
        <MetricBox label="ETC" value={formatCurrency(metrics.ETC)} />
        <MetricBox label="VAC" value={formatCurrency(metrics.VAC)} isNegative={metrics.VAC < 0} />
      </div>
    </Card>
  );
};

export default EvmMetricsTable;