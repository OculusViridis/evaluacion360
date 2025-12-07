import React, { useState, useEffect } from 'react';
import { Filter } from 'lucide-react';
import type { MyEvaluation } from '../../types';
import { api } from '../../services/api';

interface MyEvaluationsListProps {
    userId: number;
    onStartEvaluation: (evaluation: MyEvaluation) => void;
    onViewEvaluation: (evaluation: MyEvaluation) => void;
}

export const MyEvaluationsList: React.FC<MyEvaluationsListProps> = ({ userId, onStartEvaluation, onViewEvaluation }) => {
    const [evaluations, setEvaluations] = useState<MyEvaluation[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchEvaluations = async () => {
            if (!userId) return;
            setLoading(true);
            try {
                const data = await api.getMyTasks(userId) as any[];
                // Map API response to MyEvaluation
                // API: id_evaluacion_asignada, id_periodo, tipo_relacion, tarea_estado, nombre_colaborador_a_evaluar, periodo_estado
                const mapped: MyEvaluation[] = data.map(item => ({
                    id: item.id_evaluacion_asignada,
                    collaborator: item.nombre_colaborador_a_evaluar,
                    relation: item.tipo_relacion,
                    status: item.tarea_estado === 'Finalizado' ? 'Finalizado' : 'Pendiente',
                    action: item.tarea_estado === 'Finalizado' ? 'Ver' : 'Evaluar',
                    responses: {}, // Will be loaded when opening the form
                    // We might need periodId later
                    periodId: item.id_periodo,
                    periodStatus: item.periodo_estado
                } as any));
                console.log("Evaluations fetched:", mapped);
                setEvaluations(mapped);
            } catch (error) {
                console.error("Error fetching my evaluations:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchEvaluations();
    }, [userId]);

    if (loading) return <div className="p-4">Cargando evaluaciones...</div>;

    return (
        <div className="animate-in fade-in">
            <div className="mb-6 flex justify-between items-end">
                <div>
                    <h1 className="text-xl lg:text-2xl font-semibold mb-1 text-[#242424]">Mis Evaluaciones</h1>
                    <p className="text-[#605E5C] text-sm">Gestione sus evaluaciones.</p>
                </div>
                <button className="flex items-center gap-2 text-[#0078D4] font-medium hover:bg-[#F3F2F1] px-3 py-2 rounded transition-colors">
                    <Filter size={16} />
                    <span className="text-sm hidden sm:inline">Filtrar</span>
                </button>
            </div>
            <div className="bg-white rounded-[8px] shadow-sm border border-[#E1DFDD] overflow-hidden">
                <div className="divide-y divide-[#E1DFDD]">
                    {evaluations.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">No tiene evaluaciones asignadas.</div>
                    ) : (
                        evaluations.map((item) => (
                            <div key={item.id} className="p-4 hover:bg-[#F3F2F1] transition-colors text-sm group">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-[#E1DFDD] flex items-center justify-center text-xs font-bold text-[#605E5C]">
                                            {item.collaborator.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-medium text-[#242424]">{item.collaborator}</div>
                                            <div className="text-[#605E5C] text-xs">{item.relation}</div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 ${item.status === 'Finalizado' ? 'bg-[#DFF6DD] text-[#107C10]' : 'bg-[#FFF4CE] text-[#795E00]'}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${item.status === 'Finalizado' ? 'bg-[#107C10]' : 'bg-[#795E00]'}`}></span>
                                            {item.status}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex justify-end mt-3">
                                    {item.action === 'Evaluar' ? (
                                        <button
                                            onClick={() => onStartEvaluation(item)}
                                            disabled={item.periodStatus !== 'Activo'}
                                            className={`text-xs font-semibold px-4 py-1.5 rounded shadow-sm w-full sm:w-auto ${item.periodStatus !== 'Activo' ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-[#0078D4] hover:bg-[#106EBE] text-white'}`}
                                        >
                                            {item.periodStatus !== 'Activo' ? 'Cerrado' : 'Evaluar'}
                                        </button>
                                    ) : (
                                        <button onClick={() => onViewEvaluation(item)} className="bg-[#F3F2F1] hover:bg-[#E1DFDD] border border-[#E1DFDD] text-[#242424] text-xs font-semibold px-4 py-1.5 rounded shadow-sm w-full sm:w-auto">
                                            Ver
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};
