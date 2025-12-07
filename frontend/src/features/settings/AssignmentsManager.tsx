import React, { useState, useEffect } from 'react';
import { Link2, Trash2, X } from 'lucide-react';
import { FluentButton } from '../../components/ui/FluentButton';
import type { Assignment, Employee, Period } from '../../types';
import { api } from '../../services/api';

interface ApiAssignment {
    id: number;
    id_periodo: number;
    nombre_periodo: string;
    id_evaluador: number;
    nombre_evaluador: string;
    id_evaluado: number;
    nombre_evaluado: string;
    tipo_relacion: string;
    estado: string;
}

interface ApiUser {
    id_usuario: number;
    nombre_completo: string;
}

interface ApiPeriod {
    id_periodo: number;
    nombre_periodo: string;
    fecha_apertura: string;
    fecha_culminacion: string;
    estado: string;
}

export const AssignmentsManager: React.FC = () => {
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [periods, setPeriods] = useState<Period[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [showModal, setShowModal] = useState(false);
    const [assignmentForm, setAssignmentForm] = useState({ evaluatorId: '', evaluateeId: '', relation: 'Pares', periodId: '' });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [assignmentsData, usersData, periodsData] = await Promise.all([
                api.getAllAssignments(),
                api.getSimpleUsers(),
                api.getPeriods()
            ]) as [ApiAssignment[], ApiUser[], ApiPeriod[]];

            // Map Assignments
            const mappedAssignments: Assignment[] = assignmentsData.map((a) => ({
                id: a.id,
                evaluatorId: a.id_evaluador,
                evaluateeId: a.id_evaluado,
                relation: a.tipo_relacion as any,
                periodId: a.id_periodo
            }));
            setAssignments(mappedAssignments);

            // Map Employees
            const mappedEmployees: Employee[] = usersData.map((u) => ({
                id: u.id_usuario,
                name: u.nombre_completo,
                email: '', // Not needed for this view
                department: '',
                role: '',
                status: 'Active'
            }));
            setEmployees(mappedEmployees);

            // Map Periods
            const mappedPeriods: Period[] = periodsData.map((p) => ({
                id: p.id_periodo,
                name: p.nombre_periodo,
                startDate: p.fecha_apertura,
                endDate: p.fecha_culminacion,
                status: p.estado === 'Activo' ? 'Active' : 'Closed'
            }));
            setPeriods(mappedPeriods);

        } catch (err) {
            console.error(err);
            setError('Error al cargar datos.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const openAddModal = () => {
        setAssignmentForm({ evaluatorId: '', evaluateeId: '', relation: 'Pares', periodId: '' });
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!assignmentForm.evaluatorId || !assignmentForm.evaluateeId || !assignmentForm.periodId) return;

        try {
            await api.createAssignmentIndividual({
                id_periodo: parseInt(assignmentForm.periodId),
                id_evaluador: parseInt(assignmentForm.evaluatorId),
                id_colaborador: parseInt(assignmentForm.evaluateeId),
                tipo_relacion: assignmentForm.relation
            });
            await fetchData();
            setShowModal(false);
        } catch (err) {
            console.error(err);
            alert('Error al crear asignación');
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm("¿Borrar?")) {
            try {
                await api.deleteAssignment(id);
                setAssignments(assignments.filter(a => a.id !== id));
            } catch (err) {
                console.error(err);
                alert('Error al eliminar');
            }
        }
    };

    if (loading) return <div className="p-4">Cargando asignaciones...</div>;
    if (error) return <div className="p-4 text-red-500">{error}</div>;

    return (
        <div className="animate-in fade-in">
            <div className="flex justify-end mb-4">
                <FluentButton primary onClick={openAddModal}>
                    <Link2 size={18} /> Nueva Asignación
                </FluentButton>
            </div>
            <div className="bg-white rounded-[8px] shadow-sm border border-[#E1DFDD] overflow-hidden">
                <div className="hidden md:grid grid-cols-12 gap-4 p-4 border-b border-[#E1DFDD] bg-[#FAFAFA] text-xs font-semibold text-[#605E5C] uppercase tracking-wider">
                    <div className="col-span-3">Evaluador</div>
                    <div className="col-span-3">Evaluado</div>
                    <div className="col-span-2">Relación</div>
                    <div className="col-span-3">Periodo</div>
                    <div className="col-span-1 text-center">Acción</div>
                </div>
                <div className="divide-y divide-[#E1DFDD]">
                    {assignments.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">No hay asignaciones registradas.</div>
                    ) : (
                        assignments.map((assign) => {
                            const evaluator = employees.find(e => e.id === assign.evaluatorId);
                            const evaluatee = employees.find(e => e.id === assign.evaluateeId);
                            const period = periods.find(p => p.id === assign.periodId);
                            return (
                                <div key={assign.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 p-4 items-center hover:bg-[#F3F2F1] transition-colors text-sm">
                                    <div className="md:col-span-3 font-medium flex items-center gap-2">
                                        <div className="w-6 h-6 bg-[#0078D4] text-white rounded-full flex items-center justify-center text-xs md:hidden">
                                            {evaluator?.name.charAt(0)}
                                        </div>
                                        <span className="md:hidden font-bold text-[#605E5C]">Evaluador: </span>
                                        {evaluator ? evaluator.name : `ID: ${assign.evaluatorId}`}
                                    </div>
                                    <div className="md:col-span-3 flex items-center gap-2">
                                        <span className="md:hidden font-bold text-[#605E5C]">Evaluado: </span>
                                        {evaluatee ? evaluatee.name : `ID: ${assign.evaluateeId}`}
                                    </div>
                                    <div className="md:col-span-2 flex items-center gap-2">
                                        <span className="md:hidden font-bold text-[#605E5C]">Relación: </span>
                                        <span className="bg-[#EFF6FC] text-[#0078D4] px-2 py-0.5 rounded text-xs">{assign.relation}</span>
                                    </div>
                                    <div className="md:col-span-3 text-[#605E5C] flex items-center gap-2">
                                        <span className="md:hidden font-bold">Periodo: </span>
                                        {period ? period.name : `ID: ${assign.periodId}`}
                                    </div>
                                    <div className="md:col-span-1 flex justify-end md:justify-center">
                                        <button onClick={() => handleDelete(assign.id)} className="p-2 text-[#605E5C] hover:bg-[#FDE7E9] hover:text-[#A80000] rounded-[4px]">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {showModal && (
                <div className="absolute inset-0 bg-black/30 backdrop-blur-sm flex items-end lg:items-center justify-center lg:justify-end z-50 animate-in fade-in duration-200">
                    <div className="w-full lg:max-w-md h-[90%] lg:h-full bg-white shadow-2xl rounded-t-xl lg:rounded-none lg:border-l border-[#E1DFDD] flex flex-col animate-in slide-in-from-bottom lg:slide-in-from-right duration-300">
                        <div className="p-6 border-b border-[#E1DFDD] flex justify-between items-center">
                            <h2 className="text-xl font-semibold text-[#242424]">Nueva Asignación</h2>
                            <button onClick={() => setShowModal(false)} className="text-[#605E5C] hover:text-[#242424]">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6 flex-1 overflow-auto">
                            <div className="flex flex-col gap-1.5 mb-4">
                                <label className="text-sm font-semibold text-[#242424]">Evaluador</label>
                                <select
                                    value={assignmentForm.evaluatorId}
                                    onChange={(e) => setAssignmentForm({ ...assignmentForm, evaluatorId: e.target.value })}
                                    className="w-full p-2.5 text-sm border-b border-[#8A8886] bg-[#F3F2F1] rounded-t-[4px] focus:border-b-2 focus:border-[#0078D4] focus:bg-white outline-none"
                                >
                                    <option value="">Seleccione...</option>
                                    {employees.map(emp => (
                                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-col gap-1.5 mb-4">
                                <label className="text-sm font-semibold text-[#242424]">Evaluado</label>
                                <select
                                    value={assignmentForm.evaluateeId}
                                    onChange={(e) => setAssignmentForm({ ...assignmentForm, evaluateeId: e.target.value })}
                                    className="w-full p-2.5 text-sm border-b border-[#8A8886] bg-[#F3F2F1] rounded-t-[4px] focus:border-b-2 focus:border-[#0078D4] focus:bg-white outline-none"
                                >
                                    <option value="">Seleccione...</option>
                                    {employees.map(emp => (
                                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-col gap-1.5 mb-4">
                                <label className="text-sm font-semibold text-[#242424]">Relación</label>
                                <select
                                    value={assignmentForm.relation}
                                    onChange={(e) => setAssignmentForm({ ...assignmentForm, relation: e.target.value })}
                                    className="w-full p-2.5 text-sm border-b border-[#8A8886] bg-[#F3F2F1] rounded-t-[4px] focus:border-b-2 focus:border-[#0078D4] focus:bg-white outline-none"
                                >
                                    <option value="Pares">Pares</option>
                                    <option value="Jefe Inmediato">Jefe Inmediato</option>
                                    <option value="Subalterno">Subalterno</option>
                                    <option value="Autoevaluación">Autoevaluación</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-1.5 mb-4">
                                <label className="text-sm font-semibold text-[#242424]">Periodo</label>
                                <select
                                    value={assignmentForm.periodId}
                                    onChange={(e) => setAssignmentForm({ ...assignmentForm, periodId: e.target.value })}
                                    className="w-full p-2.5 text-sm border-b border-[#8A8886] bg-[#F3F2F1] rounded-t-[4px] focus:border-b-2 focus:border-[#0078D4] focus:bg-white outline-none"
                                >
                                    <option value="">Seleccione...</option>
                                    {periods.filter(p => p.status === 'Active').map(period => (
                                        <option key={period.id} value={period.id}>{period.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="p-6 border-t border-[#E1DFDD] bg-[#FAFAFA] flex justify-end gap-3 pb-safe">
                            <FluentButton onClick={() => setShowModal(false)}>Cancelar</FluentButton>
                            <FluentButton primary onClick={handleSave}>Crear</FluentButton>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
