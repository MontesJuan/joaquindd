


import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import Card from './components/Card';
import type { Project, DailyReport } from './types';

interface DailyReportPageProps {
  project: Project;
  onBack: () => void;
  onSaveReport: (reportData: Omit<DailyReport, 'id'>) => void;
}

interface WorkforceEntry {
    employeeId: string;
    startTime: string;
    endTime: string;
    comments: string;
}

interface MaterialEntry {
    materialId: string;
    quantity: string;
}

interface EquipmentEntry {
    equipmentId: string;
    hours: string;
}

interface WbsProgressEntry {
    wbsId: string;
    quantity: string;
    comments: string;
}

const Accordion: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <Card className="w-full">
            <button
                className="flex justify-between items-center w-full text-left text-lg font-bold text-gray-200"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-3">
                    {icon}
                    <span>{title}</span>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-[1000px] mt-4' : 'max-h-0'}`}>
                {children}
            </div>
        </Card>
    );
};


const DailyReportPage: React.FC<DailyReportPageProps> = ({ project, onBack, onSaveReport }) => {
  const today = new Date().toISOString().split('T')[0];
  const draftKey = `dailyReportDraft_${project.info.id}`;
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State for all form fields
  const [reportDate, setReportDate] = useState(today);
  const [reportNumber, setReportNumber] = useState((project.dailyReports.length || 0) + 1);
  const [weather, setWeather] = useState<'Soleado' | 'Nublado' | 'Lluvia' | 'Viento'>('Soleado');
  const [notes, setNotes] = useState('');
  const [wbsProgress, setWbsProgress] = useState<WbsProgressEntry[]>(
    project.wbs.map(item => ({ wbsId: item.id, quantity: '', comments: '' }))
  );
  const [workforce, setWorkforce] = useState<WorkforceEntry[]>([]);
  const [consumedMaterials, setConsumedMaterials] = useState<MaterialEntry[]>([]);
  const [usedEquipment, setUsedEquipment] = useState<EquipmentEntry[]>([]);
  const [photos, setPhotos] = useState<string[]>([]); // To store base64 strings of photos
  const [isDragging, setIsDragging] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
  const [wbsErrors, setWbsErrors] = useState<Record<string, string | undefined>>({});
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [generatedBy, setGeneratedBy] = useState('');
  const [referenceComment, setReferenceComment] = useState('');


  // Load draft from localStorage on component mount
  useEffect(() => {
    try {
        const savedDraft = localStorage.getItem(draftKey);
        if (savedDraft) {
            const parsedDraft = JSON.parse(savedDraft);
            setReportDate(parsedDraft.reportDate || today);
            setReportNumber(parsedDraft.reportNumber || (project.dailyReports.length || 0) + 1);
            setWeather(parsedDraft.weather || 'Soleado');
            setNotes(parsedDraft.notes || '');
            setWbsProgress(parsedDraft.wbsProgress || project.wbs.map(item => ({ wbsId: item.id, quantity: '', comments: '' })));
            setWorkforce(parsedDraft.workforce || []);
            setConsumedMaterials(parsedDraft.consumedMaterials || []);
            setUsedEquipment(parsedDraft.usedEquipment || []);
            setPhotos(parsedDraft.photos || []);
        }
    } catch (error) {
        console.error("Failed to load or parse draft from localStorage", error);
        localStorage.removeItem(draftKey);
    }
  }, [project.info.id, project.wbs, project.dailyReports.length, today, draftKey]);

  const handleSaveDraft = () => {
    const draftData = {
        reportDate,
        reportNumber,
        weather,
        notes,
        wbsProgress,
        workforce,
        consumedMaterials,
        usedEquipment,
        photos,
    };
    localStorage.setItem(draftKey, JSON.stringify(draftData));
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 3000);
  };
  
  const handleFinalizeReport = () => {
    if (!generatedBy.trim() || !referenceComment.trim()) {
        alert("Por favor, complete los campos 'Generado por' y 'Comentario de Referencia'.");
        return;
    }
    
    // Calculate hours for workforce
    const finalWorkforce = workforce.map(w => {
        const start = new Date(`1970-01-01T${w.startTime}`);
        const end = new Date(`1970-01-01T${w.endTime}`);
        const diffMs = end.getTime() - start.getTime();
        const hours = diffMs > 0 ? diffMs / (1000 * 60 * 60) : 0;
        return { employeeId: w.employeeId, hours: parseFloat(hours.toFixed(2)) };
    });

    const reportData: Omit<DailyReport, 'id'> = {
        date: reportDate,
        reportNumber,
        weather,
        notes,
        progress: wbsProgress.filter(p => p.quantity && parseFloat(p.quantity) > 0).map(p => ({ ...p, quantity: parseFloat(p.quantity) })),
        workforce: finalWorkforce,
        materials: consumedMaterials.filter(m => m.quantity && parseFloat(m.quantity) > 0).map(m => ({ ...m, quantity: parseFloat(m.quantity) })),
        equipment: usedEquipment.filter(e => e.hours && parseFloat(e.hours) > 0).map(e => ({ ...e, hours: parseFloat(e.hours) })),
        photos,
        status: 'Cerrado',
        generatedBy,
        referenceComment,
    };

    onSaveReport(reportData);
    localStorage.removeItem(draftKey); // Clear draft after successful submission
    setIsConfirmationModalOpen(false);
  };


  // --- WBS Progress Handler ---
  const handleWbsProgressChange = (index: number, field: 'quantity' | 'comments', value: string) => {
    const updatedProgress = [...wbsProgress];
    updatedProgress[index] = { ...updatedProgress[index], [field]: value };
    setWbsProgress(updatedProgress);
  
    if (field === 'quantity') {
      const wbsItem = project.wbs[index];
      const newErrors = { ...wbsErrors };
  
      // Clear error if the field is empty
      if (value.trim() === '') {
        delete newErrors[wbsItem.id];
        setWbsErrors(newErrors);
        return;
      }
  
      const quantityValue = parseFloat(value);
  
      if (isNaN(quantityValue)) {
        newErrors[wbsItem.id] = "Debe ser un número.";
      } else if (quantityValue < 0) {
        newErrors[wbsItem.id] = "Debe ser positivo.";
      } else if (wbsItem.plannedQuantity && quantityValue > wbsItem.plannedQuantity) {
        newErrors[wbsItem.id] = `Excede el total planificado (${wbsItem.plannedQuantity}).`;
      } else {
        delete newErrors[wbsItem.id]; // Clear error if valid
      }
      setWbsErrors(newErrors);
    }
  };

  // --- Workforce Handlers ---
  const handleAddWorkforce = (employeeId: string) => {
    if (employeeId && !workforce.find(w => w.employeeId === employeeId)) {
        setWorkforce([...workforce, { employeeId, startTime: '07:00', endTime: '17:00', comments: '' }]);
    }
  };
  const handleRemoveWorkforce = (employeeId: string) => {
    setWorkforce(workforce.filter(w => w.employeeId !== employeeId));
  };
  const handleWorkforceChange = (index: number, field: keyof WorkforceEntry, value: string) => {
    const updatedWorkforce = [...workforce];
    updatedWorkforce[index] = { ...updatedWorkforce[index], [field]: value };
    setWorkforce(updatedWorkforce);
  };
  const availableEmployees = project.employees.filter(emp => !workforce.some(w => w.employeeId === emp.id));

  // --- Materials Handlers ---
  const handleAddMaterial = (materialId: string) => {
    if (materialId && !consumedMaterials.find(m => m.materialId === materialId)) {
      setConsumedMaterials([...consumedMaterials, { materialId, quantity: '' }]);
    }
  };
  const handleRemoveMaterial = (materialId: string) => {
    setConsumedMaterials(consumedMaterials.filter(m => m.materialId !== materialId));
  };
  const handleMaterialChange = (index: number, value: string) => {
    const updatedMaterials = consumedMaterials.map((item, i) =>
        i === index ? { ...item, quantity: value } : item
    );
    setConsumedMaterials(updatedMaterials);
  };
  const availableMaterials = project.materials.filter(mat => !consumedMaterials.some(m => m.materialId === mat.id));

  // --- Equipment Handlers ---
  const handleAddEquipment = (equipmentId: string) => {
    if (equipmentId && !usedEquipment.find(e => e.equipmentId === equipmentId)) {
      setUsedEquipment([...usedEquipment, { equipmentId, hours: '' }]);
    }
  };
  const handleRemoveEquipment = (equipmentId: string) => {
    setUsedEquipment(usedEquipment.filter(e => e.equipmentId !== equipmentId));
  };
  const handleEquipmentChange = (index: number, value: string) => {
    const updatedEquipment = usedEquipment.map((item, i) =>
        i === index ? { ...item, hours: value } : item
    );
    setUsedEquipment(updatedEquipment);
  };
  const availableEquipment = project.equipment.filter(eq => !usedEquipment.some(e => e.equipmentId === eq.id));

  // --- Photo Handlers ---
  const handleFileProcessing = (files: FileList | null) => {
    if (!files) return;
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    
    imageFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotos(prevPhotos => [...prevPhotos, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileProcessing(e.dataTransfer.files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileProcessing(e.target.files);
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    setPhotos(photos.filter((_, index) => index !== indexToRemove));
  };


  return (
    <>
    <div className="min-h-screen bg-slate-900 text-gray-200 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-screen-lg mx-auto">
        <Header 
          title="PARTE DIARIO DE OBRA" 
          subtitle={`${project.info.name} | Fecha: ${reportDate} | Reporte N°: ${reportNumber}`}
          onBack={onBack} 
        />
        
        <main className="mt-6 flex flex-col gap-6">
            
            {/* General Info Section */}
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div>
                        <label className="block text-gray-400 font-semibold mb-1">Proyecto</label>
                        <input type="text" value={project.info.name} readOnly className="w-full bg-slate-700/50 rounded p-2 border border-slate-600"/>
                    </div>
                    <div>
                        <label htmlFor="reportDate" className="block text-gray-400 font-semibold mb-1">Fecha</label>
                        <input id="reportDate" type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)} className="w-full bg-slate-700 rounded p-2 border border-slate-600"/>
                    </div>
                     <div>
                        <label htmlFor="reportNumber" className="block text-gray-400 font-semibold mb-1">Reporte N°</label>
                        <input id="reportNumber" type="number" value={reportNumber} onChange={(e) => setReportNumber(Number(e.target.value))} className="w-full bg-slate-700 rounded p-2 border border-slate-600"/>
                    </div>
                    <div>
                        <label htmlFor="weather" className="block text-gray-400 font-semibold mb-1">Clima</label>
                        <select id="weather" value={weather} onChange={(e) => setWeather(e.target.value as any)} className="w-full bg-slate-700 rounded p-2 border border-slate-600">
                            <option>Soleado</option>
                            <option>Nublado</option>
                            <option>Lluvia</option>
                            <option>Viento</option>
                        </select>
                    </div>
                </div>
            </Card>

            {/* WBS Progress Section */}
            <Accordion title="Avance de Tareas (EDT)" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="text-xs text-gray-400 uppercase bg-slate-700/50">
                            <tr>
                                <th className="px-4 py-2 text-left">Código</th>
                                <th className="px-4 py-2 text-left">Descripción</th>
                                <th className="px-4 py-2 text-center">Avance Hoy</th>
                                <th className="px-4 py-2 text-left">Comentarios</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {project.wbs.map((item, index) => {
                                const error = wbsErrors[item.id];
                                return (
                                <tr key={item.id}>
                                    <td className="px-4 py-2 font-mono">{item.code}</td>
                                    <td className="px-4 py-2">{item.description}</td>
                                    <td className="px-4 py-2 w-56">
                                      <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                          <input 
                                            type="number" 
                                            className={`w-full bg-slate-700 rounded p-1 text-center border ${error ? 'border-red-500 focus:ring-red-500' : 'border-slate-600 focus:ring-cyan-500'}`} 
                                            placeholder="0.00"
                                            value={wbsProgress[index]?.quantity || ''}
                                            onChange={e => handleWbsProgressChange(index, 'quantity', e.target.value)}
                                            aria-invalid={!!error}
                                            aria-describedby={error ? `wbs-error-${item.id}` : undefined}
                                          />
                                          <span className="text-gray-400 font-semibold">{item.unit}</span>
                                        </div>
                                        {error && <span id={`wbs-error-${item.id}`} className="text-red-500 text-xs mt-1 pl-1">{error}</span>}
                                      </div>
                                    </td>
                                    <td className="px-4 py-2">
                                        <input 
                                          type="text" 
                                          className="w-full bg-slate-700 rounded p-1 border border-slate-600"
                                          value={wbsProgress[index]?.comments || ''}
                                          onChange={e => handleWbsProgressChange(index, 'comments', e.target.value)}
                                        />
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </Accordion>

            {/* Workforce Section */}
            <Accordion title="Personal Asignado" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}>
                <div className="overflow-x-auto mb-4">
                    <table className="w-full text-sm">
                        <thead className="text-xs text-gray-400 uppercase bg-slate-700/50">
                            <tr>
                                <th className="px-4 py-2 text-left">Nombre</th>
                                <th className="px-4 py-2 text-left">Rol</th>
                                <th className="px-4 py-2 w-24">Inicio</th>
                                <th className="px-4 py-2 w-24">Fin</th>
                                <th className="px-4 py-2 text-left">Comentarios</th>
                                <th className="px-4 py-2 w-16 text-center">Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {workforce.map((w, index) => {
                                const employee = project.employees.find(e => e.id === w.employeeId);
                                return (
                                    <tr key={w.employeeId} className="border-b border-slate-700">
                                        <td className="px-4 py-2">{employee?.name}</td>
                                        <td className="px-4 py-2 text-gray-400">{employee?.role}</td>
                                        <td className="px-4 py-2">
                                            <input type="time" value={w.startTime} onChange={(e) => handleWorkforceChange(index, 'startTime', e.target.value)} className="w-full bg-slate-700 rounded p-1 border border-slate-600" />
                                        </td>
                                        <td className="px-4 py-2">
                                            <input type="time" value={w.endTime} onChange={(e) => handleWorkforceChange(index, 'endTime', e.target.value)} className="w-full bg-slate-700 rounded p-1 border border-slate-600" />
                                        </td>
                                        <td className="px-4 py-2">
                                            <input type="text" value={w.comments} onChange={(e) => handleWorkforceChange(index, 'comments', e.target.value)} className="w-full bg-slate-700 rounded p-1 border border-slate-600" />
                                        </td>
                                        <td className="px-4 py-2 text-center">
                                            <button onClick={() => handleRemoveWorkforce(w.employeeId)} className="text-red-400 hover:text-red-300 p-1">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <div className="flex gap-2">
                    <select onChange={e => handleAddWorkforce(e.target.value)} value="" className="w-full bg-slate-700 rounded p-2 border border-slate-600">
                        <option value="">-- Agregar personal al parte --</option>
                        {availableEmployees.map(emp => <option key={emp.id} value={emp.id}>{emp.name} - {emp.role}</option>)}
                    </select>
                </div>
            </Accordion>
            
            <Accordion title="Materiales Consumidos" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14L4 7m8 4v10M4 7v10l8 4" /></svg>}>
                 <div className="overflow-x-auto mb-4">
                    <table className="w-full text-sm">
                        <thead className="text-xs text-gray-400 uppercase bg-slate-700/50">
                            <tr>
                                <th className="px-4 py-2 text-left">Material</th>
                                <th className="px-4 py-2 text-center w-32">Cantidad</th>
                                <th className="px-4 py-2 text-center w-24">Unidad</th>
                                <th className="px-4 py-2 text-center w-16">Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {consumedMaterials.map((m, index) => {
                                const material = project.materials.find(mat => mat.id === m.materialId);
                                return (
                                    <tr key={m.materialId} className="border-b border-slate-700">
                                        <td className="px-4 py-2">{material?.name}</td>
                                        <td className="px-4 py-2">
                                            <input type="number" value={m.quantity} onChange={e => handleMaterialChange(index, e.target.value)} className="w-full bg-slate-700 rounded p-1 text-center border border-slate-600" placeholder="0.00"/>
                                        </td>
                                        <td className="px-4 py-2 text-center">{material?.unit}</td>
                                        <td className="px-4 py-2 text-center">
                                             <button onClick={() => handleRemoveMaterial(m.materialId)} className="text-red-400 hover:text-red-300 p-1">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                 <div className="flex gap-2">
                    <select onChange={e => handleAddMaterial(e.target.value)} value="" className="w-full bg-slate-700 rounded p-2 border border-slate-600">
                        <option value="">-- Agregar material consumido --</option>
                        {availableMaterials.map(mat => <option key={mat.id} value={mat.id}>{mat.name}</option>)}
                    </select>
                </div>
            </Accordion>
            
            <Accordion title="Uso de Equipos" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-1.007 1.113-1.113l.448-.112c.542-.135 1.124.202 1.259.744l.214 1.068c.07.351.32.63.645.748l.975.365c.48.18.73.753.549 1.229l-.453.906c-.18.36-.023.793.338 1.003l.85.503c.452.267.548.88.217 1.241l-.67 1.34c-.19.378-.62.57-1.022.428l-1.128-.398c-.32-.113-.653.053-.787.35l-.41 1.026c-.125.312-.428.52-.764.52s-.639-.208-.764-.52l-.41-1.026c-.134-.297-.467-.463-.787-.35l-1.128.398c-.402.142-.832-.05-1.022-.428l-.67-1.34a.983.983 0 01.217-1.241l.85-.503c.361-.21.518-.643.338-1.003l-.453-.906a.983.983 0 01.549-1.229l.975-.365c.325-.118.575-.397.645-.748l.214-1.068c.135-.542.717-.879 1.259-.744l.448.112zM12 8.25a3.75 3.75 0 100 7.5 3.75 3.75 0 000-7.5z" /></svg>}>
                 <div className="overflow-x-auto mb-4">
                    <table className="w-full text-sm">
                        <thead className="text-xs text-gray-400 uppercase bg-slate-700/50">
                            <tr>
                                <th className="px-4 py-2 text-left">Equipo</th>
                                <th className="px-4 py-2 text-center w-32">Horas</th>
                                <th className="px-4 py-2 text-center w-16">Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                             {usedEquipment.map((eq, index) => {
                                const equipment = project.equipment.find(e => e.id === eq.equipmentId);
                                return (
                                    <tr key={eq.equipmentId} className="border-b border-slate-700">
                                        <td className="px-4 py-2">{equipment?.name}</td>
                                        <td className="px-4 py-2">
                                            <input type="number" value={eq.hours} onChange={e => handleEquipmentChange(index, e.target.value)} className="w-full bg-slate-700 rounded p-1 text-center border border-slate-600" placeholder="0.00"/>
                                        </td>
                                        <td className="px-4 py-2 text-center">
                                             <button onClick={() => handleRemoveEquipment(eq.equipmentId)} className="text-red-400 hover:text-red-300 p-1">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                 <div className="flex gap-2">
                    <select onChange={e => handleAddEquipment(e.target.value)} value="" className="w-full bg-slate-700 rounded p-2 border border-slate-600">
                        <option value="">-- Agregar equipo utilizado --</option>
                        {availableEquipment.map(eq => <option key={eq.id} value={eq.id}>{eq.name}</option>)}
                    </select>
                </div>
            </Accordion>
            
            <Card>
                <label htmlFor="notes" className="block text-gray-400 font-semibold mb-2">Notas y Observaciones</label>
                <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={5} className="w-full bg-slate-700 rounded p-2 border border-slate-600" placeholder="Añadir notas..."></textarea>
            </Card>
            
             <Card>
                <label className="block text-gray-400 font-semibold mb-2">Fotografías</label>
                <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed border-slate-600 rounded-lg p-6 text-center cursor-pointer transition-colors ${isDragging ? 'bg-slate-700 border-cyan-400' : 'hover:bg-slate-700/50 hover:border-cyan-500'}`}
                >
                   <div className="flex flex-col items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="text-gray-400">Arrastrar y soltar fotos o hacer click para buscar</p>
                   </div>
                   <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        multiple
                        accept="image/*"
                        onChange={handleFileSelect}
                    />
                </div>
                {photos.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {photos.map((photoSrc, index) => (
                            <div key={index} className="relative group">
                                <img src={photoSrc} alt={`Preview ${index}`} className="w-full h-24 object-cover rounded-md" />
                                <button
                                    onClick={() => handleRemovePhoto(index)}
                                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                    aria-label="Eliminar foto"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
            
             <div className="flex justify-end items-center gap-4 mt-4">
                 {saveStatus === 'saved' && (
                    <div className="text-green-400 text-sm transition-opacity duration-300">
                        ¡Borrador guardado!
                    </div>
                )}
                <button onClick={handleSaveDraft} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">
                    Guardar Borrador
                </button>
                <button onClick={() => setIsConfirmationModalOpen(true)} className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition">
                    Cerrar Parte
                </button>
            </div>
        </main>
      </div>
    </div>

    {isConfirmationModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={() => setIsConfirmationModalOpen(false)}>
            <div className="bg-slate-800 text-gray-200 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-700">
                    <h2 className="text-lg font-bold">Finalizar Parte Diario</h2>
                </header>
                <main className="p-6 space-y-4">
                    <div>
                        <label htmlFor="generatedBy" className="block text-sm font-medium text-gray-400 mb-1">Generado por</label>
                        <input type="text" id="generatedBy" value={generatedBy} onChange={e => setGeneratedBy(e.target.value)} className="w-full bg-slate-700 rounded p-2 border border-slate-600" placeholder="Tu nombre completo" />
                    </div>
                    <div>
                        <label htmlFor="referenceComment" className="block text-sm font-medium text-gray-400 mb-1">Comentario de Referencia</label>
                        <input type="text" id="referenceComment" value={referenceComment} onChange={e => setReferenceComment(e.target.value)} className="w-full bg-slate-700 rounded p-2 border border-slate-600" placeholder="Ej: Cierre de semana, Hito X completado" />
                    </div>
                </main>
                <footer className="p-4 border-t border-slate-700 flex justify-end gap-3">
                    <button onClick={() => setIsConfirmationModalOpen(false)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">Cancelar</button>
                    <button onClick={handleFinalizeReport} className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition">Confirmar y Cerrar</button>
                </footer>
            </div>
        </div>
    )}
    </>
  );
};

export default DailyReportPage;