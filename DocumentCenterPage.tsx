

import React, { useState, useMemo } from 'react';
import Header from './components/Header';
import Card from './components/Card';
import type { Project, DailyReport, OrderNote, MaterialRequest, ExternalDocumentLink, ExternalDocumentType } from './types';

// Define a unified document structure
interface GenericDocument {
    id: string;
    category: 'internal' | 'external';
    type: string;
    date: string;
    number?: number;
    reference: string;
    author: string;
    url?: string;
    originalDoc: DailyReport | OrderNote | MaterialRequest | ExternalDocumentLink;
}

const DOCUMENT_TYPES = ['Parte Diario', 'Nota de Pedido', 'Solicitud de Material', 'Google Doc', 'Google Sheet', 'Google Drive Folder', 'Plano (PDF)', 'Otro'];
const EXTERNAL_DOCUMENT_TYPES: ExternalDocumentType[] = ['Google Doc', 'Google Sheet', 'Google Drive Folder', 'Plano (PDF)', 'Otro'];

const FOUNDATIONAL_DOC_NAMES = [
    'Acta Constitutiva del Proyecto',
    'Plan para la Dirección del Proyecto',
    'Plan de Gestión de Alcance',
    'Plan de Gestión de Cronograma',
    'Plan de Gestión de Costos',
    'Plan de Gestión de Riesgos',
    'Registro de Interesados',
];


interface AddLinkModalProps {
    onClose: () => void;
    onSave: (linkData: Omit<ExternalDocumentLink, 'id'>) => void;
}

