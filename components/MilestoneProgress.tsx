import React from 'react';
import type { Milestone, MilestoneStatus } from '../types';
import Card from './Card';

interface MilestoneProgressProps {
  milestones: Milestone[];
}

const getStatusColor = (status: MilestoneStatus): string => {
  switch (status) {
    case 'COMPLETO': return 'bg-green-500';
    case 'INICIADA': return 'bg-yellow-500';
    case 'PENDIENTE': return 'bg-slate-500';
    default: return 'bg-gray-500';
  }
};

const MilestoneProgress: React.FC<MilestoneProgressProps> = ({ milestones }) => {
  return (
    <Card title="ESTADO GENERAL DEL PROYECTO">
      <div className="relative pt-8">
        <div className="absolute top-9 left-0 w-full h-1 bg-slate-600"></div>
        <div className="relative flex justify-between">
          {milestones.map((milestone, index) => (
            <div key={milestone.id} className="z-10 flex flex-col items-center">
              <div className={`w-5 h-5 rounded-full ${getStatusColor(milestone.status)} border-2 border-slate-800`}></div>
              <span className="mt-2 text-sm font-semibold px-2 py-1 bg-slate-700 rounded">{milestone.id}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default MilestoneProgress;