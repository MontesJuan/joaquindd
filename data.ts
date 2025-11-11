
import type { Project } from './types';

export const projects: Project[] = [
  {
    info: {
      id: 'proj-apra-1',
      name: 'APRA',
      date: '2023-05-07',
      reportNumber: 4,
      bac: 168262.00,
      manager: 'JOAQUIN SOUSA',
      sponsor: 'RW',
    },
    milestones: [
      { id: 'H01', description: 'Aprobación Acta Constitutiva', status: 'COMPLETO' },
      { id: 'H02', description: 'Aprobación Plan de Gestion', status: 'COMPLETO' },
      { id: 'H03', description: 'Aprobación Master Plan', status: 'INICIADA' },
      { id: 'H04', description: 'Inicio primera academia', status: 'PENDIENTE' },
      { id: 'H05', description: 'Fin de primera academia', status: 'PENDIENTE' },
      { id: 'H06', description: 'Entrega y Cierre de Proyecto', status: 'PENDIENTE' },
    ],
    risks: [
      { id: 'R001', description: 'Dificultades para encontrar personal calificado', status: 'ACTIVO' },
      { id: 'R002', description: 'Procesos inadecuados de aseguramiento de calidad', status: 'ACTIVO' },
      { id: 'R003', description: 'Mala estimación presupuestaria para personal', status: 'SUPERADO' },
      { id: 'R009', description: 'Personal sin figura de renombre', status: 'ACTIVO' },
      { id: 'R010', description: 'Indumentaria entregada no fue la solicitada', status: '-' },
    ],
    evmData: [
      { month: 'ene-23', PV: 0, EV: 0, AC: 0 },
      { month: 'feb-23', PV: 15000, EV: 12000, AC: 18000 },
      { month: 'mar-23', PV: 40000, EV: 35000, AC: 42000 },
      { month: 'abr-23', PV: 68657.60, EV: 62884.60, AC: 66500.00 },
      { month: 'may-23' },
      { month: 'jun-23', BAC: 100000},
    ].map(d => ({ ...d, BAC: 168262.00 })),
    evmMetrics: {
      EV: 62884.60, AC: 66500.00, PV: 68657.60,
      CV: -3615.40, SV: -5773.00, CPI: 0.95, SPI: 0.92,
      EAC: 177935.82, ETC: 111435.82, VAC: -9673.82
    },
    tasksData: [{ name: 'Done', value: 4 }, { name: 'Pending', value: 29 }],
    completedData: [{ name: 'Completed', value: 42.07 }, { name: 'Remaining', value: 57.93 }],
    spentData: [{ name: 'Spent', value: 44.49 }, { name: 'Remaining', value: 55.51 }],
    nextSteps: [
      { id: 'ns-1', text: 'Utilizar reservas de contingencia por riesgos R001, R003 y R004.', completed: false },
      { id: 'ns-2', text: 'Solicitar desembolso de reservas de contingencia por $10.000', completed: false },
      { id: 'ns-3', text: 'Aplicar FAST TRACKING y CRASHING en paquete 4.1.1 PERSONAL DE ACADEMIA', completed: true },
      { id: 'ns-4', text: 'Realizar solicitud de cambio de cronograma y comunicar a interesados.', completed: false },
      { id: 'ns-5', text: 'Generar nuevo reporte de status el 23/05/23', completed: false },
    ],
    tcpi: 1.0355,
    wbs: [
        { id: 'wbs-1', code: '1.1', description: 'Cierre Perimetral', unit: 'ml', plannedQuantity: 200, unitCost: 150, totalBudget: 30000, costBreakdown: { labor: 60, materials: 80, equipment: 10 }, progressHistory: [
            { date: '2023-04-10', quantity: 50 },
            { date: '2023-04-17', quantity: 75 },
            { date: '2023-04-24', quantity: 75 },
        ], startDate: '2023-04-10', endDate: '2023-04-28', progress: 100, dependencies: [] },
        { id: 'wbs-2', code: '1.2', description: 'Cartel de Obra', unit: 'un', plannedQuantity: 1, unitCost: 1000, totalBudget: 1000, costBreakdown: { labor: 200, materials: 750, equipment: 50 }, progressHistory: [
            { date: '2023-04-10', quantity: 1 },
        ], startDate: '2023-04-08', endDate: '2023-04-10', progress: 100, dependencies: [] },
        { id: 'wbs-3', code: '2.1', description: 'Excavación de Zanjas', unit: 'm3', plannedQuantity: 150, unitCost: 80, totalBudget: 12000, costBreakdown: { labor: 20, materials: 0, equipment: 60 }, progressHistory: [
            { date: '2023-04-17', quantity: 60 },
            { date: '2023-04-24', quantity: 90 },
        ], startDate: '2023-04-15', endDate: '2023-05-05', progress: 100, dependencies: ['wbs-2'] },
        { id: 'wbs-4', code: '2.2', description: 'Hormigón de Limpieza', unit: 'm3', plannedQuantity: 30, unitCost: 200, totalBudget: 6000, costBreakdown: { labor: 30, materials: 160, equipment: 10 }, progressHistory: [], startDate: '2023-05-06', endDate: '2023-05-12', progress: 20, dependencies: ['wbs-3'] },
        { id: 'wbs-5', code: '2.3', description: 'Armado de Acero', unit: 'kg', plannedQuantity: 5000, unitCost: 2.5, totalBudget: 12500, costBreakdown: { labor: 1, materials: 1.5, equipment: 0 }, progressHistory: [], startDate: '2023-05-13', endDate: '2023-05-30', progress: 0, dependencies: ['wbs-4'] },
    ],
    employees: [
        { id: 'emp-1', name: 'Carolina Carrizo', role: 'Jefe de Obra', rate: 50 },
        { id: 'emp-2', name: 'Lucas Naranjo', role: 'Oficial Especializado', rate: 35 },
        { id: 'emp-3', name: 'Santiago Carrizo', role: 'Oficial', rate: 30 },
        { id: 'emp-4', name: 'Facundo Meglioli', role: 'HYS', rate: 40 },
        { id: 'emp-5', name: 'Joaquín Sousa', role: 'Rep. Técnico', rate: 55 },
    ],
    materials: [
        { id: 'mat-1', name: 'Hormigón H21', unit: 'm3', cost: 150 },
        { id: 'mat-2', name: 'Acero ADN-420 Ø12', unit: 'kg', cost: 1.5 },
        { id: 'mat-3', name: 'Arena Fina', unit: 'm3', cost: 40 },
        { id: 'mat-4', name: 'Ladrillo Común', unit: 'un', cost: 0.2 },
    ],
    equipment: [
        { id: 'eq-1', name: 'Retroexcavadora', operationalCost: 100 },
        { id: 'eq-2', name: 'Camión Volquete', operationalCost: 80 },
        { id: 'eq-3', name: 'Hormigonera', operationalCost: 40 },
    ],
    dailyReports: [
        {
            id: 'dr-1', date: '2023-04-24', reportNumber: 1, weather: 'Soleado', workforce: [], progress: [], materials: [], equipment: [], photos: [], notes: '', status: 'Cerrado',
            generatedBy: 'Carolina Carrizo', referenceComment: 'Cierre de la primera semana de excavaciones.'
        },
        {
            id: 'dr-2', date: '2023-05-01', reportNumber: 2, weather: 'Nublado', workforce: [], progress: [], materials: [], equipment: [], photos: [], notes: '', status: 'Cerrado',
            generatedBy: 'Carolina Carrizo', referenceComment: 'Inicio de armado de acero en sector A.'
        }
    ],
    orderNotes: [
        {
            id: 'on-1', orderNumber: 1, date: '2023-04-20', recipient: 'Sponsor', content: 'Se solicita aprobación para la compra de equipo de seguridad adicional.', attachments: [], status: 'Aprobado',
            generatedBy: 'Joaquín Sousa', referenceComment: 'Solicitud de EPP extra por nuevo personal.'
        }
    ],
    materialRequests: [
        {
            id: 'mr-1', requestNumber: 1, requestDate: '2023-04-18', requiredDate: '2023-04-25', items: [], status: 'Recibido Completo',
            generatedBy: 'Lucas Naranjo', referenceComment: 'Primer pedido de acero para fundaciones.'
        }
    ],
    changeRequests: [
        { 
            id: 'CR-001', 
            title: 'Cambio de Especificación de Acero', 
            requester: 'Oficina Técnica', 
            requestDate: '2023-05-01', 
            description: 'Se solicita cambiar el tipo de acero de ADN-420 a una calidad superior (ADN-500) para mejorar la resistencia estructural.',
            justification: 'Nuevos cálculos estructurales indican que la especificación original es insuficiente para las cargas de diseño actualizadas.',
            scopeImpact: 'Adición de un nuevo tipo de material y actualización de planos estructurales.',
            scheduleImpact: 'Retraso estimado de 5 días para la adquisición del nuevo material y la capacitación del personal.',
            costImpact: 8500.00,
            requiredApprovers: ['Project Manager', 'Sponsor'],
            status: 'APROBADO',
            resolutionDate: '2023-05-03',
        },
        { 
            id: 'CR-002', 
            title: 'Añadir Sistema de Riego Automático', 
            requester: 'Cliente', 
            requestDate: '2023-05-15', 
            description: 'El cliente solicita la inclusión de un sistema de riego automático para las áreas verdes, no contemplado en el alcance original.',
            justification: 'Mejora de la calidad final del proyecto y reducción de los costos de mantenimiento a largo plazo para el cliente.',
            scopeImpact: 'Añadir nuevo paquete de trabajo (WBS) para la instalación del sistema de riego.',
            scheduleImpact: 'Extensión del cronograma en 10 días hábiles.',
            costImpact: 15200.00,
            requiredApprovers: ['Project Manager', 'Sponsor'],
            status: 'EN REVISION',
        },
        { 
            id: 'CR-003', 
            title: 'Reducción de Calidad en Cierre Perimetral', 
            requester: 'Jefe de Obra', 
            requestDate: '2023-05-20', 
            description: 'Se propone utilizar un tipo de malla de menor calibre para el cierre perimetral para reducir costos.',
            justification: 'Ahorro de costos para compensar desviaciones en otras áreas del proyecto.',
            scopeImpact: 'Disminución de la calidad y durabilidad del cierre perimetral.',
            scheduleImpact: 'Sin impacto en el cronograma.',
            costImpact: -4500.00,
            requiredApprovers: ['Project Manager', 'Sponsor'],
            status: 'RECHAZADO',
            resolutionDate: '2023-05-21',
        },
    ],
    externalLinks: [],
  },
  {
    info: {
      id: 'proj-omega-2',
      name: 'Proyecto Omega',
      date: '2023-05-10',
      reportNumber: 2,
      bac: 250000.00,
      manager: 'MARIA GOMEZ',
      sponsor: 'ACME Corp',
    },
    milestones: [
      { id: 'H01', description: 'Inicio del Proyecto', status: 'COMPLETO' },
      { id: 'H02', description: 'Fase 1 completada', status: 'INICIADA' },
      { id: 'H03', description: 'Fase 2 completada', status: 'PENDIENTE' },
      { id: 'H04', description: 'Entrega final', status: 'PENDIENTE' },
    ],
    risks: [
      { id: 'R01', description: 'Retraso en la entrega de proveedores clave.', status: 'ACTIVO' },
      { id: 'R02', description: 'Problemas de integración de software resueltos.', status: 'SUPERADO' },
    ],
    evmData: [
      { month: 'mar-23', PV: 20000, EV: 22000, AC: 19000 },
      { month: 'abr-23', PV: 50000, EV: 48000, AC: 52000 },
      { month: 'may-23' },
    ].map(d => ({ ...d, BAC: 250000.00 })),
    evmMetrics: {
      EV: 48000.00, AC: 52000.00, PV: 50000.00,
      CV: -4000.00, SV: -2000.00, CPI: 0.92, SPI: 0.96,
      EAC: 271739.13, ETC: 219739.13, VAC: -21739.13
    },
    tasksData: [{ name: 'Done', value: 15 }, { name: 'Pending', value: 40 }],
    completedData: [{ name: 'Completed', value: 30 }, { name: 'Remaining', value: 70 }],
    spentData: [{ name: 'Spent', value: 20.8 }, { name: 'Remaining', value: 79.2 }],
    nextSteps: [
      { id: 'ns-o-1', text: 'Revisar el plan de mitigación para el riesgo R01.', completed: false },
      { id: 'ns-o-2', text: 'Acelerar tareas críticas de la Fase 1.', completed: false },
      { id: 'ns-o-3', text: 'Preparar reporte de avance para el sponsor.', completed: true },
    ],
    tcpi: 1.02,
    wbs: [
        { id: 'wbs-o-1', code: 'A1', description: 'Relevamiento Inicial', unit: 'h', plannedQuantity: 100, unitCost: 60, totalBudget: 6000, costBreakdown: { labor: 60, materials: 0, equipment: 0 }, progressHistory: [], startDate: '2023-03-01', endDate: '2023-03-15', progress: 100, dependencies: [] },
        { id: 'wbs-o-2', code: 'A2', description: 'Diseño de UI/UX', unit: 'screens', plannedQuantity: 25, unitCost: 400, totalBudget: 10000, costBreakdown: { labor: 350, materials: 0, equipment: 50 }, progressHistory: [], startDate: '2023-03-16', endDate: '2023-04-10', progress: 80, dependencies: ['wbs-o-1'] },
        { id: 'wbs-o-3', code: 'B1', description: 'Desarrollo de Backend', unit: 'endpoints', plannedQuantity: 50, unitCost: 250, totalBudget: 12500, costBreakdown: { labor: 240, materials: 0, equipment: 10 }, progressHistory: [], startDate: '2023-04-11', endDate: '2023-05-20', progress: 40, dependencies: ['wbs-o-2'] },
        { id: 'wbs-o-4', code: 'B2', description: 'Desarrollo de Frontend', unit: 'components', plannedQuantity: 80, unitCost: 200, totalBudget: 16000, costBreakdown: { labor: 190, materials: 0, equipment: 10 }, progressHistory: [], startDate: '2023-04-11', endDate: '2023-05-30', progress: 30, dependencies: ['wbs-o-2'] },
    ],
    employees: [
        { id: 'emp-o-1', name: 'Juan Perez', role: 'Project Manager', rate: 60 },
        { id: 'emp-o-2', name: 'Ana Lopez', role: 'Diseñador UX', rate: 45 },
        { id: 'emp-o-3', name: 'Carlos Sanchez', role: 'Dev Backend', rate: 55 },
        { id: 'emp-o-4', name: 'Laura Fernandez', role: 'Dev Frontend', rate: 55 },
    ],
    materials: [],
    equipment: [
        { id: 'eq-o-1', name: 'Servidor de Desarrollo', operationalCost: 10 },
        { id: 'eq-o-2', name: 'Licencia Figma', operationalCost: 2 },
    ],
    dailyReports: [],
    orderNotes: [],
    materialRequests: [],
    changeRequests: [],
    externalLinks: [],
  },
];