const AddLinkModal: React.FC<AddLinkModalProps> = ({ onClose, onSave }) => {
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');
    const [type, setType] = useState<ExternalDocumentType>('Otro');
    const [description, setDescription] = useState('');
    const [addedBy, setAddedBy] = useState('');
    const [error, setError] = useState('');

    const handleSave = () => {
        if (!name.trim() || !url.trim() || !addedBy.trim()) {
            setError('Por favor, complete los campos Nombre, URL y "Añadido por".');
            return;
        }
        try {
            new URL(url);
        } catch (_) {
            setError('La URL ingresada no es válida.');
            return;
        }
        setError('');
        onSave({
            name,
            url,
            type,
            description,
            addedBy,
            dateAdded: new Date().toISOString().split('T')[0],
        });
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={onClose}>
            <div className="bg-slate-800 text-gray-200 rounded-lg shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-700">
                    <h2 className="text-lg font-bold">Añadir Enlace a Documento Externo</h2>
                </header>
                <main className="p-6 space-y-4">
                    {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-md">{error}</p>}
                    <InputField label="Nombre del Documento" value={name} onChange={e => setName(e.target.value)} placeholder="Ej: Planos Estructurales v2" />
                    <InputField label="URL del Documento" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://docs.google.com/..." />
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Tipo de Documento</label>
                        <select value={type} onChange={e => setType(e.target.value as ExternalDocumentType)} className="w-full bg-slate-700 rounded p-2 border border-slate-600">
                            {EXTERNAL_DOCUMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <InputField label="Añadido por" value={addedBy} onChange={e => setAddedBy(e.target.value)} placeholder="Tu nombre" />
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Descripción (Opcional)</label>
                        <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full bg-slate-700 rounded p-2 border border-slate-600" />
                    </div>
                </main>
                <footer className="p-4 border-t border-slate-700 flex justify-end gap-3">
                    <button onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">Cancelar</button>
                    <button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition">Guardar Enlace</button>
                </footer>
            </div>
        </div>
    );
};

const InputField: React.FC<{ label: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, placeholder?: string }> = ({ label, value, onChange, placeholder }) => (
    <div>
        <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
        <input type="text" value={value} onChange={onChange} placeholder={placeholder} className="w-full bg-slate-700 rounded p-2 border border-slate-600" />
    </div>
);

const getIconForType = (type: string) => {
    // A simple switch to return an icon based on document type
    const baseClass = "h-5 w-5 mr-3 flex-shrink-0";
    switch (type) {
        case 'Parte Diario':
            return <svg xmlns="http://www.w3.org/2000/svg" className={`${baseClass} text-blue-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>;
        case 'Nota de Pedido':
            return <svg xmlns="http://www.w3.org/2000/svg" className={`${baseClass} text-purple-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
        case 'Solicitud de Material':
            return <svg xmlns="http://www.w3.org/2000/svg" className={`${baseClass} text-teal-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14L4 7m8 4v10M4 7v10l8 4" /></svg>;
        case 'Google Doc':
            return <svg xmlns="http://www.w3.org/2000/svg" className={`${baseClass} text-sky-400`} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 4 8z" clipRule="evenodd" /><path d="M7 14h6v-2H7v2z" /></svg>;
        case 'Google Sheet':
            return <svg xmlns="http://www.w3.org/2000/svg" className={`${baseClass} text-green-400`} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm9 6h-2V7h2v2zm-2 2H9v2h2v-2zm4-2h-2V7h2v2zm-2 2h-2v2h2v-2zM7 9H5V7h2v2zm0 2H5v2h2v-2z" clipRule="evenodd" /></svg>;
        case 'Google Drive Folder':
            return <svg xmlns="http://www.w3.org/2000/svg" className={`${baseClass} text-yellow-400`} viewBox="0 0 20 20" fill="currentColor"><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" /></svg>;
        case 'Plano (PDF)':
            return <svg xmlns="http://www.w3.org/2000/svg" className={`${baseClass} text-red-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
        default:
            return <svg xmlns="http://www.w3.org/2000/svg" className={`${baseClass} text-gray-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
    }
}


interface DocumentCenterPageProps {
    project: Project;
    onBack: () => void;
    onAddExternalLink: (linkData: Omit<ExternalDocumentLink, 'id'>) => void;
}

const DocumentCenterPage: React.FC<DocumentCenterPageProps> = ({ project, onBack, onAddExternalLink }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const allDocs = useMemo(() => {
        const dailyReportsDocs: GenericDocument[] = (project.dailyReports || []).map(doc => ({
            id: doc.id,
            category: 'internal',
            type: 'Parte Diario',
            date: doc.date,
            number: doc.reportNumber,
            reference: doc.referenceComment,
            author: doc.generatedBy,
            originalDoc: doc,
        }));

        const orderNotesDocs: GenericDocument[] = (project.orderNotes || []).map(doc => ({
            id: doc.id,
            category: 'internal',
            type: 'Nota de Pedido',
            date: doc.date,
            number: doc.orderNumber,
            reference: doc.referenceComment,
            author: doc.generatedBy,
            originalDoc: doc,
        }));

        const materialRequestsDocs: GenericDocument[] = (project.materialRequests || []).map(doc => ({
            id: doc.id,
            category: 'internal',
            type: 'Solicitud de Material',
            date: doc.requestDate,
            number: doc.requestNumber,
            reference: doc.referenceComment,
            author: doc.generatedBy,
            originalDoc: doc,
        }));
        
        const externalLinksDocs: GenericDocument[] = (project.externalLinks || []).filter(link => !link.isFoundational && link.type !== 'Plano (PDF)').map(doc => ({
            id: doc.id,
            category: 'external',
            type: doc.type,
            date: doc.dateAdded,
            reference: doc.name,
            author: doc.addedBy,
            url: doc.url,
            originalDoc: doc,
        }));

        const combined = [...dailyReportsDocs, ...orderNotesDocs, ...materialRequestsDocs, ...externalLinksDocs];
        combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        return combined;
    }, [project]);
    
    const foundationalDocs = useMemo(() => {
        const linkedDocs = project.externalLinks.filter(link => link.isFoundational);
        return FOUNDATIONAL_DOC_NAMES.map(name => {
            const linked = linkedDocs.find(d => d.name === name);
            return {
                name,
                status: linked ? 'Enlazado' : 'Pendiente',
                url: linked?.url,
                type: linked?.type,
            };
        });
    }, [project.externalLinks]);
    
    const planDocs = useMemo(() => {
        return (project.externalLinks || []).filter(link => link.type === 'Plano (PDF)');
    }, [project.externalLinks]);

    const filteredDocs = useMemo(() => {
        return allDocs.filter(doc => {
            const lowerSearchTerm = searchTerm.toLowerCase();
            const matchesSearch = searchTerm === '' ||
                doc.reference.toLowerCase().includes(lowerSearchTerm) ||
                doc.author.toLowerCase().includes(lowerSearchTerm) ||
                (doc.number && String(doc.number).includes(lowerSearchTerm));

            const matchesType = selectedTypes.length === 0 || selectedTypes.includes(doc.type);

            const docDate = new Date(doc.date + 'T00:00:00'); // Ensure local timezone
            const start = startDate ? new Date(startDate + 'T00:00:00') : null;
            const end = endDate ? new Date(endDate + 'T00:00:00') : null;

            const matchesStartDate = !start || docDate >= start;
            const matchesEndDate = !end || docDate <= end;

            return matchesSearch && matchesType && matchesStartDate && matchesEndDate;
        });
    }, [allDocs, searchTerm, selectedTypes, startDate, endDate]);

    const handleTypeToggle = (type: string) => {
        setSelectedTypes(prev =>
            prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
        );
    };

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedTypes([]);
        setStartDate('');
        setEndDate('');
    };
    
    const handleSaveLink = (linkData: Omit<ExternalDocumentLink, 'id'>) => {
        onAddExternalLink({...linkData, isFoundational: false });
        setIsModalOpen(false);
    };

    return (
        <>
        <div className="min-h-screen bg-slate-900 text-gray-200 p-4 sm:p-6 lg:p-8 font-sans">
            <div className="max-w-screen-xl mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-center w-full gap-4">
                    <Header 
                        title="Centro de Documentos" 
                        subtitle={`Repositorio de información para: ${project.info.name}`}
                        onBack={onBack} 
                    />
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex-shrink-0 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 transform hover:scale-105 shadow-lg"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M12.586 3H7a2 2 0 00-2 2v10a2 2 0 002 2h6a2 2 0 002-2V8.414a1 1 0 00-.293-.707l-3.414-3.414A1 1 0 0012.586 3zM12 9a1 1 0 10-2 0v4a1 1 0 102 0V9z" /><path d="M12 3a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H8a1 1 0 110-2h3V4a1 1 0 011-1z" /></svg>
                        <span>Añadir Enlace</span>
                    </button>
                </div>

                <main className="mt-6 flex flex-col gap-6">
                    <Card title="Documentación Fundacional del Proyecto">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {foundationalDocs.map(doc => (
                                <div key={doc.name} className="flex items-center justify-between bg-slate-700/50 p-3 rounded-md">
                                    <div className="flex items-center">
                                        {doc.status === 'Enlazado' ? 
                                            <div className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center bg-green-500 mr-3">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                            </div>
                                            :
                                            <div className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center bg-red-500 mr-3">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                                            </div>
                                        }
                                        <span className="font-semibold text-gray-300">{doc.name}</span>
                                    </div>
                                    {doc.status === 'Enlazado' && doc.url ?
                                        <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 text-sm font-bold flex items-center gap-1">
                                            Abrir
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                        </a>
                                        : <span className="text-red-400 text-sm font-bold">Pendiente</span>
                                    }
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card title="Repositorio de Planos">
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {planDocs.map(doc => (
                                <a key={doc.id} href={doc.url} target="_blank" rel="noopener noreferrer" className="bg-slate-700/50 p-4 rounded-lg flex items-start gap-4 hover:bg-slate-700 transition-colors">
                                    {getIconForType(doc.type)}
                                    <div className="flex-grow">
                                        <p className="font-bold text-white truncate">{doc.name}</p>
                                        <p className="text-xs text-gray-400">Añadido por {doc.addedBy} el {doc.dateAdded}</p>
                                    </div>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-cyan-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                </a>
                            ))}
                             {planDocs.length === 0 && <p className="text-slate-500 md:col-span-3">No hay planos enlazados. Añada un enlace de tipo "Plano (PDF)" para que aparezca aquí.</p>}
                        </div>
                    </Card>

                    <Card title="Repositorio General y Documentos Generados">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end mb-6">
                            <div className="md:col-span-2 lg:col-span-1">
                                <label htmlFor="searchTerm" className="block text-sm font-medium text-gray-400 mb-1">Buscar</label>
                                <input id="searchTerm" type="text" placeholder="N°, referencia, autor..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-slate-700 rounded p-2 border border-slate-600" />
                            </div>
                            <div>
                                <label htmlFor="startDate" className="block text-sm font-medium text-gray-400 mb-1">Desde</label>
                                <input id="startDate" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-slate-700 rounded p-2 border border-slate-600" />
                            </div>
                            <div>
                                <label htmlFor="endDate" className="block text-sm font-medium text-gray-400 mb-1">Hasta</label>
                                <input id="endDate" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-slate-700 rounded p-2 border border-slate-600" />
                            </div>
                            <div className="flex justify-end">
                                <button onClick={clearFilters} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">Limpiar Filtros</button>
                            </div>
                            <div className="md:col-span-2 lg:col-span-4 mt-2">
                                <label className="block text-sm font-medium text-gray-400 mb-2">Tipo de Documento</label>
                                <div className="flex flex-wrap gap-x-6 gap-y-2">
                                    {DOCUMENT_TYPES.filter(t => t !== 'Plano (PDF)').map(type => (
                                        <label key={type} className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={selectedTypes.includes(type)} onChange={() => handleTypeToggle(type)} className="h-4 w-4 rounded bg-slate-600 border-slate-500 text-cyan-500 focus:ring-cyan-600" />
                                            <span className="text-sm">{type}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-400 uppercase bg-slate-700/50">
                                    <tr>
                                        <th scope="col" className="px-4 py-3">Tipo</th>
                                        <th scope="col" className="px-4 py-3">Fecha</th>
                                        <th scope="col" className="px-4 py-3 text-center">N°</th>
                                        <th scope="col" className="px-4 py-3">Referencia / Nombre</th>
                                        <th scope="col" className="px-4 py-3">Generado por</th>
                                        <th scope="col" className="px-4 py-3 text-center">Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredDocs.length > 0 ? filteredDocs.map(doc => (
                                        <tr key={doc.id} className="border-b border-slate-700 hover:bg-slate-700/50 transition-colors duration-200">
                                            <td className="px-4 py-3 font-medium text-white flex items-center">{getIconForType(doc.type)}<span>{doc.type}</span></td>
                                            <td className="px-4 py-3 text-gray-300">{doc.date}</td>
                                            <td className="px-4 py-3 text-gray-300 text-center">{doc.number ?? 'N/A'}</td>
                                            <td className="px-4 py-3 text-gray-300">{doc.reference}</td>
                                            <td className="px-4 py-3 text-gray-400">{doc.author}</td>
                                            <td className="px-4 py-3 text-center">
                                                {doc.category === 'external' && doc.url ? (
                                                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 font-bold">Abrir Enlace</a>
                                                ) : (
                                                    <button className="text-cyan-400 hover:text-cyan-300 font-bold">Ver</button>
                                                )}
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={6} className="text-center py-10 text-slate-500">
                                                No se encontraron documentos que coincidan con los filtros.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </main>
            </div>
        </div>
        {isModalOpen && <AddLinkModal onClose={() => setIsModalOpen(false)} onSave={handleSaveLink} />}
        </>
    );
};

export default DocumentCenterPage;