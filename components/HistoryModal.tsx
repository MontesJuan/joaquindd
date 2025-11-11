
import React from 'react';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  items: any[];
  columns: { header: string; accessor: string }[];
}

const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, title, items, columns }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-slate-800 text-gray-200 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <header className="p-4 border-b border-slate-700 flex justify-between items-center">
          <h2 className="text-lg font-bold flex items-center gap-2">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            {title}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
        </header>
        <main className="p-6 flex-grow overflow-y-auto">
          {items.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-400 uppercase bg-slate-700/50">
                  <tr>
                    {columns.map(col => (
                      <th key={col.accessor} scope="col" className="px-4 py-3">{col.header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={item.id || index} className="border-b border-slate-700 hover:bg-slate-700/50 transition-colors duration-200">
                      {columns.map(col => (
                        <td key={col.accessor} className="px-4 py-3 text-gray-300">
                          {item[col.accessor]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500">
              No hay registros para mostrar.
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default HistoryModal;