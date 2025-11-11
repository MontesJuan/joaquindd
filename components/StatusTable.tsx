import React, { useState } from 'react';
import type { Milestone, Risk, MilestoneStatus, RiskStatus } from '../types';
import Card from './Card';

type Item = Milestone | Risk;

interface StatusTableProps {
  title: string;
  items: Item[];
  type: 'milestone' | 'risk';
  onItemStatusChange: (itemId: string, newStatus: MilestoneStatus | RiskStatus) => void;
  onItemAdd: (description: string) => void;
  onItemDelete: (itemId: string) => void;
  onItemUpdateDescription: (itemId: string, newDescription: string) => void;
}

// Icons for risk statuses
const RiskStatusIcon: React.FC<{ status: RiskStatus }> = ({ status }) => {
    switch (status) {
        case 'ACTIVO':
            return (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 3.001-1.742 3.001H4.42c-1.53 0-2.493-1.667-1.743-3.001l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
            );
        case 'SUPERADO':
            return (
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
            );
        case '-':
            return (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                </svg>
            );
        default:
            return null;
    }
}

const getStatusClass = (status: MilestoneStatus | RiskStatus): string => {
  switch (status) {
    case 'COMPLETO':
    case 'SUPERADO':
      return 'bg-green-500/20 hover:bg-green-500/40 text-green-300';
    case 'INICIADA':
      return 'bg-yellow-500/20 hover:bg-yellow-500/40 text-yellow-300';
    case 'PENDIENTE':
      return 'bg-slate-500/20 hover:bg-slate-600/40 text-slate-300';
    case 'ACTIVO':
      return 'bg-red-500/20 hover:bg-red-500/40 text-red-300';
    case '-':
      return 'bg-slate-600/30 hover:bg-slate-600/50 text-slate-300';
    default:
      return 'bg-gray-700/30 hover:bg-gray-600/50 text-gray-300';
  }
};

const getRowClass = (type: 'milestone' | 'risk', status: MilestoneStatus | RiskStatus): string => {
    let baseClass = 'border-b border-slate-700 transition-colors duration-200 group';
    if (type === 'risk') {
        switch (status as RiskStatus) {
            case 'ACTIVO': return `${baseClass} hover:bg-red-900/20`;
            case 'SUPERADO': return `${baseClass} hover:bg-green-900/20`;
            default: return `${baseClass} hover:bg-slate-700/50`;
        }
    }
    return `${baseClass} hover:bg-slate-700/50`;
}


const StatusTable: React.FC<StatusTableProps> = ({ title, items, type, onItemStatusChange, onItemAdd, onItemDelete, onItemUpdateDescription }) => {
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [newItemDescription, setNewItemDescription] = useState('');

  const handleStatusClick = (item: Item) => {
    if (type === 'milestone') {
      const currentStatus = item.status as MilestoneStatus;
      let nextStatus: MilestoneStatus;
      if (currentStatus === 'PENDIENTE') nextStatus = 'INICIADA';
      else if (currentStatus === 'INICIADA') nextStatus = 'COMPLETO';
      else nextStatus = 'PENDIENTE';
      onItemStatusChange(item.id, nextStatus);
    } else if (type === 'risk') {
      const currentStatus = item.status as RiskStatus;
      let nextStatus: RiskStatus;
      if (currentStatus === 'ACTIVO') nextStatus = 'SUPERADO';
      else if (currentStatus === 'SUPERADO') nextStatus = '-';
      else nextStatus = 'ACTIVO';
      onItemStatusChange(item.id, nextStatus);
    }
  };

  const handleEditStart = (item: Item) => {
    setEditingItemId(item.id);
    setEditText('description' in item ? item.description : '');
  };

  const handleEditSave = () => {
    if (editingItemId && editText.trim()) {
      onItemUpdateDescription(editingItemId, editText);
    }
    setEditingItemId(null);
  };
  
  const handleAddItem = () => {
    if (newItemDescription.trim()) {
        onItemAdd(newItemDescription.trim());
        setNewItemDescription('');
    }
  };

  return (
    <Card title={title}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-gray-400 uppercase bg-slate-700/50">
            <tr>
              <th scope="col" className="px-4 py-2 w-16">ID</th>
              <th scope="col" className="px-4 py-2">Descripción</th>
              <th scope="col" className="px-4 py-2 w-32 text-center">Status</th>
              <th scope="col" className="px-4 py-2 w-12 text-center"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className={getRowClass(type, item.status)}>
                <td className="px-4 py-2 font-medium text-white">{item.id}</td>
                <td className="px-4 py-2 text-gray-300">
                    {editingItemId === item.id ? (
                        <input
                            type="text"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            onBlur={handleEditSave}
                            onKeyPress={(e) => e.key === 'Enter' && handleEditSave()}
                            autoFocus
                            className="w-full bg-slate-600 text-white p-1 rounded border border-cyan-500"
                        />
                    ) : (
                        <span onClick={() => handleEditStart(item)} className="cursor-pointer hover:text-cyan-300 transition-colors block w-full">
                           {('description' in item) ? item.description : ''}
                        </span>
                    )}
                </td>
                <td className="px-4 py-2 text-center">
                  <button 
                    onClick={() => handleStatusClick(item)}
                    className={`w-full flex items-center justify-center gap-1.5 px-2 py-1 text-xs font-bold rounded-full transition-colors duration-200 ${getStatusClass(item.status)}`}
                  >
                    {type === 'risk' && <RiskStatusIcon status={item.status as RiskStatus} />}
                    <span>{item.status}</span>
                  </button>
                </td>
                <td className="px-4 py-2 text-center">
                    <button 
                        onClick={() => onItemDelete(item.id)}
                        className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Eliminar item"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                           <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                         </svg>
                    </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
       <div className="mt-4 pt-4 border-t border-slate-700 flex gap-2">
            <input
                type="text"
                value={newItemDescription}
                onChange={(e) => setNewItemDescription(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
                placeholder={`Añadir nuevo ${type === 'milestone' ? 'hito' : 'riesgo'}...`}
                className="w-full bg-slate-700 text-sm rounded-md p-2 border border-slate-600 focus:ring-cyan-500 focus:border-cyan-500"
            />
            <button
                onClick={handleAddItem}
                className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold p-2 rounded-md transition"
                aria-label="Añadir item"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
            </button>
       </div>
    </Card>
  );
};

export default StatusTable;