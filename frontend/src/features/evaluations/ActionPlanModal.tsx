import React, { useState, useEffect } from 'react';
import { X, Lightbulb, Target, Plus, Trash2, Lock } from 'lucide-react';
import { FluentButton } from '../../components/ui/FluentButton';
import type { ActionPlan, Competencia, CompetencyPlan, ActionPlanAction } from '../../types';
import { api } from '../../services/api';

interface ActionPlanModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (plan: ActionPlan) => void;
    initialPlan: ActionPlan | null;
    isReadOnly: boolean;
    collaboratorName?: string;
}

export const ActionPlanModal: React.FC<ActionPlanModalProps> = ({
    isOpen,
    onClose,
    onSave,
    initialPlan,
    isReadOnly,
    collaboratorName
}) => {
    const [planForm, setPlanForm] = useState<ActionPlan>({
        strengths: '',
        weaknesses: '',
        competencyPlans: []
    });
    const [competencies, setCompetencies] = useState<Competencia[]>([]);

    useEffect(() => {
        if (initialPlan) {
            setPlanForm(JSON.parse(JSON.stringify(initialPlan)));
        } else {
            setPlanForm({ strengths: '', weaknesses: '', competencyPlans: [] });
        }
    }, [initialPlan]);

    useEffect(() => {
        const fetchCompetencies = async () => {
            try {
                const [compsData, aspectsData] = await Promise.all([
                    api.getCompetencies(),
                    api.getAspects()
                ]) as [any[], any[]];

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
            } catch (error) {
                console.error("Error fetching competencies:", error);
            }
        };
        fetchCompetencies();
    }, []);

    if (!isOpen) return null;

    const handleAddCompetencyPlan = () => {
        setPlanForm({
            ...planForm,
            competencyPlans: [
                ...planForm.competencyPlans,
                { id: Date.now(), competencyName: '', objective: '', successIndicator: '', actions: [] }
            ]
        });
    };

    const handleRemoveCompetencyPlan = (index: number) => {
        const newPlans = [...planForm.competencyPlans];
        newPlans.splice(index, 1);
        setPlanForm({ ...planForm, competencyPlans: newPlans });
    };

    const handleChangeCompetencyPlan = (index: number, field: keyof CompetencyPlan, value: any) => {
        const newPlans = [...planForm.competencyPlans];
        (newPlans[index] as any)[field] = value;
        setPlanForm({ ...planForm, competencyPlans: newPlans });
    };

    const handleAddActionToPlan = (planIndex: number) => {
        const newPlans = [...planForm.competencyPlans];
        newPlans[planIndex].actions.push({
            id: Date.now(),
            aspecto: '',
            action: '',
            actionType: '',
            status: 'Sin Iniciar',
            deadline: '',
            observations: ''
        });
        setPlanForm({ ...planForm, competencyPlans: newPlans });
    };

    const handleRemoveActionFromPlan = (planIndex: number, actionIndex: number) => {
        const newPlans = [...planForm.competencyPlans];
        newPlans[planIndex].actions.splice(actionIndex, 1);
        setPlanForm({ ...planForm, competencyPlans: newPlans });
    };

    const handleChangeActionInPlan = (planIndex: number, actionIndex: number, field: keyof ActionPlanAction, value: any) => {
        const newPlans = [...planForm.competencyPlans];
        (newPlans[planIndex].actions[actionIndex] as any)[field] = value;
        setPlanForm({ ...planForm, competencyPlans: newPlans });
    };

    return (
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm flex items-end lg:items-center justify-center lg:justify-end z-50 animate-in fade-in duration-200">
            <div className="w-full lg:max-w-2xl h-[95%] lg:h-full bg-white shadow-2xl rounded-t-xl lg:rounded-none lg:border-l border-[#E1DFDD] flex flex-col animate-in slide-in-from-bottom lg:slide-in-from-right duration-300">
                <div className="p-6 border-b border-[#E1DFDD] flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-semibold text-[#242424]">Plan de Acción</h2>
                        <p className="text-sm text-[#605E5C] flex items-center gap-2">
                            {collaboratorName}
                            {isReadOnly && <span className="bg-[#F3F2F1] text-[#605E5C] text-[10px] px-2 py-0.5 rounded flex items-center gap-1"><Lock size={10} /> Solo Lectura</span>}
                        </p>
                    </div>
                    <button onClick={onClose} className="text-[#605E5C] hover:text-[#242424]">
                        <X size={24} />
                    </button>
                </div>
                <div className="p-6 flex-1 overflow-auto space-y-8">
                    {/* 1. Análisis Inicial */}
                    <div className="bg-[#F3F2F1] p-4 rounded-[8px]">
                        <h3 className="font-bold text-[#0078D4] mb-4 flex items-center gap-2 text-sm uppercase tracking-wide">
                            <Lightbulb size={16} /> 1. Análisis de Resultados
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-[#605E5C] mb-1 block">Fortalezas</label>
                                <textarea
                                    disabled={isReadOnly}
                                    className={`w-full p-2 text-sm border border-[#E1DFDD] rounded-[4px] outline-none h-20 resize-none ${isReadOnly ? 'bg-[#E1DFDD] text-[#605E5C]' : 'bg-white focus:border-[#0078D4]'}`}
                                    value={planForm.strengths}
                                    onChange={(e) => setPlanForm({ ...planForm, strengths: e.target.value })}
                                ></textarea>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-[#605E5C] mb-1 block">Áreas de Oportunidad</label>
                                <textarea
                                    disabled={isReadOnly}
                                    className={`w-full p-2 text-sm border border-[#E1DFDD] rounded-[4px] outline-none h-20 resize-none ${isReadOnly ? 'bg-[#E1DFDD] text-[#605E5C]' : 'bg-white focus:border-[#0078D4]'}`}
                                    value={planForm.weaknesses}
                                    onChange={(e) => setPlanForm({ ...planForm, weaknesses: e.target.value })}
                                ></textarea>
                            </div>
                        </div>
                    </div>
                    {/* 2. Planes por Competencia */}
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-[#0078D4] flex items-center gap-2 text-sm uppercase tracking-wide">
                                <Target size={16} /> 2. Planes Específicos
                            </h3>
                            {!isReadOnly && (
                                <button onClick={handleAddCompetencyPlan} className="text-xs bg-[#0078D4] text-white px-3 py-1.5 rounded-[4px] hover:bg-[#106EBE] flex items-center gap-1 transition-colors">
                                    <Plus size={14} /> Agregar Competencia
                                </button>
                            )}
                        </div>
                        <div className="space-y-6">
                            {planForm.competencyPlans.map((plan, planIndex) => (
                                <div key={plan.id} className="border border-[#E1DFDD] rounded-[8px] overflow-hidden shadow-sm">
                                    <div className="bg-[#FAFAFA] p-4 border-b border-[#E1DFDD] flex justify-between items-start">
                                        <div className="w-full pr-4">
                                            <div className="flex flex-col gap-1.5 mb-3">
                                                <label className="text-[10px] font-bold text-[#605E5C] uppercase">Competencia a Trabajar</label>
                                                <select
                                                    disabled={isReadOnly}
                                                    className={`w-full p-2 text-sm border border-[#E1DFDD] rounded-[4px] outline-none font-semibold ${isReadOnly ? 'bg-[#F3F2F1]' : 'bg-white focus:border-[#0078D4]'}`}
                                                    value={plan.competencyName}
                                                    onChange={(e) => handleChangeCompetencyPlan(planIndex, 'competencyName', e.target.value)}
                                                >
                                                    <option value="">Seleccione Competencia...</option>
                                                    {competencies.map(c => (
                                                        <option key={c.id} value={c.competencia}>{c.competencia}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="flex flex-col gap-1">
                                                    <label className="text-[10px] font-bold text-[#605E5C] uppercase">Objetivo</label>
                                                    <input
                                                        type="text"
                                                        disabled={isReadOnly}
                                                        className={`w-full p-2 text-sm border-b border-[#E1DFDD] outline-none ${isReadOnly ? 'bg-transparent text-[#605E5C]' : 'bg-transparent focus:border-[#0078D4]'}`}
                                                        placeholder="¿Qué se quiere lograr?"
                                                        value={plan.objective}
                                                        onChange={(e) => handleChangeCompetencyPlan(planIndex, 'objective', e.target.value)}
                                                    />
                                                </div>
                                                <div className="flex flex-col gap-1">
                                                    <label className="text-[10px] font-bold text-[#605E5C] uppercase">Indicador de Éxito</label>
                                                    <input
                                                        type="text"
                                                        disabled={isReadOnly}
                                                        className={`w-full p-2 text-sm border-b border-[#E1DFDD] outline-none ${isReadOnly ? 'bg-transparent text-[#605E5C]' : 'bg-transparent focus:border-[#0078D4]'}`}
                                                        placeholder="¿Cómo se medirá?"
                                                        value={plan.successIndicator}
                                                        onChange={(e) => handleChangeCompetencyPlan(planIndex, 'successIndicator', e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        {!isReadOnly && (
                                            <button onClick={() => handleRemoveCompetencyPlan(planIndex)} className="text-[#A80000] p-1.5 hover:bg-[#FDE7E9] rounded">
                                                <Trash2 size={18} />
                                            </button>
                                        )}
                                    </div>
                                    <div className="p-4">
                                        <div className="flex justify-between items-center mb-2">
                                            <h5 className="text-xs font-bold text-[#242424] uppercase">Acciones Definidas</h5>
                                            {!isReadOnly && (
                                                <button onClick={() => handleAddActionToPlan(planIndex)} className="text-[10px] text-[#0078D4] font-bold hover:underline flex items-center gap-1">
                                                    <Plus size={12} /> Agregar Acción
                                                </button>
                                            )}
                                        </div>
                                        <div className="space-y-4">
                                            {plan.actions.map((action, actionIndex) => {
                                                const selectedCompData = competencies.find(c => c.competencia === plan.competencyName);
                                                const availableAspects = selectedCompData ? selectedCompData.aspectos : [];
                                                return (
                                                    <div key={action.id} className="bg-[#F8F9FA] p-3 rounded-[4px] border border-[#E1DFDD] text-sm">
                                                        <div className="flex justify-between mb-2">
                                                            <span className="text-[10px] font-bold text-[#0078D4] bg-[#EFF6FC] px-2 py-0.5 rounded">Acción #{actionIndex + 1}</span>
                                                            {!isReadOnly && (
                                                                <button onClick={() => handleRemoveActionFromPlan(planIndex, actionIndex)} className="text-[#605E5C] hover:text-[#A80000]">
                                                                    <X size={14} />
                                                                </button>
                                                            )}
                                                        </div>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                                            <div className="flex flex-col gap-1">
                                                                <label className="text-[10px] text-[#605E5C] font-bold">Aspecto a Mejorar</label>
                                                                <select
                                                                    disabled={isReadOnly}
                                                                    className={`w-full p-1.5 border border-[#E1DFDD] rounded text-xs ${isReadOnly ? 'bg-[#F3F2F1]' : 'bg-white'}`}
                                                                    value={action.aspecto}
                                                                    onChange={(e) => handleChangeActionInPlan(planIndex, actionIndex, 'aspecto', e.target.value)}
                                                                >
                                                                    <option value="">Seleccione aspecto...</option>
                                                                    {availableAspects.map(aspecto => (
                                                                        <option key={aspecto.id} value={aspecto.question}>{aspecto.question}</option>
                                                                    ))}
                                                                </select>
                                                            </div>
                                                            <div className="flex flex-col gap-1">
                                                                <label className="text-[10px] text-[#605E5C] font-bold">Acción Concreta</label>
                                                                <input
                                                                    type="text"
                                                                    disabled={isReadOnly}
                                                                    className={`w-full p-1.5 border border-[#E1DFDD] rounded text-xs ${isReadOnly ? 'bg-[#F3F2F1]' : 'bg-white'}`}
                                                                    placeholder="Descripción"
                                                                    value={action.action}
                                                                    onChange={(e) => handleChangeActionInPlan(planIndex, actionIndex, 'action', e.target.value)}
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                                                            <div>
                                                                <label className="text-[10px] text-[#605E5C] font-bold">Tipo</label>
                                                                <input
                                                                    type="text"
                                                                    disabled={isReadOnly}
                                                                    className={`w-full p-1.5 border border-[#E1DFDD] rounded text-xs ${isReadOnly ? 'bg-[#F3F2F1]' : 'bg-white'}`}
                                                                    placeholder="Ej. Curso"
                                                                    value={action.actionType}
                                                                    onChange={(e) => handleChangeActionInPlan(planIndex, actionIndex, 'actionType', e.target.value)}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-[10px] text-[#605E5C] font-bold">Fecha Límite</label>
                                                                <input
                                                                    type="date"
                                                                    disabled={isReadOnly}
                                                                    className={`w-full p-1.5 border border-[#E1DFDD] rounded text-xs ${isReadOnly ? 'bg-[#F3F2F1]' : 'bg-white'}`}
                                                                    value={action.deadline}
                                                                    onChange={(e) => handleChangeActionInPlan(planIndex, actionIndex, 'deadline', e.target.value)}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-[10px] text-[#605E5C] font-bold">Estado</label>
                                                                <select
                                                                    disabled={isReadOnly}
                                                                    className={`w-full p-1.5 border border-[#E1DFDD] rounded text-xs ${isReadOnly ? 'bg-[#F3F2F1]' : 'bg-white'}`}
                                                                    value={action.status}
                                                                    onChange={(e) => handleChangeActionInPlan(planIndex, actionIndex, 'status', e.target.value)}
                                                                >
                                                                    <option value="Sin Iniciar">Sin Iniciar</option>
                                                                    <option value="En Proceso">En Proceso</option>
                                                                    <option value="Finalizado">Finalizado</option>
                                                                </select>
                                                            </div>
                                                            <div>
                                                                <label className="text-[10px] text-[#605E5C] font-bold">Observaciones</label>
                                                                <input
                                                                    type="text"
                                                                    disabled={isReadOnly}
                                                                    className={`w-full p-1.5 border border-[#E1DFDD] rounded text-xs ${isReadOnly ? 'bg-[#F3F2F1]' : 'bg-white'}`}
                                                                    placeholder="Notas..."
                                                                    value={action.observations}
                                                                    onChange={(e) => handleChangeActionInPlan(planIndex, actionIndex, 'observations', e.target.value)}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                            {plan.actions.length === 0 && (
                                                <div className="text-center py-4 text-xs text-[#605E5C] italic border-2 border-dashed border-[#E1DFDD] rounded">
                                                    No hay acciones registradas para esta competencia.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {planForm.competencyPlans.length === 0 && (
                                <div className="text-center py-8 text-sm text-[#605E5C]">
                                    {isReadOnly ? 'No se han definido planes específicos.' : 'Comience agregando una competencia para estructurar el plan.'}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <div className="p-6 border-t border-[#E1DFDD] bg-[#FAFAFA] flex justify-end gap-3 pb-safe">
                    {isReadOnly ? (
                        <FluentButton onClick={onClose}>Cerrar</FluentButton>
                    ) : (
                        <>
                            <FluentButton onClick={onClose}>Cancelar</FluentButton>
                            <FluentButton primary onClick={() => onSave(planForm)}>Guardar Plan</FluentButton>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
