

import React, { useState } from 'react';
import Header from './components/Header';
import Card from './components/Card';
import type { Project, MaterialRequest } from './types';

interface MaterialRequestPageProps {
  project: Project;
  onBack: () => void;
  onSaveRequest: (requestData: Omit<MaterialRequest, 'id'>) => void;
}

interface ItemEntry {
    materialId: string;
    quantity: string;
    wbsIds: string[];
    isWbsOpen: boolean;
}

const MaterialRequestPage: React.FC<MaterialRequestPageProps> = ({ project, onBack, onSaveRequest }) => {
  const today = new Date().toISOString().split('T')[0];
  
  const [requiredDate, setRequiredDate] = useState(today);
  const [items, setItems] = useState<ItemEntry[]>([]);
  const [requestNumber, setRequestNumber] = useState((project.materialRequests?.length || 0) + 1);
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'success'>('idle');
  
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [generatedBy, setGeneratedBy] = useState('');
  const [referenceComment, setReferenceComment] = useState('');

  const handleAddItem = (materialId: string) => {
      if(materialId && !items.find(i => i.materialId === materialId)) {
          setItems([...items, { materialId, quantity: '', wbsIds: [], isWbsOpen: false }]);
      }
  };
  
  const handleRemoveItem = (materialId: string) => {
      setItems(items.filter(i => i.materialId !== materialId));
  };
  
  const handleItemQuantityChange = (index: number, quantity: string) => {
      setItems(currentItems =>
        currentItems.map((item, i) => 
            i === index ? { ...item, quantity } : item
        )
    );
  };
  
  const toggleWbsSelector = (index: number) => {
    setItems(currentItems => 
        currentItems.map((item, i) =>
            i === index ? { ...item, isWbsOpen: !item.isWbsOpen } : item
        )
    );
  };

  const handleItemWbsChange = (itemIndex: number, wbsId: string) => {
    const updatedItems = [...items];
    const currentWbsIds = updatedItems[itemIndex].wbsIds;
    if (currentWbsIds.includes(wbsId)) {
        updatedItems[itemIndex].wbsIds = currentWbsIds.filter(id => id !== wbsId);
    } else {
        updatedItems[itemIndex].wbsIds = [...currentWbsIds, wbsId];
    }
    setItems(updatedItems);
  };

  const handleSubmitRequest = () => {
    if (!generatedBy.trim() || !referenceComment.trim()) {
        alert("Por favor, complete los campos 'Generado por' y 'Comentario de Referencia'.");
        return;
    }
    
    const validItems = items.filter(i => i.quantity && parseFloat(i.quantity) > 0 && i.wbsIds.length > 0);
    if (validItems.length === 0) {
        alert("Añada al menos un material con cantidad y WBS asignado.");
        return;
    }

    const requestData: Omit<MaterialRequest, 'id'> = {
        requestNumber,
        requestDate: today,
        requiredDate,
        items: validItems.map(i => ({
            materialId: i.materialId,
            quantity: parseFloat(i.quantity),
            wbsIds: i.wbsIds
        })),
        status: 'Enviado',
        generatedBy,
        referenceComment
    };

    onSaveRequest(requestData);
    
    setSubmissionStatus('success');
    setTimeout(() => setSubmissionStatus('idle'), 4000);

    // Reset for next request
    setRequestNumber(prev => prev + 1);
    setRequiredDate(today);
    setItems([]);
    setGeneratedBy('');
    setReferenceComment('');
    setIsConfirmationModalOpen(false);
  };

  const availableMaterials = project.materials.filter(mat => !items.some(i => i.materialId === mat.id));

  return (
    <>
    <div className="min-h-screen bg-slate-900 text-gray-200 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-screen-lg mx-auto">
        <Header title="SOLICITUD DE MATERIALES" onBack={onBack} />
        
        <main className="mt-6 flex flex-col gap-6">
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div>
                        <label className="block text-gray-400 font-semibold mb-1">Proyecto</label>
                        <input type="text" value={project.info.name} readOnly className="w-full bg-slate-700/50 rounded p-2 border border-slate-600"/>
                    </div>
                    <div>
                        <label htmlFor="requestDate" className="block text-gray-400 font-semibold mb-1">Fecha Solicitud</label>
                        <input id="requestDate" type="date" value={today} readOnly className="w-full bg-slate-700/50 rounded p-2 border border-slate-600"/>
                    </div>
                     <div>
                        <label htmlFor="requestNumber" className="block text-gray-400 font-semibold mb-1">Solicitud N°</label>
                        <input id="requestNumber" type="number" value={requestNumber} readOnly className="w-full bg-slate-700/50 rounded p-2 border border-slate-600"/>
                    </div>
                    <div>
                        <label htmlFor="requiredDate" className="block text-gray-400 font-semibold mb-1">Necesario en Obra</label>
                        <input id="requiredDate" type="date" value={requiredDate} onChange={e => setRequiredDate(e.target.value)} className="w-full bg-slate-700 rounded p-2 border border-slate-600"/>
                    </div>
                </div>
            </Card>

            <Card>
                <label className="block text-gray-400 font-semibold mb-2">Detalle de Materiales</label>
                <div className="overflow-x-auto mb-4">
                    <table className="w-full text-sm">
                        <thead className="text-xs text-gray-400 uppercase bg-slate-700/50">
                            <tr>
                                <th className="px-4 py-2 text-left">Material</th>
                                <th className="px-4 py-2 text-center w-32">Cantidad</th>
                                <th className="px-4 py-2 text-center w-24">Unidad</th>
                                <th className="px-4 py-2 text-left">Asignar WBS</th>
                                <th className="px-4 py-2 text-center w-16">Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, index) => {
                                const material = project.materials.find(m => m.id === item.materialId);
                                return (
                                <React.Fragment key={item.materialId}>
                                <tr className="border-b border-slate-700">
                                    <td className="px-4 py-2">{material?.name}</td>
                                    <td className="px-4 py-2">
                                        <input type="number" value={item.quantity} onChange={(e) => handleItemQuantityChange(index, e.target.value)} className="w-full bg-slate-700 rounded p-1 text-center border border-slate-600" placeholder="0.00" />
                                    </td>
                                    <td className="px-4 py-2 text-center">{material?.unit}</td>
                                    <td className="px-4 py-2">
                                      <button onClick={() => toggleWbsSelector(index)} className="w-full flex justify-between items-center text-left p-2 rounded-md bg-slate-700 hover:bg-slate-600 transition">
                                          <span className="font-semibold">
                                            {item.wbsIds.length > 0 ? `${item.wbsIds.length} WBS asignado(s)` : 'Asignar...'}
                                          </span>
                                          <svg className={`h-5 w-5 transition-transform ${item.isWbsOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                          </svg>
                                      </button>
                                    </td>
                                    <td className="px-4 py-2 text-center">
                                        <button onClick={() => handleRemoveItem(item.materialId)} className="text-red-400 hover:text-red-300 p-1">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                                        </button>
                                    </td>
                                </tr>
                                {item.isWbsOpen && (
                                    <tr className="bg-slate-800/50">
                                        <td colSpan={5} className="p-4">
                                            <p className="text-xs text-gray-400 mb-2">Seleccione los paquetes de trabajo para: <strong className="text-white">{material?.name}</strong></p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                                                {project.wbs.map(wbsItem => (
                                                    <label key={wbsItem.id} className="flex items-center space-x-3 bg-slate-700/50 p-2 rounded-md cursor-pointer hover:bg-slate-700">
                                                        <input
                                                            type="checkbox"
                                                            checked={item.wbsIds.includes(wbsItem.id)}
                                                            onChange={() => handleItemWbsChange(index, wbsItem.id)}
                                                            className="h-4 w-4 rounded bg-slate-600 border-slate-500 text-cyan-500 focus:ring-cyan-600"
                                                        />
                                                        <span className="text-sm">{wbsItem.code} - {wbsItem.description}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                )}
                                </React.Fragment>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
                 <div className="flex gap-2">
                    <select onChange={e => handleAddItem(e.target.value)} value="" className="w-full bg-slate-700 rounded p-2 border border-slate-600">
                        <option value="">-- Agregar material al pedido --</option>
                        {availableMaterials.map(mat => <option key={mat.id} value={mat.id}>{mat.name}</option>)}
                    </select>
                </div>
            </Card>

            <div className="flex justify-end items-center gap-4 mt-4">
                {submissionStatus === 'success' && (
                    <div className="text-green-400 bg-green-900/50 px-4 py-2 rounded-lg text-sm transition-opacity duration-300">
                        ¡Solicitud enviada! Puede crear una nueva.
                    </div>
                )}
                <button 
                  onClick={() => setIsConfirmationModalOpen(true)}
                  className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-6 rounded-lg transition"
                >
                    Enviar Solicitud
                </button>
            </div>
        </main>
      </div>
    </div>
    
    {isConfirmationModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={() => setIsConfirmationModalOpen(false)}>
            <div className="bg-slate-800 text-gray-200 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-700">
                    <h2 className="text-lg font-bold">Confirmar Solicitud de Materiales</h2>
                </header>
                <main className="p-6 space-y-4">
                    <div>
                        <label htmlFor="generatedBy" className="block text-sm font-medium text-gray-400 mb-1">Generado por</label>
                        <input type="text" id="generatedBy" value={generatedBy} onChange={e => setGeneratedBy(e.target.value)} className="w-full bg-slate-700 rounded p-2 border border-slate-600" placeholder="Tu nombre completo" />
                    </div>
                    <div>
                        <label htmlFor="referenceComment" className="block text-sm font-medium text-gray-400 mb-1">Comentario de Referencia</label>
                        <input type="text" id="referenceComment" value={referenceComment} onChange={e => setReferenceComment(e.target.value)} className="w-full bg-slate-700 rounded p-2 border border-slate-600" placeholder="Ej: Pedido para Hito H03" />
                    </div>
                </main>
                <footer className="p-4 border-t border-slate-700 flex justify-end gap-3">
                    <button onClick={() => setIsConfirmationModalOpen(false)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">Cancelar</button>
                    <button onClick={handleSubmitRequest} className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition">Confirmar y Enviar</button>
                </footer>
            </div>
        </div>
    )}
    </>
  );
};

export default MaterialRequestPage;