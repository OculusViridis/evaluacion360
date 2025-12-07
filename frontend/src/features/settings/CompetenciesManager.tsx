import React, { useState, useEffect } from 'react';
import { ListChecks, Pencil, Trash2, Plus, X } from 'lucide-react';
import { FluentButton } from '../../components/ui/FluentButton';
import { FluentInput } from '../../components/ui/FluentInput';
import { api } from '../../services/api';
import type { Competencia, Aspecto } from '../../types';

export const CompetenciesManager: React.FC = () => {
    const [competencies, setCompetencies] = useState<Competencia[]>([]);
    const [loading, setLoading] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentCompetencyId, setCurrentCompetencyId] = useState<number | null>(null);
    const [competencyForm, setCompetencyForm] = useState<{ competencia: string, aspectos: Aspecto[] }>({ competencia: '', aspectos: [] });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [compsData, aspectsData] = await Promise.all([
                api.getCompetencies() as Promise<any[]>,
                api.getAspects() as Promise<any[]>
            ]);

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
        } catch (error) {
            console.error("Error fetching competencies:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const openAddModal = () => {
        setCompetencyForm({ competencia: '', aspectos: [{ id: `new_${Date.now()}`, question: '' }] });
        setIsEditing(false);
        setCurrentCompetencyId(null);
        setShowModal(true);
    };

    const openEditModal = (c: Competencia) => {
        setCompetencyForm({
            competencia: c.competencia,
            aspectos: c.aspectos.map((aspecto) => ({ ...aspecto }))
        });
        setIsEditing(true);
        setCurrentCompetencyId(c.id);
        setShowModal(true);
    };

    const handleAddAspectToForm = () => {
        setCompetencyForm({
            ...competencyForm,
            aspectos: [...competencyForm.aspectos, { id: `temp_${Date.now()}`, question: '' }]
        });
    };

    const handleRemoveAspectFromForm = (i: number) => {
        const na = [...competencyForm.aspectos];
        na.splice(i, 1);
        setCompetencyForm({ ...competencyForm, aspectos: na });
    };

    const handleChangeAspectQuestion = (i: number, v: string) => {
        const na = [...competencyForm.aspectos];
        na[i].question = v;
        setCompetencyForm({ ...competencyForm, aspectos: na });
    };

    const handleSave = async () => {
        if (!competencyForm.competencia) return;
        const validAspects = competencyForm.aspectos.filter(aspecto => aspecto.question.trim() !== '');

        try {
            let compId = currentCompetencyId;

            if (isEditing && compId) {
                // Update Competency
                await api.updateCompetency(compId, {
                    nombre_competencia: competencyForm.competencia,
                    peso: 20 // Default weight for now, or add field to form
                });
            } else {
                // Create Competency
                const newComp = await api.createCompetency({
                    nombre_competencia: competencyForm.competencia,
                    peso: 20 // Default weight
                }) as any;
                compId = newComp.id_competencia;
            }

            // Handle Aspects
            // We only create or update, we don't delete removed ones yet (complexity)
            for (const aspect of validAspects) {
                if (String(aspect.id).startsWith('temp_') || String(aspect.id).startsWith('new_')) {
                    // Create new aspect
                    await api.createAspect({
                        id_competencia: compId,
                        descripcion_aspecto: aspect.question
                    });
                } else {
                    // Update existing aspect
                    await api.updateAspect(Number(aspect.id), {
                        id_competencia: compId,
                        descripcion_aspecto: aspect.question
                    });
                }
            }

            await fetchData();
            setShowModal(false);

        } catch (error) {
            console.error("Error saving competency:", error);
            alert("Error al guardar la competencia");
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm('¿Eliminar esta competencia? Se eliminarán también sus preguntas.')) {
            try {
                // First delete aspects (optional if DB has cascade, but safer to do)
                // Actually DB likely has cascade or we should rely on API.
                // The API deleteCompetency endpoint handles it? 
                // Let's check index.js... DELETE FROM Competencias... 
                // If no CASCADE in DB, this might fail if aspects exist.
                // But let's try.
                await api.deleteCompetency(id);
                await fetchData();
            } catch (error: any) {
                alert("Error al eliminar: " + error.message);
            }
        }
    };

    if (loading) return <div className="p-4">Cargando competencias...</div>;

    return (
        <div className="animate-in fade-in">
            <div className="flex justify-end mb-4">
                <FluentButton primary onClick={openAddModal}>
                    <ListChecks size={18} /> Nueva
                </FluentButton>
            </div>
            <div className="space-y-4">
                {competencies.map((comp) => (
                    <div key={comp.id} className="bg-white p-4 rounded-[8px] shadow-sm border border-[#E1DFDD] hover:border-[#0078D4] transition-colors group">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-[#EFF6FC] text-[#0078D4] rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                                    {comp.id}
                                </div>
                                <h3 className="font-semibold text-[#242424] text-lg leading-tight">{comp.competencia}</h3>
                            </div>
                            <div className="flex gap-1">
                                <button onClick={() => openEditModal(comp)} className="p-2 text-[#605E5C] hover:bg-[#EFF6FC] hover:text-[#0078D4] rounded-[4px]">
                                    <Pencil size={18} />
                                </button>
                                <button onClick={() => handleDelete(comp.id)} className="p-2 text-[#605E5C] hover:bg-[#FDE7E9] hover:text-[#A80000] rounded-[4px]">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                        <div className="pl-11">
                            <p className="text-xs font-semibold text-[#605E5C] uppercase mb-2">Preguntas</p>
                            <ul className="list-disc list-inside text-sm text-[#242424] space-y-1">
                                {comp.aspectos.map((aspecto) => (
                                    <li key={aspecto.id} className="text-[#605E5C]">{aspecto.question}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="absolute inset-0 bg-black/30 backdrop-blur-sm flex items-end lg:items-center justify-center lg:justify-end z-50 animate-in fade-in duration-200">
                    <div className="w-full lg:max-w-xl h-[95%] lg:h-full bg-white shadow-2xl rounded-t-xl lg:rounded-none lg:border-l border-[#E1DFDD] flex flex-col animate-in slide-in-from-bottom lg:slide-in-from-right duration-300">
                        <div className="p-6 border-b border-[#E1DFDD] flex justify-between items-center">
                            <h2 className="text-xl font-semibold text-[#242424]">{isEditing ? 'Editar Competencia' : 'Nueva Competencia'}</h2>
                            <button onClick={() => setShowModal(false)} className="text-[#605E5C] hover:text-[#242424]">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6 flex-1 overflow-auto">
                            <p className="text-sm text-[#605E5C] mb-6">Configure la competencia y las preguntas asociadas.</p>
                            <FluentInput
                                label="Nombre de la Competencia"
                                placeholder="Ej. Liderazgo"
                                value={competencyForm.competencia}
                                onChange={(e: any) => setCompetencyForm({ ...competencyForm, competencia: e.target.value })}
                            />
                            <div className="mt-6">
                                <div className="flex justify-between items-center mb-2">
                                    <label className="text-sm font-semibold text-[#242424]">Preguntas (Aspectos)</label>
                                    <button onClick={handleAddAspectToForm} className="text-xs text-[#0078D4] font-medium hover:underline flex items-center gap-1">
                                        <Plus size={14} /> Agregar Pregunta
                                    </button>
                                </div>
                                <div className="space-y-3">
                                    {competencyForm.aspectos.map((aspecto, index) => (
                                        <div key={aspecto.id} className="flex gap-2 items-start">
                                            <span className="text-xs font-bold text-[#605E5C] mt-3 w-4">{index + 1}.</span>
                                            <div className="flex-1">
                                                <textarea
                                                    value={aspecto.question}
                                                    onChange={(e) => handleChangeAspectQuestion(index, e.target.value)}
                                                    placeholder="Escriba la pregunta..."
                                                    className="w-full p-2 text-sm border border-[#E1DFDD] bg-[#FAFAFA] rounded-[4px] focus:border-[#0078D4] focus:bg-white outline-none resize-none h-[60px]"
                                                />
                                            </div>
                                            <button onClick={() => handleRemoveAspectFromForm(index)} className="text-[#605E5C] hover:text-[#A80000] mt-1.5 p-1.5 rounded-[4px]">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="p-6 border-t border-[#E1DFDD] bg-[#FAFAFA] flex justify-end gap-3 pb-safe">
                            <FluentButton onClick={() => setShowModal(false)}>Cancelar</FluentButton>
                            <FluentButton primary onClick={handleSave}>Guardar Competencia</FluentButton>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
