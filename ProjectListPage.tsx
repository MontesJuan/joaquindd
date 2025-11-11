
import React, { useState } from 'react';
import Card from './components/Card';
import NewProjectModal from './components/NewProjectModal';
import type { Project, ProjectHealthStatus } from './types';

interface ProjectListPageProps {
  projects: Project[];
  onSelectProject: (projectId: string) => void;
  onCreateProject: (newProject: Project) => void;
}

// Helper function to determine project health based on EVM metrics
const getProjectHealth = (project: Project): ProjectHealthStatus => {
    const { CPI, SPI } = project.evmMetrics;
    if (CPI >= 0.98 && SPI >= 0.98) return 'green';
    if (CPI < 0.9 || SPI < 0.9) return 'red';
    return 'yellow';
};

// Helper function to get Tailwind CSS classes for the health status
const getHealthBorderColor = (health: ProjectHealthStatus): string => {
    switch (health) {
        case 'green': return 'border-green-500';
        case 'yellow': return 'border-yellow-500';
        case 'red': return 'border-red-500';
        default: return 'border-slate-700';
    }
};

// Helper function to check for relevant change requests
const hasActiveChangeRequests = (project: Project): boolean => {
    if (!project.changeRequests) return false;
    return project.changeRequests.some(cr => ['EN REVISION', 'APROBADO', 'IMPLEMENTADO'].includes(cr.status));
};

const LogoWatermark: React.FC = () => (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden z-0 pointer-events-none" aria-hidden="true">
        <svg className="w-3/4 h-3/4 max-w-3xl text-slate-800 opacity-20" viewBox="0 0 58 45" xmlns="http://www.w3.org/2000/svg">
            <g>
                <path d="M0 15 L29 30 L29 45 L0 30 Z" fill="#111827" />
                <path d="M58 15 L29 30 L29 45 L58 30 Z" fill="#111827" />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M29 0 L58 15 L29 30 L0 15 L29 0 Z M29 7.5 L14.5 15 L29 22.5 L43.5 15 L29 7.5 Z"
                  fill="#4B5563"
                />
            </g>
        </svg>
    </div>
);


const ProjectListPage: React.FC<ProjectListPageProps> = ({ projects, onSelectProject, onCreateProject }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="min-h-screen bg-slate-900 text-gray-200 p-4 sm:p-6 lg:p-8 font-sans relative">
        <LogoWatermark />
        <div className="max-w-screen-xl mx-auto relative z-10">
          <header className="flex flex-col sm:flex-row justify-between items-center mb-8 pb-4 border-b border-slate-700 gap-4">
            <h1 className="text-3xl sm:text-4xl font-bold text-white">Proyectos</h1>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 transform hover:scale-105 shadow-lg"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              <span>Crear Nuevo Proyecto</span>
            </button>
          </header>

          <main>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {projects.map(p => {
                const health = getProjectHealth(p);
                const hasChanges = hasActiveChangeRequests(p);
                const borderColor = getHealthBorderColor(health);
                
                return (
                    <div key={p.info.id} onClick={() => onSelectProject(p.info.id)} className="cursor-pointer group" role="button" tabIndex={0} onKeyPress={(e) => e.key === 'Enter' && onSelectProject(p.info.id)}>
                      <Card className={`h-full border-l-4 ${borderColor} group-hover:ring-2 group-hover:ring-blue-500 transition-all duration-300 transform group-hover:-translate-y-1 bg-slate-800 hover:bg-slate-700/50`}>
                        <div className="flex flex-col justify-between h-full">
                          <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-xl font-bold text-white truncate">{p.info.name}</h3>
                                {hasChanges && (
                                    <div className="flex-shrink-0 relative flex h-3 w-3" title="Tiene solicitudes de cambio activas o aprobadas">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                                    </div>
                                )}
                            </div>
                            <p className="text-sm text-gray-400 mt-2">Manager: {p.info.manager}</p>
                            <p className="text-sm text-gray-400 mt-1">Sponsor: {p.info.sponsor}</p>
                          </div>
                          <div className="mt-4 pt-4 border-t border-slate-700 space-y-2">
                               <div className="flex justify-around text-center text-sm">
                                    <div>
                                        <p className="text-xs text-gray-400 font-semibold">CPI</p>
                                        <p className={`font-bold text-lg ${p.evmMetrics.CPI < 1 ? 'text-red-400' : 'text-green-400'}`}>{p.evmMetrics.CPI.toFixed(2)}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 font-semibold">SPI</p>
                                        <p className={`font-bold text-lg ${p.evmMetrics.SPI < 1 ? 'text-red-400' : 'text-green-400'}`}>{p.evmMetrics.SPI.toFixed(2)}</p>
                                    </div>
                               </div>
                               <p className="text-xs text-gray-500 text-right">Último reporte: {p.info.date}</p>
                          </div>
                        </div>
                      </Card>
                    </div>
                )
              })}
            </div>
          </main>
        </div>
      </div>
      {isModalOpen && (
        <NewProjectModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onCreateProject={(newProject) => {
            onCreateProject(newProject);
            setIsModalOpen(false);
          }}
        />
      )}
    </>
  );
};
export default ProjectListPage;