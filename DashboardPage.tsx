
import React, { useState, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import Header from './components/Header';
import ProjectInfo from './components/ProjectInfo';
import MilestoneProgress from './components/MilestoneProgress';
import KpiDonutChart from './components/KpiDonutChart';
import EvmLineChart from './components/EvmLineChart';
import EvmMetricsTable from './components/EvmMetricsTable';
import StatusTable from './components/StatusTable';
import NextSteps from './components/NextSteps';
import ProjectHealthSummary from './components/ProjectHealthSummary';
import ChangeRequestSummary from './components/ChangeRequestSummary';
import ChangeManagement from './components/ChangeManagement';
import GanttChart from './components/GanttChart';
import Card from './components/Card';
import type { Project, MilestoneStatus, RiskStatus, EvmMetrics, ProjectHealthStatus, DailyReport, ChangeRequest, WBSItem } from './types';

// Let TypeScript know about the global variables from the CDN scripts
declare const jspdf: any;
declare const html2canvas: any;

interface DashboardPageProps {
  project: Project;
  onBack: () => void;
  onGoToDailyReport: () => void;
  onGoToOrderNote: () => void;
  onGoToMaterialRequest: () => void;
  onGoToDocumentCenter: () => void;
  onUpdateMilestoneStatus: (milestoneId: string, newStatus: MilestoneStatus) => void;
  onUpdateRiskStatus: (riskId: string, newStatus: RiskStatus) => void;
  onToggleNextStep: (stepId: string) => void;
  onAddNextStep: (text: string) => void;
  onDeleteNextStep: (stepId: string) => void;
  onArchiveCompletedSteps: () => void;
  onAddMilestone: (description: string) => void;
  onDeleteMilestone: (milestoneId: string) => void;
  onUpdateMilestoneDescription: (milestoneId: string, newDescription: string) => void;
  onAddRisk: (description: string) => void;
  onDeleteRisk: (riskId: string) => void;
  onUpdateRiskDescription: (riskId: string, newDescription: string) => void;
  onAddChangeRequest: (newRequest: Omit<ChangeRequest, 'id' | 'status'>) => void;
  onUpdateChangeRequest: (updatedRequest: ChangeRequest) => void;
  onUpdateWbsItem: (wbsId: string, updatedWbsItem: Partial<WBSItem>) => void;
}

interface AnalysisResult {
    summary: string;
    potentialRisks: string[];
    suggestedNextSteps: string[];
}

const getProjectHealth = (metrics: EvmMetrics): ProjectHealthStatus => {
  const { CPI, SPI } = metrics;
  if (CPI >= 0.98 && SPI >= 0.98) return 'green';
  if (CPI < 0.9 || SPI < 0.9) return 'red';
  return 'yellow';
};


const DashboardPage: React.FC<DashboardPageProps> = ({ 
  project, 
  onBack, 
  onGoToDailyReport, 
  onGoToOrderNote, 
  onGoToMaterialRequest,
  onGoToDocumentCenter,
  onUpdateMilestoneStatus,
  onUpdateRiskStatus,
  onToggleNextStep,
  onAddNextStep,
  onDeleteNextStep,
  onArchiveCompletedSteps,
  onAddMilestone,
  onDeleteMilestone,
  onUpdateMilestoneDescription,
  onAddRisk,
  onDeleteRisk,
  onUpdateRiskDescription,
  onAddChangeRequest,
  onUpdateChangeRequest,
  onUpdateWbsItem,
}) => {
  const {
    info,
    milestones,
    risks,
    evmData,
    evmMetrics,
    tasksData,
    completedData,
    spentData,
    nextSteps,
    tcpi,
    dailyReports,
    wbs,
    changeRequests,
  } = project;
  
  const health = getProjectHealth(evmMetrics);
  const totalTasks = tasksData.reduce((sum, item) => sum + item.value, 0);

  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);

  const changeManagementRef = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const handleGeneratePDF = async () => {
    const originalElement = printRef.current;
    if (!originalElement) {
        console.error("El elemento para imprimir no fue encontrado.");
        return;
    }

    setIsPrinting(true);

    // Create a container for the clone that is off-screen
    const pdfContainer = document.createElement('div');
    pdfContainer.style.position = 'absolute';
    pdfContainer.style.left = '-9999px';
    pdfContainer.style.top = '0';
    // Force a wide, desktop-like width (max-w-screen-2xl is 1536px)
    pdfContainer.style.width = '1536px';
    pdfContainer.style.backgroundColor = '#0f172a'; // slate-900

    // Clone the original element
    const clone = originalElement.cloneNode(true) as HTMLElement;
    
    // Append clone to container, and container to body
    pdfContainer.appendChild(clone);
    document.body.appendChild(pdfContainer);

    try {
        // Run html2canvas on the CLONE to capture the desktop layout
        const canvas = await html2canvas(clone, {
            scale: 2, // Higher scale for better quality
            useCORS: true,
            backgroundColor: '#0f172a',
            // Set width and height to capture the full cloned content
            width: clone.scrollWidth,
            height: clone.scrollHeight,
            windowWidth: clone.scrollWidth,
            windowHeight: clone.scrollHeight,
        });

        const imgData = canvas.toDataURL('image/png');
        const { jsPDF } = jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        const imgProps = pdf.getImageProperties(imgData);
        const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;
        
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfHeight;

        while (heightLeft > 0) {
            position = position - pdfHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
            heightLeft -= pdfHeight;
        }
        
        pdf.save(`reporte-${project.info.name.replace(/\s+/g, '_')}-${project.info.date}.pdf`);

    } catch (error) {
        console.error("Error al generar el PDF:", error);
    } finally {
        // Cleanup: remove the temporary container from the body
        document.body.removeChild(pdfContainer);
        setIsPrinting(false);
    }
  };


  const handleAnalyzeWithAI = async () => {
    setIsAssistantOpen(true);
    setIsLoadingAnalysis(true);
    setAnalysisError(null);
    setAnalysisResult(null);

    const latestReport = dailyReports && dailyReports.length > 0 ? dailyReports[dailyReports.length - 1] : null;

    if (!latestReport) {
        setAnalysisError("No hay partes diarios disponibles para analizar.");
        setIsLoadingAnalysis(false);
        return;
    }

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const prompt = createPromptForAnalysis(latestReport, project);

        const responseSchema = {
            type: Type.OBJECT,
            properties: {
                summary: { type: Type.STRING, description: 'Un resumen conciso de las actividades del día.' },
                potentialRisks: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Una lista de posibles riesgos o problemas identificados.' },
                suggestedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Una lista de 2-3 próximos pasos accionables.' }
            },
            required: ['summary', 'potentialRisks', 'suggestedNextSteps']
        };

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            }
        });

        const resultText = response.text.trim();
        const parsedResult: AnalysisResult = JSON.parse(resultText);
        setAnalysisResult(parsedResult);
    } catch (error) {
        console.error("Error analyzing with Gemini:", error);
        setAnalysisError("Ocurrió un error al analizar el parte diario. Por favor, inténtelo de nuevo.");
    } finally {
        setIsLoadingAnalysis(false);
    }
  };
  
  const createPromptForAnalysis = (report: DailyReport, projectData: Project): string => {
    const progressText = report.progress.map(p => {
        const wbsItem = projectData.wbs.find(w => w.id === p.wbsId);
        return `- ${wbsItem?.description || 'Tarea desconocida'}: ${p.quantity} ${wbsItem?.unit}. Comentarios: ${p.comments || 'ninguno'}`;
    }).join('\n');

    const workforceText = report.workforce.map(w => {
        const employee = projectData.employees.find(e => e.id === w.employeeId);
        return `- ${employee?.name || 'Empleado desconocido'}: ${w.hours} horas.`;
    }).join('\n');
    
    const materialsText = report.materials.map(m => {
        const material = projectData.materials.find(mat => mat.id === m.materialId);
        return `- ${material?.name || 'Material desconocido'}: ${m.quantity} ${material?.unit}.`;
    }).join('\n');

    return `
      Eres un asistente experto en gestión de construcción. Analiza el siguiente parte diario de un proyecto y proporciona un resumen, identifica riesgos potenciales y sugiere próximos pasos.

      **Datos del Parte Diario del ${report.date}:**

      **Clima:** ${report.weather}

      **Avance de Tareas:**
      ${progressText}

      **Personal en Obra:**
      ${workforceText}
      
      **Materiales Consumidos:**
      ${materialsText}

      **Notas Generales:**
      ${report.notes || 'No hay notas.'}

      **Instrucciones:**
      1.  **Resumen:** Escribe un párrafo breve resumiendo las actividades y logros clave del día.
      2.  **Riesgos Potenciales:** Basado en los comentarios, notas y consumo de recursos, identifica posibles problemas o riesgos. Sé específico. Si no hay riesgos claros, indícalo.
      3.  **Próximos Pasos Sugeridos:** Ofrece 2 o 3 recomendaciones accionables para el jefe de obra.
    `;
  }
  
  const handleViewAllChangeRequests = () => {
    changeManagementRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };


  return (
    <>
    <div className="min-h-screen bg-slate-900 text-gray-200 p-4 sm:p-6 lg:p-8 font-sans">
      <div ref={printRef} className="max-w-screen-2xl mx-auto print-container">
        <div className="flex justify-between items-center w-full print-hide">
            <Header title="REPORTE DE ESTADO" onBack={onBack} />
        </div>
        
        {/* Actions container with data attribute to ignore in PDF */}
        <div data-html2canvas-ignore="true" className="col-span-12 flex flex-col sm:flex-row justify-between items-start gap-6 mt-6 print-hide">
            {/* Action Buttons: Create & History */}
            <div className="flex flex-col gap-4">
              {/* Create Buttons Row */}
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={onGoToDailyReport}
                  className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 transform hover:scale-105 shadow-lg"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Crear Parte Diario</span>
                </button>
                <button
                  onClick={onGoToOrderNote}
                  className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 transform hover:scale-105 shadow-lg"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                  <span>Crear Nota de Pedido</span>
                </button>
                <button
                  onClick={onGoToMaterialRequest}
                  className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 transform hover:scale-105 shadow-lg"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <span>Crear Solicitud de Materiales</span>
                </button>
              </div>
              {/* Management/Repository Buttons Row */}
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={onGoToDocumentCenter}
                  className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Centro de Documentos</span>
                </button>
              </div>
            </div>

            {/* Tool Buttons: AI & Print */}
            <div className="flex flex-wrap gap-4">
               <button
                onClick={handleAnalyzeWithAI}
                className="flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-white font-bold p-3 rounded-lg transition duration-300 transform hover:scale-105 shadow-lg"
                title="Analizar con IA"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </button>
              <button
                  onClick={handleGeneratePDF}
                  disabled={isPrinting}
                  className="flex items-center justify-center bg-gray-600 hover:bg-gray-700 text-white font-bold p-3 rounded-lg transition duration-300 transform hover:scale-105 shadow-lg disabled:bg-gray-800 disabled:cursor-not-allowed"
                  title="Generar PDF del Reporte"
                >
                  {isPrinting ? (
                    <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                  )}
                </button>
            </div>
        </div>

        <main className="grid grid-cols-12 gap-6 mt-6 print-grid">
          <div className="col-span-12 print-card">
             <ProjectInfo info={info} />
          </div>

          <div className="col-span-12 print-card">
            <ProjectHealthSummary health={health} tcpi={tcpi} />
          </div>

          <div className="col-span-12">
            <MilestoneProgress milestones={milestones} />
          </div>

          <div className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <KpiDonutChart title="TAREAS" data={tasksData} colors={['#10B981', '#3B82F6']} centerValue={String(totalTasks)} />
            <KpiDonutChart title="% COMPLETADO" data={completedData} colors={['#3B82F6', '#64748B']} centerValue={`${completedData[0].value.toFixed(2)}%`} />
            <KpiDonutChart title="% GASTADO" data={spentData} colors={['#10B981', '#64748B']} centerValue={`${spentData[0].value.toFixed(2)}%`} isSpent />
          </div>

          <div className="col-span-12">
            <EvmLineChart data={evmData} />
          </div>

          <div className="col-span-12">
            <EvmMetricsTable metrics={evmMetrics} />
          </div>
          
          <div className="col-span-12">
            <GanttChart wbsItems={wbs} onUpdateWbsItem={onUpdateWbsItem} />
          </div>
          
          <div className="col-span-12">
            <ChangeRequestSummary 
              requests={changeRequests} 
              onViewAll={handleViewAllChangeRequests} 
            />
          </div>
          
          <div className="col-span-12 lg:col-span-6">
            <StatusTable 
              title="STATUS DE HITOS" 
              items={milestones} 
              onItemStatusChange={onUpdateMilestoneStatus} 
              type="milestone"
              onItemAdd={onAddMilestone}
              onItemDelete={onDeleteMilestone}
              onItemUpdateDescription={onUpdateMilestoneDescription}
            />
          </div>

          <div className="col-span-12 lg:col-span-6">
            <StatusTable 
              title="STATUS DE RIESGOS" 
              items={risks} 
              onItemStatusChange={onUpdateRiskStatus} 
              type="risk"
              onItemAdd={onAddRisk}
              onItemDelete={onDeleteRisk}
              onItemUpdateDescription={onUpdateRiskDescription}
            />
          </div>
          
           <div ref={changeManagementRef} className="col-span-12 scroll-mt-24">
            <ChangeManagement 
              requests={changeRequests}
              onAddRequest={onAddChangeRequest}
              onUpdateRequest={onUpdateChangeRequest}
            />
          </div>
          
          <div className="col-span-12">
            <NextSteps 
              items={nextSteps}
              onToggleStep={onToggleNextStep}
              onAddStep={onAddNextStep}
              onDeleteStep={onDeleteNextStep}
              onArchive={onArchiveCompletedSteps}
            />
          </div>
        </main>
      </div>
    </div>
    
    {isAssistantOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={() => setIsAssistantOpen(false)}>
            <div className="bg-slate-800 text-gray-200 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                        Asistente de Obra (Potenciado por Gemini)
                    </h2>
                    <button onClick={() => setIsAssistantOpen(false)} className="text-gray-400 hover:text-white text-2xl">&times;</button>
                </header>
                <main className="p-6 flex-grow overflow-y-auto">
                    {isLoadingAnalysis && (
                        <div className="flex flex-col items-center justify-center h-full">
                            <svg className="animate-spin h-8 w-8 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            <p className="mt-4 text-gray-400">Analizando datos del último parte diario...</p>
                        </div>
                    )}
                    {analysisError && <p className="text-red-400 text-center">{analysisError}</p>}
                    {analysisResult && (
                        <div className="space-y-6">
                            <Card title="Resumen Inteligente del Día">
                                <p className="text-gray-300 whitespace-pre-wrap">{analysisResult.summary}</p>
                            </Card>
                            <Card title="Análisis de Riesgos Potenciales">
                                {analysisResult.potentialRisks.length > 0 ? (
                                    <ul className="space-y-2 list-disc list-inside text-gray-300">
                                        {analysisResult.potentialRisks.map((risk, i) => <li key={i}>{risk}</li>)}
                                    </ul>
                                ) : <p className="text-gray-400">No se identificaron nuevos riesgos significativos.</p>}
                            </Card>
                            <Card title="Sugerencia de Próximos Pasos">
                                <ul className="space-y-3">
                                    {analysisResult.suggestedNextSteps.map((step, i) => (
                                        <li key={i} className="flex items-center justify-between bg-slate-700/50 p-2 rounded-md">
                                            <span className="text-gray-300">{step}</span>
                                            <button onClick={() => { onAddNextStep(step); setIsAssistantOpen(false); }} className="bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold py-1 px-3 rounded-full transition">
                                                Añadir
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </Card>
                        </div>
                    )}
                </main>
            </div>
        </div>
    )}
    </>
  );
};

export default DashboardPage;
