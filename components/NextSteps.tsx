import React, { useState } from 'react';
import Card from './Card';
import type { NextStepItem } from '../types';

interface NextStepsProps {
  items: NextStepItem[];
  onToggleStep: (stepId: string) => void;
  onAddStep: (text: string) => void;
  onDeleteStep: (stepId: string) => void;
  onArchive: () => void;
}

const NextSteps: React.FC<NextStepsProps> = ({ items, onToggleStep, onAddStep, onDeleteStep, onArchive }) => {
  const [newStepText, setNewStepText] = useState('');

  const handleAddClick = () => {
    if (newStepText.trim()) {
      onAddStep(newStepText);
      setNewStepText('');
    }
  };

  const completedCount = items.filter(item => item.completed).length;

  return (
    <Card title="PROXIMOS PASOS" className="print-card">
      <div className="flex flex-col h-full">
        <ul className="space-y-3 text-sm text-gray-300 flex-grow">
          {items.map((item) => (
            <li key={item.id} className="flex items-center group">
              <input
                type="checkbox"
                checked={item.completed}
                onChange={() => onToggleStep(item.id)}
                className="h-4 w-4 rounded bg-slate-600 border-slate-500 text-cyan-500 focus:ring-cyan-600 cursor-pointer"
              />
              <span className={`ml-3 flex-grow ${item.completed ? 'line-through text-gray-500' : ''}`}>
                {item.text}
              </span>
              <button onClick={() => onDeleteStep(item.id)} className="ml-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity print-hide">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4 pt-4 border-t border-slate-700 flex flex-col sm:flex-row gap-2 print-hide">
          <input 
            type="text"
            value={newStepText}
            onChange={(e) => setNewStepText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddClick()}
            placeholder="Añadir nuevo paso..."
            className="w-full bg-slate-700 text-sm rounded-md p-2 border border-slate-600 focus:ring-cyan-500 focus:border-cyan-500"
          />
          <button 
            onClick={handleAddClick}
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold p-2 rounded-md transition"
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
          </button>
           <button 
            onClick={onArchive}
            disabled={completedCount === 0}
            className="bg-slate-600 hover:bg-slate-500 text-white font-bold p-2 rounded-md transition disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed"
          >
            Archivar Tareas Completadas
          </button>
        </div>
      </div>
    </Card>
  );
};

export default NextSteps;