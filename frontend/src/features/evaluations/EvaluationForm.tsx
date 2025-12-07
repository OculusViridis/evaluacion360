import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, ClipboardCheck, Send } from 'lucide-react';
import { FluentButton } from '../../components/ui/FluentButton';
import { FluentCard } from '../../components/ui/FluentCard';
import { SimpleBarChart } from '../../components/ui/SimpleBarChart';
import { RatingScale } from '../../components/ui/RatingScale';
import type { Competencia, TeamEvaluation, MyEvaluation } from '../../types';
import { api } from '../../services/api';

interface EvaluationFormProps {
    evaluation: TeamEvaluation | MyEvaluation;
    isReportMode: boolean;
    isReadOnly: boolean;
    onBack: () => void;
    onOpenActionPlan?: () => void;
}

export const EvaluationForm: React.FC<EvaluationFormProps> = ({
    evaluation,
    isReportMode,
    isReadOnly,
    onBack,
    onOpenActionPlan
}) => {
    const [competencies, setCompetencies] = useState<Competencia[]>([]);
    const [formResponses, setFormResponses] = useState<Record<string, number>>({});
    const [finalScore, setFinalScore] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                // Fetch Competencies and Aspects
                const [compsData, aspectsData] = await Promise.all([
                    api.getCompetencies(),
                    api.getAspects()
                ]) as [any[], any[]];

                // Combine them
                const combined: Competencia[] = compsData.map((c: any) => {
                    const relatedAspects = aspectsData
                        .filter((a: any) => a.id_competencia === c.id_competencia)
                        .map((a: any) => ({
                            id: a.id_aspecto,
                            question: a.descripcion_aspecto
                        }));

                    return {
                        id: c.id_competencia,
                        competencia: c.nombre_competencia,
                        aspectos: relatedAspects
                    };
                });
                setCompetencies(combined);

                if (isReportMode) {
                    // Fetch periods to find period ID
                    const periods = await api.getPeriods() as any[];
                    const period = periods.find((p: any) => p.nombre_periodo === (evaluation as any).period);

                    if (period) {
                        const report = await api.getReport(evaluation.id, period.id_periodo) as any;
                        const newResponses: Record<string, number> = {};

                        // Map report results to formResponses by matching text
                        report.resultados_por_competencia.forEach((rc: any) => {
                            (rc.aspectos_evaluados || []).forEach((ra: any) => {
                                // Find aspect ID by text
                                for (const comp of combined) {
                                    const aspect = comp.aspectos.find(a => a.question === ra.descripcion);
                                    if (aspect) {
                                        newResponses[aspect.id] = ra.puntaje_promedio;
                                        break;
                                    }
                                }
                            });
                        });
                        setFormResponses(newResponses);
                    }
                } else if (isReadOnly && !isReportMode) {
                    // Fetch specific evaluation results
                    try {
                        const results = await api.getEvaluationResults(evaluation.id) as any;
                        if (results) {
                            const newResponses: Record<string, number> = {};
                            if (results.respuestas) {
                                results.respuestas.forEach((r: any) => {
                                    newResponses[r.id_aspecto] = r.puntaje;
                                });
                            }
                            setFormResponses(newResponses);
                            if (results.resultado_final !== undefined) {
                                setFinalScore(results.resultado_final);
                            }
                        }
                    } catch (e) {
                        console.error("Error fetching evaluation results:", e);
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [isReportMode, isReadOnly, evaluation]);

    const handleResponseChange = (questionId: string, value: number) => {
        if (isReadOnly) return;
        setFormResponses((prev) => ({ ...prev, [questionId]: value }));
    };

    const handleSubmit = async () => {
        try {
            const answers = Object.entries(formResponses).map(([key, value]) => ({
                id_aspecto: Number(key),
                puntaje: value
            }));

            await api.submitEvaluation({
                id_evaluacion_asignada: evaluation.id,
                respuestas: answers
            });
            alert("Evaluación enviada con éxito");
            onBack();
        } catch (error) {
            console.error(error);
            alert("Error al enviar evaluación");
        }
    };

    // Cast evaluation to TeamEvaluation to access breakdown and actionPlan safely if needed
    const teamEval = evaluation as TeamEvaluation;

    // Helper to access properties safely across union types
    const evalAny = evaluation as any;
    const displayName = evalAny.collaborator || evalAny.name;
    const displayRole = evalAny.relation || evalAny.role;

    if (loading) return <div className="p-4">Cargando formulario...</div>;

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <button onClick={onBack} className="flex items-center gap-2 text-[#605E5C] hover:text-[#242424] transition-colors">
                    <ArrowLeft size={18} /> <span className="text-sm font-medium">Volver</span>
                </button>
                {!isReadOnly && (
                    <div className="flex gap-2">
                        <button className="text-[#242424] p-2 rounded hover:bg-[#F3F2F1]" title="Guardar Borrador">
                            <Save size={20} />
                        </button>
                    </div>
                )}
                {isReportMode && (
                    <FluentButton onClick={onOpenActionPlan} primary className="w-full sm:w-auto">
                        <ClipboardCheck size={18} /> {teamEval.actionPlan ? 'Ver Plan de Acción' : 'Crear Plan de Acción'}
                    </FluentButton>
                )}
            </div>

            <div className={`bg-white p-4 lg:p-6 rounded-[8px] shadow-sm border border-[#E1DFDD] mb-6 border-l-[6px] ${isReportMode ? 'border-l-orange-500' : isReadOnly ? 'border-l-[#107C10]' : 'border-l-[#0078D4]'}`}>
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-xl lg:text-2xl font-bold text-[#242424] mb-1">
                            {isReportMode ? 'Informe Consolidado' : isReadOnly ? 'Evaluación Completada' : 'Evaluación'}
                        </h1>
                        <p className="text-[#605E5C] text-sm mb-4">
                            {isReportMode ? 'Promedio de todas las evaluaciones recibidas.' : isReadOnly ? 'Solo lectura' : 'Complete el formulario.'}
                        </p>
                    </div>
                    {(isReportMode || (isReadOnly && (evaluation.percentage || finalScore !== null))) && (
                        <div className="flex flex-col items-end">
                            <span className="text-xs font-bold text-[#605E5C] uppercase">Resultado Final</span>
                            <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-bold text-[#0078D4]">
                                    {evaluation.percentage || finalScore || 0}%
                                </span>
                            </div>
                        </div>
                    )}
                </div>
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 pt-4 border-t border-[#E1DFDD]">
                    <div>
                        <p className="text-xs font-bold text-[#605E5C] uppercase tracking-wider mb-1">Colaborador</p>
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-[#0078D4] text-white text-xs flex items-center justify-center">
                                {displayName?.charAt(0)}
                            </div>
                            <span className="text-sm font-semibold text-[#242424]">
                                {displayName}
                            </span>
                        </div>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-[#605E5C] uppercase tracking-wider mb-1">Rol/Relación</p>
                        <span className="bg-[#F3F2F1] text-[#242424] px-2 py-0.5 rounded text-sm">
                            {displayRole}
                        </span>
                    </div>
                </div>
            </div>

            {isReportMode && teamEval.breakdown && (
                <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-2">
                    <SimpleBarChart title="Autoevaluación" data={teamEval.breakdown.self} colorClass="bg-blue-500" />
                    <SimpleBarChart title="Jefe Inmediato" data={teamEval.breakdown.boss} colorClass="bg-green-600" />
                    <SimpleBarChart title="Subordinados" data={teamEval.breakdown.subs} colorClass="bg-purple-500" />
                    <SimpleBarChart title="Pares" data={teamEval.breakdown.peers} colorClass="bg-orange-500" />
                </div>
            )}

            <div className="space-y-6 pb-24">
                {competencies.map((comp) => (
                    <div key={comp.id} className="bg-white rounded-[8px] shadow-sm border border-[#E1DFDD] overflow-hidden">
                        <div className="bg-[#FAFAFA] px-6 py-4 border-b border-[#E1DFDD]">
                            <h2 className="text-lg font-semibold text-[#0078D4]">{comp.competencia}</h2>
                        </div>
                        <div className="divide-y divide-[#E1DFDD]">
                            {comp.aspectos.map((aspecto) => (
                                <div key={aspecto.id} className="p-4 lg:p-6 hover:bg-[#FEFEFE] transition-colors">
                                    <p className="text-[#242424] font-medium mb-3">{aspecto.question}</p>
                                    <div className="w-full">
                                        <p className="text-xs text-[#605E5C] mb-2 uppercase font-semibold">
                                            {isReportMode ? 'Promedio Obtenido' : 'Frecuencia'}
                                        </p>
                                        <RatingScale
                                            value={formResponses[aspecto.id]}
                                            readOnly={isReadOnly}
                                            isAverageMode={isReportMode}
                                            onChange={(val: number) => handleResponseChange(String(aspecto.id), val)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
                {!isReportMode && (
                    <FluentCard className="bg-white">
                        <h3 className="font-semibold text-[#242424] mb-2">Feedback Adicional</h3>
                        <textarea
                            disabled={isReadOnly}
                            className={`w-full p-3 text-sm border border-[#8A8886] bg-[#F3F2F1] rounded-[4px] focus:border-b-2 focus:border-b-[#0078D4] focus:bg-white outline-none min-h-[100px] ${isReadOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                            placeholder={isReadOnly ? 'Sin comentarios.' : "Comentarios finales..."}
                        ></textarea>
                    </FluentCard>
                )}
                {!isReadOnly && (
                    <div className="flex justify-end pt-4">
                        <FluentButton primary onClick={handleSubmit} className="w-full sm:w-48 py-3">
                            <Send size={18} /> Finalizar
                        </FluentButton>
                    </div>
                )}
            </div>
        </div>
    );
};
