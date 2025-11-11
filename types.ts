

export interface ProjectInfo {
  id: string;
  name: string;
  date: string;
  reportNumber: number;
  bac: number;
  manager: string;
  sponsor: string;
}

export type MilestoneStatus = 'COMPLETO' | 'INICIADA' | 'PENDIENTE';

export interface Milestone {
  id:string;
  description: string;
  status: MilestoneStatus;
}

export type RiskStatus = 'ACTIVO' | 'SUPERADO' | '-';

export interface Risk {
  id: string;
  description: string;
  status: RiskStatus;
}

export interface EvmDataPoint {
  month: string;
  PV?: number;
  EV?: number;
  AC?: number;
  BAC?: number;
}

export interface EvmMetrics {
  EV: number;
  AC: number;
  PV: number;
  CV: number;
  SV: number;
  CPI: number;
  SPI: number;
  EAC: number;
  ETC: number;
  VAC: number;
}

export interface DonutChartData {
  name: string;
  value: number;
}

// Data for Daily Report Feature
export interface WBSItem {
    id: string;
    code: string;
    description: string;
    unit: string;
    plannedQuantity: number;
    unitCost: number; // Costo unitario total (calculado)
    totalBudget: number; // Presupuesto total del ítem (calculado)
    costBreakdown: { // Desglose del costo unitario
        labor: number;
        materials: number;
        equipment: number;
    };
    progressHistory: { date: string; quantity: number }[]; // To track progress over time
    // New fields for Gantt Chart
    startDate: string; // YYYY-MM-DD
    endDate: string; // YYYY-MM-DD
    progress: number; // Percentage (0-100)
    dependencies: string[]; // Array of WBSItem IDs
}

export interface Employee {
    id: string;
    name: string;
    role: string;
    rate: number; // Tarifa por hora
}

export interface Material {
    id: string;
    name: string;
    unit: string;
    cost: number; // Costo por unidad
}

export interface Equipment {
    id: string;
    name: string;
    operationalCost: number; // Costo operativo por hora
}

export interface DailyReport {
    id: string;
    date: string; // YYYY-MM-DD
    reportNumber: number;
    weather: 'Soleado' | 'Nublado' | 'Lluvia' | 'Viento';
    workforce: { employeeId: string; hours: number }[];
    progress: { wbsId: string; quantity: number; comments: string }[];
    materials: { materialId: string; quantity: number }[];
    equipment: { equipmentId: string; hours: number }[];
    photos: string[]; // URLs or base64 strings
    notes: string;
    status: 'Borrador' | 'Cerrado';
    generatedBy: string;
    referenceComment: string;
}

// Data for Order Note Feature
export interface OrderNote {
    id: string;
    orderNumber: number;
    date: string; // YYYY-MM-DD
    recipient: string;
    content: string;
    attachments: string[]; // For file URLs or base64 strings
    status: 'Borrador' | 'Enviado' | 'Aprobado';
    generatedBy: string;
    referenceComment: string;
}

// Data for Material Request Feature
export interface MaterialRequestItem {
    materialId: string;
    quantity: number;
    wbsIds: string[];
}

export interface MaterialRequest {
    id: string;
    requestNumber: number;
    requestDate: string; // YYYY-MM-DD
    requiredDate: string; // YYYY-MM-DD
    items: MaterialRequestItem[];
    status: 'Borrador' | 'Enviado' | 'Recibido Parcial' | 'Recibido Completo';
    generatedBy: string;
    referenceComment: string;
}

// Data for Next Steps Feature
export interface NextStepItem {
    id: string;
    text: string;
    completed: boolean;
}

// Data for Change Management Feature
export type ChangeRequestStatus = 'PENDIENTE' | 'EN REVISION' | 'APROBADO' | 'RECHAZADO' | 'IMPLEMENTADO';

export interface ChangeRequest {
    id: string;
    title: string;
    requester: string;
    requestDate: string;
    description: string;
    justification: string;
    scopeImpact: string;
    scheduleImpact: string;
    costImpact: number;
    requiredApprovers: string[];
    status: ChangeRequestStatus;
    resolutionDate?: string;
}


export type ProjectHealthStatus = 'green' | 'yellow' | 'red';

// Data for Document Center Feature
export type ExternalDocumentType = 'Google Doc' | 'Google Sheet' | 'Google Drive Folder' | 'Plano (PDF)' | 'Otro';

export interface ExternalDocumentLink {
  id: string;
  type: ExternalDocumentType;
  name: string;
  url: string;
  description: string;
  dateAdded: string; // YYYY-MM-DD
  addedBy: string; 
  isFoundational?: boolean; // To mark key project setup documents
}


export interface Project {
  info: ProjectInfo;
  milestones: Milestone[];
  risks: Risk[];
  evmData: EvmDataPoint[];
  evmMetrics: EvmMetrics;
  tasksData: DonutChartData[];
  completedData: DonutChartData[];
  spentData: DonutChartData[];
  nextSteps: NextStepItem[];
  tcpi: number;
  // New data for daily reports and project resources
  wbs: WBSItem[];
  employees: Employee[];
  materials: Material[];
  equipment: Equipment[];
  dailyReports: DailyReport[];
  orderNotes: OrderNote[];
  materialRequests: MaterialRequest[];
  changeRequests: ChangeRequest[];
  externalLinks: ExternalDocumentLink[];
}