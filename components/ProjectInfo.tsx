import React from 'react';
import type { ProjectInfo as ProjectInfoType } from '../types';
import Card from './Card';

interface ProjectInfoProps {
  info: ProjectInfoType;
}

const formatCurrency = (value: number) => {
    return `$ ${value.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const InfoRow: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
  <div className="flex justify-between items-center py-2 px-3 bg-slate-700/50 rounded">
    <span className="text-sm font-semibold text-gray-400 uppercase">{label}</span>
    <span className="text-base font-bold text-white">{value}</span>
  </div>
);

const ProjectInfo: React.FC<ProjectInfoProps> = ({ info }) => {
  return (
    <Card title="INFORMACION DEL PROYECTO">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        <InfoRow label="Nombre del Proyecto" value={info.name} />
        <InfoRow label="Fecha del Reporte" value={info.date} />
        <InfoRow label="Reporte N°" value={info.reportNumber} />
        <InfoRow label="BAC" value={formatCurrency(info.bac)} />
        <InfoRow label="Project Manager" value={info.manager} />
        <InfoRow label="Project Sponsor" value={info.sponsor} />
      </div>
    </Card>
  );
};

export default ProjectInfo;
