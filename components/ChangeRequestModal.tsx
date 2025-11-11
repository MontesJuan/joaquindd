

import React, { useState, useEffect } from 'react';
import type { ChangeRequest, ChangeRequestStatus } from '../types';

interface ChangeRequestModalProps {
    isOpen: boolean;
    onClose: () => void;
    requestToEdit: ChangeRequest | null;
    onRequestSave: (requestData: ChangeRequest | Omit<ChangeRequest, 'id' | 'status'>) => void;
}

const initialFormData = {
    title: '',
    requester: '',
    requestDate: new Date().toISOString().split('T')[0],
    description: '',
    justification: '',
    scopeImpact: '',
    scheduleImpact: '',
    costImpact: 0,
    requiredApprovers: ['Project Manager', 'Sponsor'],
};

const ChangeRequestModal: React.FC<ChangeRequestModalProps> = ({ isOpen, onClose, requestToEdit, onRequestSave }) => {
    const [formData, setFormData] = useState<Omit<ChangeRequest, 'id' | 'status'>>(initialFormData);
    const [currentStatus, setCurrentStatus] = useState<ChangeRequestStatus | null>(requestToEdit?.status || null);
    
    useEffect(() => {
        if (requestToEdit) {
            const { id, status, ...dataToEdit } = requestToEdit;
            setFormData(dataToEdit);
            setCurrentStatus(status);
        } else {
            setFormData(initialFormData);
            setCurrentStatus(null);
        }
    }, [requestToEdit, isOpen]);

    if (!isOpen) return null;

    const handleInputChange = (field: keyof typeof formData, value: string | number | string[]) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };
    
    const handleApproverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        handleInputChange('requiredApprovers', e.target.value.split(',').map(s => s.trim()));
    };
    
    const handleSave = () => {
        if (requestToEdit) {
             onRequestSave({ ...formData, id: requestToEdit.id, status: currentStatus || 'PENDIENTE' });
        } else {
             onRequestSave(formData);
        }
    };
    
    const handleStatusUpdate = (newStatus: ChangeRequestStatus) => {
        if(requestToEdit) {
            const updatedRequest = {
                ...requestToEdit,
                ...formData,
                status: newStatus,
                resolutionDate: new Date().toISOString().split('T')[0],
            };
            onRequestSave(updatedRequest);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={onClose}>
            <div className="bg-slate-800 text-gray-200 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold">{requestToEdit ? 'Detalle de Solicitud de Cambio' : 'Nueva Solicitud de Cambio'}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
                </header>

                <main className="p-6 flex-grow overflow-y-auto space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <InputField label="Título" value={formData.title} onChange={e => handleInputChange('title', e.target.value)} />
                        <InputField label="Solicitante" value={formData.requester} onChange={e => handleInputChange('requester', e.target.value)} />
                        <InputField label="Fecha Solicitud" type="date" value={formData.requestDate} onChange={e => handleInputChange('requestDate', e.target.value)} />
                    </div>
                    
                    <TextAreaField label="Descripción del Cambio" value={formData.description} onChange={e => handleInputChange('description', e.target.value)} />
                    <TextAreaField label="Justificación del Cambio" value={formData.justification} onChange={e => handleInputChange('justification', e.target.value)} />
                    
                    <fieldset className="border border-slate-600 p-4 rounded-lg">
                        <legend className="px-2 text-gray-400 font-semibold">Análisis de Impacto</legend>
                        <div className="space-y-4">
                            <InputField label="Impacto en Alcance" value={formData.scopeImpact} onChange={e => handleInputChange('scopeImpact', e.target.value)} />
                            <InputField label="Impacto en Cronograma" value={formData.scheduleImpact} onChange={e => handleInputChange('scheduleImpact', e.target.value)} placeholder="+10 días" />
                            <InputField label="Impacto en Costo ($)" type="number" value={formData.costImpact} onChange={e => handleInputChange('costImpact', Number(e.target.value))} />
                        </div>
                    </fieldset>
                    
                     <InputField label="Aprobadores Requeridos (separados por coma)" value={formData.requiredApprovers.join(', ')} onChange={handleApproverChange} />

                </main>
                
                <footer className="p-4 border-t border-slate-700 flex justify-between items-center">
                    <div>
                         {requestToEdit && currentStatus && (
                            <div className="flex gap-2">
                                <StatusButton status="APROBADO" onClick={() => handleStatusUpdate('APROBADO')}>Aprobar</StatusButton>
                                <StatusButton status="RECHAZADO" onClick={() => handleStatusUpdate('RECHAZADO')}>Rechazar</StatusButton>
                                <StatusButton status="EN REVISION" onClick={() => handleStatusUpdate('EN REVISION')}>En Revisión</StatusButton>
                            </div>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <button onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">Cancelar</button>
                        <button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition">Guardar Cambios</button>
                    </div>
                </footer>

            </div>
        </div>
    );
};

const InputField: React.FC<{ label: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string, placeholder?: string }> = ({ label, value, onChange, type = "text", placeholder }) => (
    <div>
        <label className="text-sm text-gray-400 block mb-1">{label}</label>
        <input type={type} value={value} onChange={onChange} placeholder={placeholder} className="w-full bg-slate-700 p-2 rounded border border-slate-600" />
    </div>
);

const TextAreaField: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; }> = ({ label, value, onChange }) => (
    <div>
        <label className="text-sm text-gray-400 block mb-1">{label}</label>
        <textarea value={value} onChange={onChange} rows={3} className="w-full bg-slate-700 p-2 rounded border border-slate-600" />
    </div>
);

const StatusButton: React.FC<{ status: ChangeRequestStatus, onClick: () => void, children: React.ReactNode }> = ({ status, onClick, children }) => {
    const colorMap = {
        'APROBADO': 'bg-green-600 hover:bg-green-700',
        'RECHAZADO': 'bg-red-600 hover:bg-red-700',
        'EN REVISION': 'bg-yellow-600 hover:bg-yellow-700',
        'PENDIENTE': '',
        'IMPLEMENTADO': ''
    };
    return (
        <button onClick={onClick} className={`${colorMap[status]} text-white font-bold py-2 px-4 rounded-lg transition text-sm`}>
            {children}
        </button>
    );
};

export default ChangeRequestModal;