export type Aspecto = {
    id: string;
    question: string;
};

export type Competencia = {
    id: number;
    competencia: string;
    aspectos: Aspecto[];
};

export type Employee = {
    id: number;
    name: string;
    email: string;
    department: string;
    role: string;
    status: 'Active' | 'Inactive';
};

export type Period = {
    id: number;
    name: string;
    startDate: string;
    endDate: string;
    status: 'Active' | 'Closed' | 'Scheduled';
};

export type Assignment = {
    id: number;
    evaluatorId: number;
    evaluateeId: number;
    relation: 'Pares' | 'Jefe Inmediato' | 'Subalterno';
    periodId: number;
};

export type EvaluationResponse = Record<string, number>;

export type BreakdownItem = {
    label: string;
    score: number;
};

export type EvaluationBreakdown = {
    self: BreakdownItem[];
    boss: BreakdownItem[];
    subs: BreakdownItem[];
    peers: BreakdownItem[];
};

export type ActionPlanAction = {
    id: number;
    aspecto: string;
    action: string;
    actionType: string;
    status: 'Sin Iniciar' | 'En Proceso' | 'Finalizado';
    deadline: string;
    observations: string;
};

export type CompetencyPlan = {
    id: number;
    competencyName: string;
    objective: string;
    successIndicator: string;
    actions: ActionPlanAction[];
};

export type ActionPlan = {
    strengths: string;
    weaknesses: string;
    competencyPlans: CompetencyPlan[];
};

export type TeamEvaluation = {
    id: number;
    name: string;
    role: string;
    period: string;
    periodId: number;
    status: 'Completed' | 'Pending' | 'In Progress';
    averageScore: number;
    percentage: number;
    responses: EvaluationResponse;
    breakdown: EvaluationBreakdown | null;
    actionPlan: ActionPlan | null;
};

export type MyEvaluation = {
    id: number;
    collaborator: string;
    relation: string;
    status: 'Finalizado' | 'Pendiente';
    action: 'Ver' | 'Evaluar';
    percentage?: number;
    responses: EvaluationResponse;
    periodStatus?: 'Activo' | 'Cerrado';
};
