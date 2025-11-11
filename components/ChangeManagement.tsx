
import React, { useState } from 'react';
import Card from './Card';
import ChangeRequestModal from './ChangeRequestModal';
import type { ChangeRequest, ChangeRequestStatus } from '../types';

interface ChangeManagementProps {
    requests: ChangeRequest[];
    onAddRequest: (newRequest: Omit<ChangeRequest, 'id' | 'status'>) => void;
    onUpdateRequest: (updatedRequest: ChangeRequest) => void;
}

const getStatusClass = (status: ChangeRequestStatus): string => {
  switch (status) {
    case 'APROBADO':
    case 'IMPLEMENTADO':
      return 'bg-green-500/20 text-green-300';
    case 'EN REVISION':
      return 'bg-yellow-500/20 text-yellow-300';
    case 'PENDIENTE':
      return 'bg-slate-500/20 text-slate-300';
    case 'RECHAZADO':
      return 'bg-red-500/20 text-red-300';
    default:
      return 'bg-gray-700/30 text-gray-300';
  }
};

const formatCurrency = (value: number) => {
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    const formatted = `$ ${absValue.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return isNegative ? `-${formatted}` : formatted;
};

const ChangeManagement: React.FC<ChangeManagementProps> = ({ requests, onAddRequest, onUpdateRequest }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<ChangeRequest | null>(null);

    const handleOpenModal = (request: ChangeRequest | null = null) => {
        setSelectedRequest(request);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setSelectedRequest(null);
        setIsModalOpen(false);
    };

    const handleSaveRequest = (requestData: ChangeRequest | Omit<ChangeRequest, 'id' | 'status'>) => {
        if ('id' in requestData) {
            onUpdateRequest(requestData as ChangeRequest);
        } else {
            onAddRequest(requestData as Omit<ChangeRequest, 'id' | 'status'>);
        }
        handleCloseModal();
    };


    return (
        <>
            <Card title="GESTIÓN DEL CAMBIO">
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-400 uppercase bg-slate-700/50">
                            <tr>
                                <th scope="col" className="px-4 py-2 w-20">ID</th>
                                <th scope="col" className="px-4 py-2">Título</th>
                                <th scope="col" className="px-4 py-2">Solicitante</th>
                                <th scope="col" className="px-4 py-2">Fecha</th>
                                <th scope="col" className="px-4 py-2 text-center">Impacto Costo</th>
                                <th scope="col" className="px-4 py-2 text-center w-32">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map((req) => (
                                <tr key={req.id} onClick={() => handleOpenModal(req)} className="border-b border-slate-700 hover:bg-slate-700/50 cursor-pointer transition-colors duration-200">
                                    <td className="px-4 py-3 font-medium text-white">{req.id}</td>
                                    <td className="px-4 py-3 text-gray-300">{req.title}</td>
                                    <td className="px-4 py-3 text-gray-400">{req.requester}</td>
                                    <td className="px-4 py-3 text-gray-400">{req.requestDate}</td>
                                    <td className={`px-4 py-3 text-center font-semibold ${req.costImpact > 0 ? 'text-red-400' : 'text-green-400'}`}>
                                        {formatCurrency(req.costImpact)}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${getStatusClass(req.status)}`}>
                                            {req.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 <div className="mt-4 pt-4 border-t border-slate-700 flex justify-end">
                    <button
                        onClick={() => handleOpenModal()}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition flex items-center gap-2"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                           <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                         </svg>
                        <span>Registrar Cambio</span>
                    </button>
               </div>
            </Card>
            
            {isModalOpen && (
                <ChangeRequestModal
                    isOpen={isModalOpen}
                    onClose={handleCloseModal}
                    requestToEdit={selectedRequest}
                    onRequestSave={handleSaveRequest}
                />
            )}
        </>
    );
};

export default ChangeManagement;
