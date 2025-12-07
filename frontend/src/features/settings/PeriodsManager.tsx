import React, { useState, useEffect } from 'react';
import { CalendarRange, CalendarDays, Pencil, X } from 'lucide-react';
import { FluentButton } from '../../components/ui/FluentButton';
import { FluentInput } from '../../components/ui/FluentInput';
import { api } from '../../services/api';
import type { Period } from '../../types';

interface ApiPeriod {
    id_periodo: number;
    nombre_periodo: string;
    fecha_apertura: string;
    fecha_culminacion: string;
    estado: string;
}

export const PeriodsManager: React.FC = () => {
    const [periods, setPeriods] = useState<Period[]>([]);
    const [loading, setLoading] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentPeriodId, setCurrentPeriodId] = useState<number | null>(null);
    const [periodForm, setPeriodForm] = useState({ name: '', startDate: '', endDate: '', status: 'Active' });

    const fetchPeriods = async () => {
        setLoading(true);
        try {
            const data = await api.getPeriods() as ApiPeriod[];
            // Map backend fields to frontend types if necessary
            // Backend: nombre_periodo, fecha_apertura, fecha_culminacion
            const mappedPeriods = data.map((p) => ({
                id: p.id_periodo,
                name: p.nombre_periodo,
                startDate: p.fecha_apertura.split('T')[0],
                endDate: p.fecha_culminacion.split('T')[0],
                status: p.estado === 'Activo' ? 'Active' : (p.estado === 'Cerrado' ? 'Closed' : 'Scheduled')
            }));
            setPeriods(mappedPeriods as Period[]);
        } catch (error) {
            console.error("Error fetching periods:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPeriods();
    }, []);

    const openAddModal = () => {
        setPeriodForm({ name: '', startDate: '', endDate: '', status: 'Active' });
        setIsEditing(false);
        setCurrentPeriodId(null);
        setShowModal(true);
    };

    const openEditModal = (p: Period) => {
        setPeriodForm({
            name: p.name,
            startDate: p.startDate,
            endDate: p.endDate,
            status: p.status as any
        });
        setIsEditing(true);
        setCurrentPeriodId(p.id);
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!periodForm.name || !periodForm.startDate) return;

        try {
            const payload = {
                nombre_periodo: periodForm.name,
                fecha_apertura: periodForm.startDate,
                fecha_culminacion: periodForm.endDate,
                estado: periodForm.status === 'Active' ? 'Activo' : (periodForm.status === 'Closed' ? 'Cerrado' : 'Programado')
            };

            if (isEditing && currentPeriodId) {
                await api.updatePeriod(currentPeriodId, payload);
            } else {
                await api.createPeriod(payload);
            }
            await fetchPeriods();
            setShowModal(false);
        } catch (error) {
            console.error("Error saving period:", error);
            alert("Error al guardar el periodo");
        }
    };

    if (loading) return <div className="p-4">Cargando periodos...</div>;

    return (
        <div className="animate-in fade-in">
            <div className="flex justify-end mb-4">
                <FluentButton primary onClick={openAddModal}>
                    <CalendarRange size={18} /> Nuevo
                </FluentButton>
            </div>
            <div className="bg-white rounded-[8px] shadow-sm border border-[#E1DFDD] overflow-hidden">
                <div className="divide-y divide-[#E1DFDD]">
                    {periods.map((period) => (
                        <div key={period.id} className="p-4 hover:bg-[#F3F2F1] transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-[#EFF6FC] rounded text-[#0078D4]">
                                        <CalendarDays size={20} />
                                    </div>
                                    <div>
                                        <span className="block text-sm font-semibold text-[#242424]">{period.name}</span>
                                        <span className={`text-xs font-medium ${period.status === 'Active' ? 'text-[#107C10]' : 'text-[#605E5C]'}`}>
                                            {period.status === 'Active' ? 'Activo' : 'Cerrado'}
                                        </span>
                                    </div>
                                </div>
                                <button onClick={() => openEditModal(period)} className="p-2 text-[#605E5C] hover:bg-[#EFF6FC] hover:text-[#0078D4] rounded-[4px]">
                                    <Pencil size={18} />
                                </button>
                            </div>
                            <div className="flex justify-between text-xs text-[#605E5C] pl-12">
                                <span>Inicio: {period.startDate}</span>
                                <span>Fin: {period.endDate}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {showModal && (
                <div className="absolute inset-0 bg-black/30 backdrop-blur-sm flex items-end lg:items-center justify-center lg:justify-end z-50 animate-in fade-in duration-200">
                    <div className="w-full lg:max-w-md h-[90%] lg:h-full bg-white shadow-2xl rounded-t-xl lg:rounded-none lg:border-l border-[#E1DFDD] flex flex-col animate-in slide-in-from-bottom lg:slide-in-from-right duration-300">
                        <div className="p-6 border-b border-[#E1DFDD] flex justify-between items-center">
                            <h2 className="text-xl font-semibold text-[#242424]">{isEditing ? 'Editar Periodo' : 'Nuevo Periodo'}</h2>
                            <button onClick={() => setShowModal(false)} className="text-[#605E5C] hover:text-[#242424]">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6 flex-1 overflow-auto">
                            <FluentInput
                                label="Nombre del Periodo"
                                placeholder="Ej. Evaluación Q3 2025"
                                value={periodForm.name}
                                onChange={(e: any) => setPeriodForm({ ...periodForm, name: e.target.value })}
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <FluentInput
                                    label="Fecha Inicio"
                                    type="date"
                                    value={periodForm.startDate}
                                    onChange={(e: any) => setPeriodForm({ ...periodForm, startDate: e.target.value })}
                                />
                                <FluentInput
                                    label="Fecha Fin"
                                    type="date"
                                    value={periodForm.endDate}
                                    onChange={(e: any) => setPeriodForm({ ...periodForm, endDate: e.target.value })}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5 mb-4">
                                <label className="text-sm font-semibold text-[#242424]">Estado</label>
                                <select
                                    value={periodForm.status}
                                    onChange={(e) => setPeriodForm({ ...periodForm, status: e.target.value })}
                                    className="w-full p-2.5 text-sm border-b border-[#8A8886] bg-[#F3F2F1] rounded-t-[4px] focus:border-b-2 focus:border-[#0078D4] focus:bg-white outline-none"
                                >
                                    <option value="Active">Activo</option>
                                    <option value="Closed">Cerrado</option>
                                    <option value="Scheduled">Programado</option>
                                </select>
                            </div>
                        </div>
                        <div className="p-6 border-t border-[#E1DFDD] bg-[#FAFAFA] flex justify-end gap-3 pb-safe">
                            <FluentButton onClick={() => setShowModal(false)}>Cancelar</FluentButton>
                            <FluentButton primary onClick={handleSave}>Guardar Periodo</FluentButton>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
