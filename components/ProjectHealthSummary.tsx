import React from 'react';
import Card from './Card';
import type { ProjectHealthStatus } from '../types';

interface ProjectHealthSummaryProps {
  health: ProjectHealthStatus;
  tcpi: number;
}

const getHealthColorClasses = (status: ProjectHealthStatus): { bg: string, text: string, ring: string } => {
    switch (status) {
        case 'green':
            return { bg: 'bg-green-500', text: 'text-green-300', ring: 'ring-green-400' };
        case 'yellow':
            return { bg: 'bg-yellow-500', text: 'text-yellow-300', ring: 'ring-yellow-400' };
        case 'red':
            return { bg: 'bg-red-500', text: 'text-red-300', ring: 'ring-red-400' };
        default:
            return { bg: 'bg-slate-700', text: 'text-slate-300', ring: 'ring-slate-500' };
    }
};


const ProjectHealthSummary: React.FC<ProjectHealthSummaryProps> = ({ health, tcpi }) => {
    const healthColors = getHealthColorClasses(health);

    const healthStatusText = {
        green: 'EN CURSO Y SALUDABLE',
        yellow: 'CON DESVIACIONES MENORES',
        red: 'EN RIESGO'
    };

  return (
    <Card className="print-card">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex-1 text-center md:text-left">
                <h2 className="text-lg font-bold text-gray-200 mb-2">RESUMEN DE SALUD Y PROYECCIONES</h2>
                <p className={`text-base font-bold ${healthColors.text}`}>{healthStatusText[health]}</p>
            </div>

            <div className="flex-1 flex justify-center items-center gap-8">
                 <div className="flex flex-col items-center">
                    <span className="text-sm font-semibold text-gray-400 mb-2">SALUD DEL PROYECTO</span>
                    <div className="flex justify-center items-center h-16 gap-4">
                        <div className={`w-12 h-12 rounded-full border-4 shadow-lg transition-all ${health === 'red' ? 'bg-red-500 border-red-300' : 'bg-slate-700 border-slate-600 opacity-30'}`}></div>
                        <div className={`w-12 h-12 rounded-full border-4 shadow-lg transition-all ${health === 'yellow' ? 'bg-yellow-500 border-yellow-300' : 'bg-slate-700 border-slate-600 opacity-30'}`}></div>
                        <div className={`w-12 h-12 rounded-full border-4 shadow-lg transition-all ${health === 'green' ? 'bg-green-500 border-green-300' : 'bg-slate-700 border-slate-600 opacity-30'}`}></div>
                    </div>
                 </div>
            </div>

            <div className={`flex-1 flex justify-center items-center p-4 rounded-lg ring-2 ring-inset ${healthColors.ring} ${healthColors.bg}/20`}>
                 <div className="text-center">
                    <p className="text-sm text-gray-400">PROYECCIÓN (TCPI)</p>
                    <p className={`text-4xl font-bold ${healthColors.text}`}>{(tcpi).toFixed(2)}</p>
                    <p className="text-xs text-gray-500">Índice de rendimiento a completar</p>
                 </div>
            </div>

        </div>
    </Card>
  );
};

export default ProjectHealthSummary;