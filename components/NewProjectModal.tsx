import React, { useState } from 'react';
import type { Project, ProjectInfo, WBSItem, ExternalDocumentLink, ExternalDocumentType } from '../types';
import { foundationalDocTemplates } from '../config'; // Import user-defined templates

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (newProject: Project) => void;
}

type WBSFormData = Partial<Omit<WBSItem, 'id' | 'progressHistory'>> & {
    costBreakdown: { labor: number; materials: number; equipment: number; }
};

type FoundationalDocLink = {
    name: string;
    type: ExternalDocumentType;
    url: string;
    templateUrl: string;
}

type FormData = {
    info: Partial<ProjectInfo>;
    wbs: WBSFormData[];
}

const getDocTypeFromUrl = (url: string): ExternalDocumentType => {
    if (url.includes('spreadsheets')) return 'Google Sheet';
    if (url.includes('docs.google.com')) return 'Google Doc';
    return 'Otro';
}

const initialFoundationalDocs: FoundationalDocLink[] = Object.entries(foundationalDocTemplates).map(([name, templateUrl]) => ({
    name,
    templateUrl,
    type: getDocTypeFromUrl(templateUrl),
    url: '',
}));


const NewProjectModal: React.FC<NewProjectModalProps> = ({ isOpen, onClose, onCreateProject }) => {
  const [step, setStep] = useState(1);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
  const [formData, setFormData] = useState<FormData>({
    info: { name: '', manager: '', sponsor: '', bac: 0 },
    wbs: [{ code: '', description: '', unit: '', plannedQuantity: 0, costBreakdown: { labor: 0, materials: 0, equipment: 0 }, unitCost: 0, totalBudget: 0, startDate: new Date().toISOString().split('T')[0], endDate: new Date().toISOString().split('T')[0], progress: 0, dependencies: [] }],
  });
  const [foundationalDocs, setFoundationalDocs] = useState<FoundationalDocLink[]>(initialFoundationalDocs);

  
  const handleInputChange = (section: keyof FormData, index: number | null, field: string, value: any) => {
    setFormData(prev => {
        if (index !== null) {
            const newSection = [...(prev[section] as any[])];
            newSection[index] = { ...newSection[index], [field]: value };
            return { ...prev, [section]: newSection };
        } else {
            const newSection = { ...prev[section], [field]: value };
            return { ...prev, [section]: newSection };
        }
    });
  };

  const handleFoundationalDocChange = (index: number, url: string) => {
    setFoundationalDocs(prev => {
        const newDocs = [...prev];
        newDocs[index] = { ...newDocs[index], url };
        return newDocs;
    });
  };

  const handleOpenTemplate = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };
  
   const handleWbsCostChange = (index: number, costType: 'labor' | 'materials' | 'equipment', value: number) => {
    setFormData(prev => {
        const newWbs = [...prev.wbs];
        const currentItem = { ...newWbs[index] };
        currentItem.costBreakdown = { ...currentItem.costBreakdown, [costType]: value };

        const { labor, materials, equipment } = currentItem.costBreakdown;
        const unitCost = (labor || 0) + (materials || 0) + (equipment || 0);
        const totalBudget = (currentItem.plannedQuantity || 0) * unitCost;

        newWbs[index] = { ...currentItem, unitCost, totalBudget };
        
        // Recalculate total BAC
        const newTotalBac = newWbs.reduce((sum, item) => sum + (item.totalBudget || 0), 0);

        return { ...prev, wbs: newWbs, info: { ...prev.info, bac: newTotalBac } };
    });
  };

  const handleWbsQuantityChange = (index: number, value: number) => {
    setFormData(prev => {
        const newWbs = [...prev.wbs];
        const currentItem = { ...newWbs[index] };
        const unitCost = currentItem.unitCost || 0;

        newWbs[index] = {
            ...currentItem,
            plannedQuantity: value,
            totalBudget: value * unitCost
        };
        
        // Recalculate total BAC
        const newTotalBac = newWbs.reduce((sum, item) => sum + (item.totalBudget || 0), 0);
        
        return { ...prev, wbs: newWbs, info: { ...prev.info, bac: newTotalBac } };
    });
  };


  const addRow = (section: 'wbs') => {
    const defaultRow = {
        wbs: { code: '', description: '', unit: '', plannedQuantity: 0, costBreakdown: { labor: 0, materials: 0, equipment: 0 }, unitCost: 0, totalBudget: 0, startDate: new Date().toISOString().split('T')[0], endDate: new Date().toISOString().split('T')[0], progress: 0, dependencies: [] },
    };
    setFormData(prev => ({
        ...prev,
        [section]: [...(prev[section] as any[]), defaultRow[section]],
    }));
  };

  const removeRow = (section: keyof FormData, index: number) => {
    setFormData(prev => {
        const currentSection = prev[section] as any[];
        if (currentSection.length <= 1) {
            return prev; // Don't remove the last row
        }
        const newSection = currentSection.filter((_, i) => i !== index);
        
        const newTotalBac = (newSection as WBSFormData[]).reduce((sum, item) => sum + (item.totalBudget || 0), 0);

        return { ...prev, [section]: newSection, info: { ...prev.info, bac: newTotalBac } };
    });
  };
  
  const totalWbsBudget = formData.wbs.reduce((sum, item) => sum + (item.totalBudget || 0), 0);

  const handleCopyDataForTemplate = () => {
    const { info, wbs } = formData;

    const formatCurrency = (value: number | undefined) => {
        return `$${(value || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    let text = '=== DATOS DEL PROYECTO PARA PLANTILLA ===\n';
    text += 'Instrucciones: Copie este bloque y péguelo en las secciones correspondientes de su documento.\n\n';

    text += '--- INFORMACIÓN GENERAL ---\n';
    text += `Nombre del Proyecto:\t${info.name || ''}\n`;
    text += `Project Manager:\t${info.manager || ''}\n`;
    text += `Sponsor / Cliente:\t${info.sponsor || ''}\n`;
    text += `Presupuesto (BAC):\t${formatCurrency(totalWbsBudget)}\n\n`;
    
    text += '--- PRESUPUESTO DETALLADO (WBS) ---\n';
    text += 'Instrucción: Copie la siguiente tabla y péguela directamente en una tabla de Google Docs o en una hoja de Google Sheets.\n\n';
    
    text += 'Código\tDescripción\tUnidad\tCant.\tC.U. MO\tC.U. Mat\tC.U. Eq\tC.U. Total\tPresupuesto\n';

    wbs.forEach(item => {
        if (item.code || item.description) {
            text += `${item.code || ''}\t`;
            text += `${item.description || ''}\t`;
            text += `${item.unit || ''}\t`;
            text += `${item.plannedQuantity || 0}\t`;
            text += `${formatCurrency(item.costBreakdown?.labor)}\t`;
            text += `${formatCurrency(item.costBreakdown?.materials)}\t`;
            text += `${formatCurrency(item.costBreakdown?.equipment)}\t`;
            text += `${formatCurrency(item.unitCost)}\t`;
            text += `${formatCurrency(item.totalBudget)}\n`;
        }
    });

    navigator.clipboard.writeText(text).then(() => {
        setCopyStatus('copied');
        setTimeout(() => setCopyStatus('idle'), 2500);
    });
  };

  const handleSubmit = () => {
    const newId = `proj-${(formData.info.name || 'new').toLowerCase().replace(/\s/g, '-')}-${Date.now()}`;
    
    const finalWbs: WBSItem[] = formData.wbs
        .filter(w => w.code && w.description)
        .map((w, i) => ({
            id: `wbs-new-${i}`,
            code: w.code || '',
            description: w.description || '',
            unit: w.unit || '',
            plannedQuantity: w.plannedQuantity || 0,
            costBreakdown: {
                labor: w.costBreakdown?.labor || 0,
                materials: w.costBreakdown?.materials || 0,
                equipment: w.costBreakdown?.equipment || 0,
            },
            unitCost: w.unitCost || 0,
            totalBudget: w.totalBudget || 0,
            progressHistory: [],
            startDate: w.startDate || new Date().toISOString().split('T')[0],
            endDate: w.endDate || new Date().toISOString().split('T')[0],
            progress: 0,
            dependencies: [],
        }));
        
    const finalExternalLinks: ExternalDocumentLink[] = foundationalDocs
      .filter(doc => doc.url.trim() !== '')
      .map((doc, i) => ({
          id: `ext-foundational-${i}`,
          type: doc.type,
          name: doc.name,
          url: doc.url,
          description: `Documento fundacional: ${doc.name}`,
          dateAdded: new Date().toISOString().split('T')[0],
          addedBy: formData.info.manager || 'Sistema',
          isFoundational: true,
      }));

    const newProject: Project = {
      info: {
        id: newId,
        name: formData.info.name || 'Nuevo Proyecto',
        date: new Date().toISOString().split('T')[0],
        reportNumber: 0,
        bac: Number(totalWbsBudget) || 0,
        manager: formData.info.manager || 'N/A',
        sponsor: formData.info.sponsor || 'N/A',
      },
      wbs: finalWbs,
      employees: [],
      materials: [],
      equipment: [],
      milestones: [],
      risks: [],
      evmData: [{ month: 'Inicio', BAC: Number(totalWbsBudget) || 0 }],
      evmMetrics: { EV: 0, AC: 0, PV: 0, CV: 0, SV: 0, CPI: 1, SPI: 1, EAC: Number(totalWbsBudget) || 0, ETC: Number(totalWbsBudget) || 0, VAC: 0 },
      tasksData: [{ name: 'Done', value: 0 }, { name: 'Pending', value: finalWbs.length }],
      completedData: [{ name: 'Completed', value: 0 }, { name: 'Remaining', value: 100 }],
      spentData: [{ name: 'Spent', value: 0 }, { name: 'Remaining', value: 100 }],
      nextSteps: [],
      tcpi: 1,
      dailyReports: [],
      orderNotes: [],
      materialRequests: [],
      changeRequests: [],
      externalLinks: finalExternalLinks,
    };
    onCreateProject(newProject);
    onClose();
  };

  if (!isOpen) return null;

  const renderStepContent = () => {
    switch(step) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-bold">Paso 1: Información General</h3>
            <p className="text-sm text-gray-400">Defina los datos básicos del proyecto. El presupuesto (BAC) se calculará automáticamente desde la WBS.</p>
            <InputField label="Nombre del Proyecto" value={formData.info.name || ''} onChange={e => handleInputChange('info', null, 'name', e.target.value)} />
            <InputField label="Project Manager" value={formData.info.manager || ''} onChange={e => handleInputChange('info', null, 'manager', e.target.value)} />
            <InputField label="Project Sponsor / Cliente" value={formData.info.sponsor || ''} onChange={e => handleInputChange('info', null, 'sponsor', e.target.value)} />
            <div className="bg-slate-700/50 p-3 rounded-lg">
                <label className="text-sm text-gray-400 block mb-1">Presupuesto Total (BAC)</label>
                <div className="text-2xl font-bold text-white">
                    $ {totalWbsBudget.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-gray-500">Calculado desde la suma de la WBS en el Paso 3.</p>
            </div>
          </div>
        );
      case 2:
        return (
            <div>
                <h3 className="text-lg font-bold mb-2">Paso 2: Documentación y Datos</h3>
                <p className="text-sm text-gray-400 mb-4">Cree documentos a partir de sus plantillas, copie la ficha de datos generada y luego pegue las URLs finales para enlazar.</p>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left side: Data Copying */}
                    <div className="bg-slate-700/50 p-4 rounded-lg flex flex-col items-center justify-center text-center">
                        <h4 className="font-semibold text-gray-300 mb-2">1. Copiar Ficha de Datos</h4>
                        <p className="text-xs text-gray-400 mb-4">
                            Haga clic aquí para copiar la información general y la tabla de presupuesto al portapapeles, lista para pegar en sus plantillas.
                        </p>
                        <button 
                            onClick={handleCopyDataForTemplate}
                            className={`w-full flex items-center justify-center gap-2 font-bold py-3 px-6 rounded-lg transition duration-300 transform hover:scale-105 shadow-lg ${
                                copyStatus === 'copied' 
                                ? 'bg-green-600' 
                                : 'bg-purple-600 hover:bg-purple-700'
                            }`}
                        >
                            {copyStatus === 'copied' ? (
                                <>
                                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                <span>¡Datos Copiados!</span>
                                </>
                            ) : (
                                <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                <span>Copiar Ficha de Datos</span>
                                </>
                            )}
                        </button>
                    </div>

                    {/* Right side: Document Linking */}
                    <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
                        <h4 className="font-semibold text-gray-300 text-center lg:text-left">2. Crear y Enlazar Documentos</h4>
                        {foundationalDocs.map((doc, index) => (
                            <div key={index} className="bg-slate-700/50 p-3 rounded-lg">
                                <label className="font-semibold text-gray-300">{doc.name}</label>
                                <div className="flex flex-col sm:flex-row items-center gap-2 mt-2">
                                    <button
                                        onClick={() => handleOpenTemplate(doc.templateUrl)}
                                        title="Crear documento desde plantilla"
                                        className="flex-shrink-0 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold py-2 px-3 rounded-md transition w-full sm:w-auto flex items-center justify-center gap-2"
                                    >
                                        <span>Crear</span>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                    </button>
                                    <input 
                                        type="url" 
                                        placeholder="Pegue la URL del documento final aquí..."
                                        value={doc.url}
                                        onChange={e => handleFoundationalDocChange(index, e.target.value)}
                                        className="w-full bg-slate-600 p-2 rounded border border-slate-500 text-sm focus:ring-cyan-500 focus:border-cyan-500"
                                    />
                                    <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${doc.url ? 'bg-green-500' : 'bg-red-500'}`} title={doc.url ? 'Enlazado' : 'Pendiente'}>
                                        {doc.url ? 
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                            : <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                        }
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
      case 3:
        return (
          <div className="text-sm">
            <h3 className="text-lg font-bold mb-4">Paso 3: Estructura de Desglose del Trabajo (WBS)</h3>
            <div className="overflow-x-auto max-h-[60vh]">
              <table className="w-full">
                <thead className="sticky top-0 bg-slate-800 z-10">
                  <tr className="text-xs text-gray-400 text-left">
                    <th className="p-1 font-semibold">Código</th>
                    <th className="p-1 font-semibold">Descripción</th>
                    <th className="p-1 font-semibold">Unidad</th>
                    <th className="p-1 font-semibold">Cant.</th>
                    <th className="p-1 font-semibold">C.U. MO</th>
                    <th className="p-1 font-semibold">C.U. Mat</th>
                    <th className="p-1 font-semibold">C.U. Eq</th>
                    <th className="p-1 font-semibold">C.U. Total</th>
                    <th className="p-1 font-semibold">Presupuesto</th>
                    <th className="p-1 w-8"></th>
                  </tr>
                </thead>
                <tbody>
                  {formData.wbs.map((item, index) => (
                    <tr key={index} className="hover:bg-slate-700/50">
                      <td className="p-1 w-20"><input type="text" value={item.code || ''} onChange={e => handleInputChange('wbs', index, 'code', e.target.value)} className="w-full bg-slate-700 p-1 rounded border border-slate-600" /></td>
                      <td className="p-1 w-48"><input type="text" value={item.description || ''} onChange={e => handleInputChange('wbs', index, 'description', e.target.value)} className="w-full bg-slate-700 p-1 rounded border border-slate-600" /></td>
                      <td className="p-1 w-16"><input type="text" value={item.unit || ''} onChange={e => handleInputChange('wbs', index, 'unit', e.target.value)} className="w-full bg-slate-700 p-1 rounded border border-slate-600" /></td>
                      <td className="p-1 w-20"><input type="number" value={item.plannedQuantity || ''} onChange={e => handleWbsQuantityChange(index, Number(e.target.value))} className="w-full bg-slate-700 p-1 rounded border border-slate-600" /></td>
                      <td className="p-1 w-20"><input type="number" value={item.costBreakdown?.labor || ''} onChange={e => handleWbsCostChange(index, 'labor', Number(e.target.value))} className="w-full bg-slate-700 p-1 rounded border border-slate-600" /></td>
                      <td className="p-1 w-20"><input type="number" value={item.costBreakdown?.materials || ''} onChange={e => handleWbsCostChange(index, 'materials', Number(e.target.value))} className="w-full bg-slate-700 p-1 rounded border border-slate-600" /></td>
                      <td className="p-1 w-20"><input type="number" value={item.costBreakdown?.equipment || ''} onChange={e => handleWbsCostChange(index, 'equipment', Number(e.target.value))} className="w-full bg-slate-700 p-1 rounded border border-slate-600" /></td>
                      <td className="p-1 w-24"><div className="w-full bg-slate-900 p-1 rounded text-center font-bold text-cyan-300">{item.unitCost?.toFixed(2)}</div></td>
                      <td className="p-1 w-28"><div className="w-full bg-slate-900 p-1 rounded text-center font-bold">{item.totalBudget?.toFixed(2)}</div></td>
                      <td className="p-1"><button onClick={() => removeRow('wbs', index)} className="text-red-400 p-1 text-2xl disabled:text-gray-600" disabled={formData.wbs.length <= 1}>&times;</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button onClick={() => addRow('wbs')} className="text-cyan-400 mt-2 text-sm font-bold">+ Agregar Fila</button>
             <div className="mt-4 pt-4 border-t border-slate-700 flex justify-end items-center gap-4 font-bold">
                <span>Total WBS: ${totalWbsBudget.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
             </div>
          </div>
        );
      default:
        return <div>Paso no encontrado</div>;
    }
  };

  return (
    <>
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-slate-800 text-gray-200 rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <header className="p-4 border-b border-slate-700 flex justify-between items-center">
          <h2 className="text-lg font-bold">Crear Nuevo Proyecto (Paso {step} de 3)</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
        </header>

        <main className="p-6 flex-grow overflow-y-auto">
          {renderStepContent()}
        </main>
        
        <footer className="p-4 border-t border-slate-700 flex justify-between items-center">
          <button onClick={() => setStep(s => Math.max(1, s - 1))} disabled={step === 1} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition disabled:bg-slate-700 disabled:cursor-not-allowed">Anterior</button>
          
          {step < 3 ? (
            <button onClick={() => setStep(s => Math.min(3, s + 1))} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition">Siguiente</button>
          ) : (
            <button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition">Crear Proyecto</button>
          )}
        </footer>
      </div>
    </div>
    </>
  );
};


const InputField: React.FC<{ label: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string }> = ({ label, value, onChange, type = "text" }) => (
    <div>
        <label className="text-sm text-gray-400 block mb-1">{label}</label>
        <input type={type} value={value} onChange={onChange} className="w-full bg-slate-700 p-2 rounded border border-slate-600" />
    </div>
);


export default NewProjectModal;