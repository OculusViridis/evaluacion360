const API_URL = 'http://localhost:3002/api';

interface RequestOptions extends RequestInit {
    data?: any;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { data, headers, ...customConfig } = options;

    const config: RequestInit = {
        ...customConfig,
        headers: {
            'Content-Type': 'application/json',
            ...headers,
        },
    };

    if (data) {
        config.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_URL}${endpoint}`, config);

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.message || 'Something went wrong');
    }

    return response.json();
}

export const api = {
    // Auth
    login: (credentials: { email: string; password: string }) =>
        request('/login', { method: 'POST', data: credentials }),

    // Users (Admin)
    getUsers: () => request('/usuarios/detalles'),
    getSimpleUsers: () => request('/usuarios/lista'),
    createUser: (user: any) => request('/usuarios', { method: 'POST', data: user }),
    updateUser: (id: number, user: any) => request(`/usuarios/${id}`, { method: 'PUT', data: user }),
    updateUserStatus: (id: number, status: 'Activo' | 'Inactivo') =>
        request(`/usuarios/estado/${id}`, { method: 'PUT', data: { nuevo_estado: status } }),
    getTeam: (bossId: number) => request(`/usuarios/mi-equipo/${bossId}`),

    // Competencies
    getCompetencies: () => request('/competencias'),
    createCompetency: (data: any) => request('/competencias', { method: 'POST', data }),
    updateCompetency: (id: number, data: any) => request(`/competencias/${id}`, { method: 'PUT', data }),
    deleteCompetency: (id: number) => request(`/competencias/${id}`, { method: 'DELETE' }),

    // Aspects
    getAspects: () => request('/aspectos'),
    createAspect: (data: any) => request('/aspectos', { method: 'POST', data }),
    updateAspect: (id: number, data: any) => request(`/aspectos/${id}`, { method: 'PUT', data }),
    deleteAspect: (id: number) => request(`/aspectos/${id}`, { method: 'DELETE' }),

    // Periods
    getPeriods: () => request('/periodos'),
    createPeriod: (data: any) => request('/periodos', { method: 'POST', data }),
    updatePeriod: (id: number, data: any) => request(`/periodos/${id}`, { method: 'PUT', data }),

    // Assignments
    getAssignments: (periodId: number, collaboratorId: number) =>
        request(`/asignaciones/${periodId}/${collaboratorId}`),
    getAllAssignments: () => request('/asignaciones'),
    createAssignmentIndividual: (data: any) => request('/asignaciones/individual', { method: 'POST', data }),
    deleteAssignment: (id: number) => request(`/asignaciones/${id}`, { method: 'DELETE' }),
    saveAssignments: (data: { id_periodo: number; id_colaborador: number; asignaciones: any[] }) =>
        request('/asignaciones', { method: 'POST', data }),

    // Evaluations
    getMyTasks: (evaluatorId: number) => request(`/evaluaciones-asignadas/mis-tareas/${evaluatorId}`),
    submitEvaluation: (data: { id_evaluacion_asignada: number; respuestas: any[] }) =>
        request('/resultados', { method: 'POST', data }),
    getEvaluationResults: (assignmentId: number) => request(`/resultados/${assignmentId}`),

    // Reports & Action Plans
    getReport: (collaboratorId: number, periodId: number) =>
        request(`/reporte/${collaboratorId}/${periodId}`),
    getActionPlan: (collaboratorId: number, periodId: number) =>
        request(`/planes-accion/${collaboratorId}/${periodId}`),
    saveActionPlan: (data: any) => request('/planes-accion', { method: 'POST', data }),
};
