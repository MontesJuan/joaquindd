
import React from 'react';
import Card from './Card';
import type { ChangeRequest } from '../types';

interface ChangeRequestSummaryProps {
    requests: ChangeRequest[];
    onViewAll: () => void;
}

const formatCurrency = (value: number) => {
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    const formatted = `$ ${absValue.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return isNegative ? `-${formatted}` : formatted;
};

const MetricBox: React.FC<{ label: string; value: string | number; valueColor?: string }> = ({ label, value, valueColor = 'text-white' }) => (
    <div className="bg-slate-700/50 rounded-lg p-4 text-center transition-transform duration-200 hover:scale-105 hover:bg-slate-700 shadow-md">
        <div className="text-sm text-gray-400 font-semibold uppercase tracking-wider">{label}</div>
        <div className={`text-3xl font-bold mt-1 ${valueColor}`}>{value}</div>
    </div>
);

const ChangeRequestSummary: React.FC<ChangeRequestSummaryProps> = ({ requests, onViewAll }) => {
    const totalRequests = requests.length;
    const pendingReview = requests.filter(r => ['PENDIENTE', 'EN REVISION'].includes(r.status)).length;
    const approvedImplemented = requests.filter(r => ['APROBADO', 'IMPLEMENTADO'].includes(r.status)).length;

    const netCostImpact = requests
        .filter(r => ['APROBADO', 'IMPLEMENTADO'].includes(r.status))
        .reduce((sum, r) => sum + r.costImpact, 0);

    const costImpactColor = netCostImpact > 0 ? 'text-red-400' : (netCostImpact < 0 ? 'text-green-400' : 'text-white');

    return (
        <Card title="RESUMEN DE GESTIÓN DE CAMBIOS">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <MetricBox label="Total Solicitudes" value={totalRequests} />
                <MetricBox label="Pendientes / En Revisión" value={pendingReview} valueColor={pendingReview > 0 ? 'text-yellow-400' : 'text-white'}/>
                <MetricBox label="Aprobadas / Implementadas" value={approvedImplemented} valueColor={approvedImplemented > 0 ? 'text-green-400' : 'text-white'} />
                <MetricBox label="Impacto Neto en Costo" value={formatCurrency(netCostImpact)} valueColor={costImpactColor} />
            </div>
            <div className="flex justify-end">
                 <button
                    onClick={onViewAll}
                    className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition flex items-center gap-2"
                >
                    <span>Gestionar Cambios</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
            </div>
        </Card>
    );
};

export default ChangeRequestSummary;
