
import React, { useState } from 'react';
import Header from './components/Header';
import Card from './components/Card';
import type { Project, OrderNote } from './types';

interface OrderNotePageProps {
  project: Project;
  onBack: () => void;
  onSaveNote: (noteData: Omit<OrderNote, 'id'>) => void;
}

const OrderNotePage: React.FC<OrderNotePageProps> = ({ project, onBack, onSaveNote }) => {
  const today = new Date().toISOString().split('T')[0];
  
  const [date, setDate] = useState(today);
  const [orderNumber, setOrderNumber] = useState((project.orderNotes?.length || 0) + 1);
  const [recipient, setRecipient] = useState('');
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [generatedBy, setGeneratedBy] = useState('');
  const [referenceComment, setReferenceComment] = useState('');

  const handleSendOrder = () => {
    if (!generatedBy.trim() || !referenceComment.trim() || !recipient.trim() || !content.trim()) {
        alert("Por favor, complete todos los campos, incluyendo destinatario, contenido, y los datos de la confirmación.");
        return;
    }
    
    const noteData: Omit<OrderNote, 'id'> = {
        orderNumber,
        date,
        recipient,
        content,
        attachments,
        status: 'Enviado',
        generatedBy,
        referenceComment,
    };
    
    onSaveNote(noteData);
    setIsConfirmationModalOpen(false);
  };

  
  return (
    <>
    <div className="min-h-screen bg-slate-900 text-gray-200 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-screen-lg mx-auto">
        <Header title="NOTA DE PEDIDO" onBack={onBack} />
        
        <main className="mt-6 flex flex-col gap-6">
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div>
                        <label className="block text-gray-400 font-semibold mb-1">Proyecto</label>
                        <input type="text" value={project.info.name} readOnly className="w-full bg-slate-700/50 rounded p-2 border border-slate-600"/>
                    </div>
                    <div>
                        <label htmlFor="orderDate" className="block text-gray-400 font-semibold mb-1">Fecha</label>
                        <input id="orderDate" type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-slate-700 rounded p-2 border border-slate-600"/>
                    </div>
                     <div>
                        <label htmlFor="orderNumber" className="block text-gray-400 font-semibold mb-1">Pedido N°</label>
                        <input id="orderNumber" type="number" value={orderNumber} onChange={e => setOrderNumber(Number(e.target.value))} className="w-full bg-slate-700 rounded p-2 border border-slate-600"/>
                    </div>
                    <div>
                        <label htmlFor="recipient" className="block text-gray-400 font-semibold mb-1">Destinatario</label>
                        <input id="recipient" type="text" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="Sponsors, etc." className="w-full bg-slate-700 rounded p-2 border border-slate-600"/>
                    </div>
                </div>
            </Card>

            <Card>
                <label htmlFor="content" className="block text-gray-400 font-semibold mb-2">Desarrollo del Texto</label>
                <textarea id="content" value={content} onChange={(e) => setContent(e.target.value)} rows={10} className="w-full bg-slate-700 rounded p-2 border border-slate-600" placeholder="Escriba aquí el contenido de la nota de pedido..."></textarea>
            </Card>
            
            <Card>
                <label className="block text-gray-400 font-semibold mb-2">Adjuntar Fotos y/o Documentos</label>
                <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center cursor-pointer hover:bg-slate-700/50 hover:border-cyan-400">
                   <div className="flex flex-col items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="text-gray-400">Arrastrar y soltar archivos o hacer click para buscar</p>
                        <p className="text-xs text-slate-500 mt-1">PNG, JPG, PDF, etc.</p>
                   </div>
                   <input type="file" className="hidden" multiple />
                </div>
            </Card>

            <div className="flex justify-end gap-4 mt-4">
                <button className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">
                    Guardar Borrador
                </button>
                <button onClick={() => setIsConfirmationModalOpen(true)} className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition">
                    Enviar Pedido
                </button>
            </div>
        </main>
      </div>
    </div>
    
    {isConfirmationModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={() => setIsConfirmationModalOpen(false)}>
            <div className="bg-slate-800 text-gray-200 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-700">
                    <h2 className="text-lg font-bold">Confirmar Envío de Nota de Pedido</h2>
                </header>
                <main className="p-6 space-y-4">
                    <div>
                        <label htmlFor="generatedBy" className="block text-sm font-medium text-gray-400 mb-1">Generado por</label>
                        <input type="text" id="generatedBy" value={generatedBy} onChange={e => setGeneratedBy(e.target.value)} className="w-full bg-slate-700 rounded p-2 border border-slate-600" placeholder="Tu nombre completo" />
                    </div>
                    <div>
                        <label htmlFor="referenceComment" className="block text-sm font-medium text-gray-400 mb-1">Comentario de Referencia</label>
                        <input type="text" id="referenceComment" value={referenceComment} onChange={e => setReferenceComment(e.target.value)} className="w-full bg-slate-700 rounded p-2 border border-slate-600" placeholder="Ej: Solicitud aprobación adicional" />
                    </div>
                </main>
                <footer className="p-4 border-t border-slate-700 flex justify-end gap-3">
                    <button onClick={() => setIsConfirmationModalOpen(false)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">Cancelar</button>
                    <button onClick={handleSendOrder} className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition">Confirmar y Enviar</button>
                </footer>
            </div>
        </div>
    )}
    </>
  );
};

export default OrderNotePage;