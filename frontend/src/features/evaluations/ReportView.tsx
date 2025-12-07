import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { EvaluationForm } from './EvaluationForm';
import { ActionPlanModal } from './ActionPlanModal';
import { api } from '../../services/api';
import type { TeamEvaluation } from '../../types';

interface ReportViewProps {
    initialEvaluation: any | null;
}

export const ReportView: React.FC<ReportViewProps> = ({ initialEvaluation }) => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [evaluation, setEvaluation] = useState<any | null>(initialEvaluation);
    const [loading, setLoading] = useState(!initialEvaluation);
    const [showActionPlanModal, setShowActionPlanModal] = useState(false);

    // Update state if prop changes (e.g. navigation from list)
    useEffect(() => {
        if (initialEvaluation) {
            setEvaluation(initialEvaluation);
            setLoading(false);
        }
    }, [initialEvaluation]);

    useEffect(() => {
        // If we have evaluation data, don't fetch
        if (evaluation) {
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            if (!id) return;
            setLoading(true);
            try {
                // 1. Get Periods to find active one
                const periods = await api.getPeriods() as any[];
                const targetPeriod = periods.find((p: any) => p.estado === 'Activo') || periods[periods.length - 1];

                if (!targetPeriod) {
                    alert("No se encontraron periodos activos.");
                    navigate('/team_evaluations');
                    return;
                }

                // 2. Get Report Data
                const report = await api.getReport(Number(id), targetPeriod.id_periodo) as any;

                // 3. Get User Info (Name)
                const users = await api.getSimpleUsers() as any[];
                const user = users.find((u: any) => u.id_usuario === Number(id));

                // 4. Construct TeamEvaluation object
                const radar = report.graficos_radar || {};

                const mapBreakdown = (rel: string) => {
                    // Explicit mapping based on DB keys: Autoevaluacion, Jefe, Par, Subalterno
                    let data = [];

                    if (rel === 'Autoevaluación') data = radar['Autoevaluacion'] || radar['Autoevaluación'] || radar['AutoEvaluacion'];
                    else if (rel === 'Jefe Inmediato') data = radar['Jefe'] || radar['JefeInmediato'];
                    else if (rel === 'Subalterno') data = radar['Subalterno'] || radar['Subordinado'];
                    else if (rel === 'Pares') data = radar['Par'] || radar['Pares'];
                    else data = radar[rel];

                    return (data || []).map((item: any) => ({
                        label: item.competencia,
                        score: Number(item.puntaje_promedio) || 0
                    }));
                };

                const constructedEval: TeamEvaluation = {
                    id: Number(id),
                    name: user ? user.nombre_completo : 'Usuario',
                    role: 'N/A',
                    period: targetPeriod.nombre_periodo,
                    periodId: targetPeriod.id_periodo,
                    status: 'Completed',
                    averageScore: report.resultado_global / 20,
                    percentage: report.resultado_global,
                    responses: {},
                    breakdown: {
                        self: mapBreakdown('Autoevaluación'),
                        boss: mapBreakdown('Jefe Inmediato'),
                        subs: mapBreakdown('Subalterno'),
                        peers: mapBreakdown('Pares')
                    },
                    actionPlan: null
                };

                // 5. Get Action Plan
                try {
                    const plan = await api.getActionPlan(Number(id), targetPeriod.id_periodo);
                    constructedEval.actionPlan = plan as any;
                } catch (e) {
                    // Ignore if no plan
                }

                setEvaluation(constructedEval);

            } catch (error) {
                console.error("Error fetching report:", error);
                // Don't alert immediately, maybe just show error state
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, evaluation, navigate]);

    if (loading) return <div className="p-8 text-center animate-pulse">Cargando reporte...</div>;

    if (!evaluation) {
        return (
            <div className="p-8 text-center">
                <p className="text-red-500 mb-4">No se pudo cargar el reporte o no existe.</p>
                <button onClick={() => navigate('/team_evaluations')} className="text-blue-600 hover:underline">
                    Volver a la lista
                </button>
            </div>
        );
    }

    return (
        <>
            <EvaluationForm
                evaluation={evaluation}
                isReportMode={true}
                isReadOnly={true}
                onBack={() => navigate('/team_evaluations')}
                onOpenActionPlan={() => setShowActionPlanModal(true)}
            />
            {showActionPlanModal && (
                <ActionPlanModal
                    isOpen={showActionPlanModal}
                    onClose={() => setShowActionPlanModal(false)}
                    onSave={async (plan) => {
                        try {
                            if (!evaluation.periodId) {
                                alert("Error: No se identificó el periodo.");
                                return;
                            }
                            await api.saveActionPlan({
                                id_colaborador: evaluation.id,
                                id_periodo: evaluation.periodId,
                                fortalezas: plan.strengths,
                                areas_oportunidad: plan.weaknesses,
                                planes_competencia: plan.competencyPlans
                            });
                            alert("Plan de acción guardado.");
                            setShowActionPlanModal(false);

                            // Update local state to reflect changes
                            setEvaluation({
                                ...evaluation,
                                actionPlan: {
                                    strengths: plan.strengths,
                                    weaknesses: plan.weaknesses,
                                    competencyPlans: plan.competencyPlans
                                }
                            });
                        } catch (e) {
                            console.error(e);
                            alert("Error al guardar plan.");
                        }
                    }}
                    initialPlan={evaluation.actionPlan}
                    isReadOnly={false}
                    collaboratorName={evaluation.name}
                />
            )}
        </>
    );
};
