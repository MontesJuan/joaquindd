
import React, { useState, useEffect } from 'react';
import ProjectListPage from './ProjectListPage';
import DashboardPage from './DashboardPage';
import DailyReportPage from './DailyReportPage';
import OrderNotePage from './OrderNotePage';
import MaterialRequestPage from './MaterialRequestPage';
import DocumentCenterPage from './DocumentCenterPage'; // Import the new component
import { projects as initialProjects } from './data';
import type { Project, MilestoneStatus, RiskStatus, NextStepItem, Milestone, Risk, ChangeRequest, DailyReport, OrderNote, MaterialRequest, WBSItem, ExternalDocumentLink } from './types';

type View = 'projectList' | 'dashboard' | 'dailyReport' | 'orderNote' | 'materialRequest' | 'documentCenter';

const App: React.FC = () => {
  const [view, setView] = useState<View>('projectList');
  
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const savedProjectsJSON = localStorage.getItem('projects');
      if (savedProjectsJSON) {
        return JSON.parse(savedProjectsJSON);
      }
    } catch (error) {
      console.error("Failed to parse projects from localStorage", error);
    }
    // If no saved data, use initial data and save it.
    localStorage.setItem('projects', JSON.stringify(initialProjects));
    return initialProjects;
  });

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('projects', JSON.stringify(projects));
    } catch (error) {
      console.error("Failed to save projects to localStorage", error);
    }
  }, [projects]);


  const selectedProject = projects.find(p => p.info.id === selectedProjectId);

  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    setView('dashboard');
  };

  const handleBackToProjectList = () => {
    setSelectedProjectId(null);
    setView('projectList');
  };
  
  const handleGoToDailyReport = () => {
      if (selectedProject) {
          setView('dailyReport');
      }
  };
  
  const handleGoToOrderNote = () => {
      if (selectedProject) {
          setView('orderNote');
      }
  };

  const handleGoToMaterialRequest = () => {
    if (selectedProject) {
        setView('materialRequest');
    }
  };
  
  const handleGoToDocumentCenter = () => {
    if (selectedProject) {
      setView('documentCenter');
    }
  };

  const handleBackToDashboard = () => {
      if(selectedProject) {
          setView('dashboard');
      }
  };
  
  const handleCreateProject = (newProject: Project) => {
    setProjects(prevProjects => [...prevProjects, newProject]);
  };

  const updateProjectData = (projectId: string, updatedData: Partial<Project>) => {
    setProjects(projects.map(p => 
        p.info.id === projectId ? { ...p, ...updatedData } : p
    ));
  };

  const handleSaveDailyReport = (reportData: Omit<DailyReport, 'id'>) => {
      if (!selectedProject) return;
      const newReport: DailyReport = {
          ...reportData,
          id: `dr-${Date.now()}`
      };
      const updatedReports = [...selectedProject.dailyReports, newReport];
      updateProjectData(selectedProject.info.id, { dailyReports: updatedReports });
      handleBackToDashboard();
  };

  const handleSaveOrderNote = (noteData: Omit<OrderNote, 'id'>) => {
      if (!selectedProject) return;
      const newNote: OrderNote = {
          ...noteData,
          id: `on-${Date.now()}`
      };
      const updatedNotes = [...selectedProject.orderNotes, newNote];
      updateProjectData(selectedProject.info.id, { orderNotes: updatedNotes });
      handleBackToDashboard();
  };

  const handleSaveMaterialRequest = (requestData: Omit<MaterialRequest, 'id'>) => {
      if (!selectedProject) return;
      const newRequest: MaterialRequest = {
          ...requestData,
          id: `mr-${Date.now()}`
      };
      const updatedRequests = [...selectedProject.materialRequests, newRequest];
      updateProjectData(selectedProject.info.id, { materialRequests: updatedRequests });
      // We don't go back here, as the user can create multiple requests.
  };

  const handleAddExternalLink = (linkData: Omit<ExternalDocumentLink, 'id'>) => {
    if (!selectedProject) return;
    const newLink: ExternalDocumentLink = {
      ...linkData,
      id: `ext-${Date.now()}`,
    };
    const updatedLinks = [...(selectedProject.externalLinks || []), newLink];
    updateProjectData(selectedProject.info.id, { externalLinks: updatedLinks });
  };

  const handleUpdateMilestoneStatus = (milestoneId: string, newStatus: MilestoneStatus) => {
    if (!selectedProject) return;
    const updatedMilestones = selectedProject.milestones.map(m => 
        m.id === milestoneId ? { ...m, status: newStatus } : m
    );
    updateProjectData(selectedProject.info.id, { milestones: updatedMilestones });
  };

  const handleUpdateRiskStatus = (riskId: string, newStatus: RiskStatus) => {
    if (!selectedProject) return;
    const updatedRisks = selectedProject.risks.map(r => 
        r.id === riskId ? { ...r, status: newStatus } : r
    );
    updateProjectData(selectedProject.info.id, { risks: updatedRisks });
  };
  
  const handleToggleNextStep = (stepId: string) => {
    if (!selectedProject) return;
    const updatedNextSteps = selectedProject.nextSteps.map(s =>
        s.id === stepId ? { ...s, completed: !s.completed } : s
    );
    updateProjectData(selectedProject.info.id, { nextSteps: updatedNextSteps });
  };

  const handleAddNextStep = (text: string) => {
    if (!selectedProject || !text.trim()) return;
    const newStep: NextStepItem = {
        id: `ns-${Date.now()}`,
        text,
        completed: false
    };
    const updatedNextSteps = [...selectedProject.nextSteps, newStep];
    updateProjectData(selectedProject.info.id, { nextSteps: updatedNextSteps });
  };

  const handleDeleteNextStep = (stepId: string) => {
    if (!selectedProject) return;
    const updatedNextSteps = selectedProject.nextSteps.filter(s => s.id !== stepId);
    updateProjectData(selectedProject.info.id, { nextSteps: updatedNextSteps });
  };

  const handleArchiveCompletedSteps = () => {
    if (!selectedProject) return;
    const updatedNextSteps = selectedProject.nextSteps.filter(s => !s.completed);
    updateProjectData(selectedProject.info.id, { nextSteps: updatedNextSteps });
  };
  
  // --- Milestone CRUD ---
  const handleAddMilestone = (description: string) => {
    if (!selectedProject || !description.trim()) return;
    const newIdNumber = (Math.max(0, ...selectedProject.milestones.map(m => parseInt(m.id.replace('H', ''), 10))) || 0) + 1;
    const newMilestone: Milestone = {
        id: `H${String(newIdNumber).padStart(2, '0')}`,
        description,
        status: 'PENDIENTE',
    };
    const updatedMilestones = [...selectedProject.milestones, newMilestone];
    updateProjectData(selectedProject.info.id, { milestones: updatedMilestones });
  };

  const handleDeleteMilestone = (milestoneId: string) => {
      if (!selectedProject) return;
      const updatedMilestones = selectedProject.milestones.filter(m => m.id !== milestoneId);
      updateProjectData(selectedProject.info.id, { milestones: updatedMilestones });
  };

  const handleUpdateMilestoneDescription = (milestoneId: string, newDescription: string) => {
      if (!selectedProject || !newDescription.trim()) return;
      const updatedMilestones = selectedProject.milestones.map(m =>
          m.id === milestoneId ? { ...m, description: newDescription } : m
      );
      updateProjectData(selectedProject.info.id, { milestones: updatedMilestones });
  };

  // --- Risk CRUD ---
  const handleAddRisk = (description: string) => {
    if (!selectedProject || !description.trim()) return;
    const newIdNumber = (Math.max(0, ...selectedProject.risks.map(r => parseInt(r.id.replace('R', ''), 10))) || 0) + 1;
    const newRisk: Risk = {
        id: `R${String(newIdNumber).padStart(3, '0')}`,
        description,
        status: 'ACTIVO',
    };
    const updatedRisks = [...selectedProject.risks, newRisk];
    updateProjectData(selectedProject.info.id, { risks: updatedRisks });
  };

  const handleDeleteRisk = (riskId: string) => {
      if (!selectedProject) return;
      const updatedRisks = selectedProject.risks.filter(r => r.id !== riskId);
      updateProjectData(selectedProject.info.id, { risks: updatedRisks });
  };

  const handleUpdateRiskDescription = (riskId: string, newDescription: string) => {
      if (!selectedProject || !newDescription.trim()) return;
      const updatedRisks = selectedProject.risks.map(r =>
          r.id === riskId ? { ...r, description: newDescription } : r
      );
      updateProjectData(selectedProject.info.id, { risks: updatedRisks });
  };

  // --- Change Request CRUD ---
  const handleAddChangeRequest = (newRequest: Omit<ChangeRequest, 'id' | 'status'>) => {
      if (!selectedProject) return;
      const newIdNumber = (Math.max(0, ...selectedProject.changeRequests.map(cr => parseInt(cr.id.replace('CR-', ''), 10))) || 0) + 1;
      const fullRequest: ChangeRequest = {
          ...newRequest,
          id: `CR-${String(newIdNumber).padStart(3, '0')}`,
          status: 'PENDIENTE',
      };
      const updatedChangeRequests = [...selectedProject.changeRequests, fullRequest];
      updateProjectData(selectedProject.info.id, { changeRequests: updatedChangeRequests });
  };

  const handleUpdateChangeRequest = (updatedRequest: ChangeRequest) => {
      if (!selectedProject) return;
      const updatedChangeRequests = selectedProject.changeRequests.map(cr =>
          cr.id === updatedRequest.id ? updatedRequest : cr
      );
      updateProjectData(selectedProject.info.id, { changeRequests: updatedChangeRequests });
  };
  
  // --- WBS Update Handler ---
  const handleUpdateWbsItem = (wbsId: string, updatedWbsItem: Partial<WBSItem>) => {
    if (!selectedProject) return;
    const updatedWbs = selectedProject.wbs.map(item => 
        item.id === wbsId ? { ...item, ...updatedWbsItem } : item
    );
    updateProjectData(selectedProject.info.id, { wbs: updatedWbs });
  };


  const renderContent = () => {
    switch (view) {
      case 'dashboard':
        return selectedProject ? (
          <DashboardPage 
            project={selectedProject} 
            onBack={handleBackToProjectList}
            onGoToDailyReport={handleGoToDailyReport}
            onGoToOrderNote={handleGoToOrderNote}
            onGoToMaterialRequest={handleGoToMaterialRequest}
            onGoToDocumentCenter={handleGoToDocumentCenter}
            onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
            onUpdateRiskStatus={handleUpdateRiskStatus}
            onToggleNextStep={handleToggleNextStep}
            onAddNextStep={handleAddNextStep}
            onDeleteNextStep={handleDeleteNextStep}
            onArchiveCompletedSteps={handleArchiveCompletedSteps}
            onAddMilestone={handleAddMilestone}
            onDeleteMilestone={handleDeleteMilestone}
            onUpdateMilestoneDescription={handleUpdateMilestoneDescription}
            onAddRisk={handleAddRisk}
            onDeleteRisk={handleDeleteRisk}
            onUpdateRiskDescription={handleUpdateRiskDescription}
            onAddChangeRequest={handleAddChangeRequest}
            onUpdateChangeRequest={handleUpdateChangeRequest}
            onUpdateWbsItem={handleUpdateWbsItem}
          />
        ) : null;
      case 'dailyReport':
        return selectedProject ? (
            <DailyReportPage 
                project={selectedProject}
                onBack={handleBackToDashboard}
                onSaveReport={handleSaveDailyReport}
            />
        ) : null;
      case 'orderNote':
        return selectedProject ? (
            <OrderNotePage
                project={selectedProject}
                onBack={handleBackToDashboard}
                onSaveNote={handleSaveOrderNote}
            />
        ) : null;
      case 'materialRequest':
        return selectedProject ? (
            <MaterialRequestPage
                project={selectedProject}
                onBack={handleBackToDashboard}
                onSaveRequest={handleSaveMaterialRequest}
            />
        ) : null;
      case 'documentCenter':
        return selectedProject ? (
          <DocumentCenterPage 
            project={selectedProject}
            onBack={handleBackToDashboard}
            onAddExternalLink={handleAddExternalLink}
          />
        ) : null;
      case 'projectList':
      default:
        return <ProjectListPage projects={projects} onSelectProject={handleSelectProject} onCreateProject={handleCreateProject} />;
    }
  };

  return <>{renderContent()}</>;
};

export default App;
