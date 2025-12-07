import React, { useState, useEffect } from 'react';
import { Filter, UserPlus, Pencil, UserX, UserCheck } from 'lucide-react';
import { FluentButton } from '../../components/ui/FluentButton';
import { EmployeeModal } from './EmployeeModal';
import type { Employee } from '../../types';
import { api } from '../../services/api';

export const EmployeesView: React.FC = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [bosses, setBosses] = useState<{ id: number; name: string }[]>([]);
    const [loading, setLoading] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersData, simpleUsersData] = await Promise.all([
                api.getUsers(),
                api.getSimpleUsers()
            ]) as [any[], any[]];

            // Map users to Employee type
            const mappedEmployees: Employee[] = usersData.map((u: any) => ({
                id: u.id_usuario,
                name: u.nombre_completo,
                email: u.email,
                department: u.departamento,
                role: u.rol,
                status: u.estado === 'Activo' ? 'Active' : 'Inactive',
                // Extra fields for editing (stored in the object but not in the type definition strictly)
                sede_trabajo: u.sede_trabajo,
                id_jefe_inmediato: u.id_jefe_inmediato
            } as any));

            setEmployees(mappedEmployees);

            // Map simple users to bosses list
            const mappedBosses = simpleUsersData.map((u: any) => ({
                id: u.id_usuario,
                name: u.nombre_completo
            }));
            setBosses(mappedBosses);

        } catch (error) {
            console.error("Error fetching employees:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const toggleStatus = async (id: number) => {
        const emp = employees.find(e => e.id === id);
        if (!emp) return;
        const newStatus = emp.status === 'Active' ? 'Inactivo' : 'Activo';

        try {
            await api.updateUserStatus(id, newStatus as any);
            // Optimistic update
            setEmployees(employees.map(e => e.id === id ? { ...e, status: newStatus === 'Activo' ? 'Active' : 'Inactive' } : e));
        } catch (error) {
            console.error("Error updating status:", error);
            alert("Error al actualizar estado");
        }
    };

    const openAddModal = () => {
        setIsEditing(false);
        setCurrentEmployee(null);
        setShowModal(true);
    };

    const openEditModal = (emp: Employee) => {
        setIsEditing(true);
        setCurrentEmployee(emp);
        setShowModal(true);
    };

    const handleSave = async (data: any) => {
        try {
            if (isEditing && currentEmployee) {
                await api.updateUser(currentEmployee.id, {
                    nombre_completo: data.name,
                    email: data.email,
                    departamento: data.department,
                    sede_trabajo: data.sede_trabajo,
                    rol: data.role,
                    id_jefe_inmediato: data.id_jefe_inmediato || null
                });
            } else {
                await api.createUser({
                    nombre_completo: data.name,
                    email: data.email,
                    password: data.password,
                    departamento: data.department,
                    sede_trabajo: data.sede_trabajo,
                    rol: data.role,
                    id_jefe_inmediato: data.id_jefe_inmediato || null
                });
            }
            await fetchData();
            setShowModal(false);
        } catch (error) {
            console.error("Error saving employee:", error);
            alert("Error al guardar empleado");
        }
    };

    if (loading) return <div className="p-4">Cargando empleados...</div>;

    return (
        <div className="animate-in fade-in duration-300">
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                    <h1 className="text-xl lg:text-2xl font-semibold mb-1 text-[#242424]">Empleados</h1>
                    <p className="text-[#605E5C] text-sm">Administre usuarios.</p>
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                    <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 text-[#605E5C] border border-[#8A8886] bg-white hover:bg-[#F3F2F1] px-4 py-2 rounded-[4px] text-sm font-medium transition-colors">
                        <Filter size={16} />Filtrar
                    </button>
                    <FluentButton className="flex-1 sm:flex-none" primary onClick={openAddModal}>
                        <UserPlus size={18} /> Agregar
                    </FluentButton>
                </div>
            </div>

            <div className="bg-white rounded-[8px] shadow-[0_1.6px_3.6px_0_rgba(0,0,0,0.13),0_0.3px_0.9px_0_rgba(0,0,0,0.11)] border border-[#E1DFDD] overflow-hidden">
                <div className="hidden md:grid grid-cols-12 gap-4 p-4 border-b border-[#E1DFDD] bg-[#FAFAFA] text-xs font-semibold text-[#605E5C] uppercase tracking-wider">
                    <div className="col-span-4">Nombre / Email</div>
                    <div className="col-span-3">Departamento / Cargo</div>
                    <div className="col-span-3">Estado</div>
                    <div className="col-span-2 text-center">Acciones</div>
                </div>
                <div className="divide-y divide-[#E1DFDD]">
                    {employees.map((emp) => (
                        <div key={emp.id} className={`grid grid-cols-1 md:grid-cols-12 gap-4 p-4 items-center transition-colors group ${emp.status === 'Inactive' ? 'bg-gray-50 opacity-75' : 'hover:bg-[#F3F2F1]'}`}>
                            <div className="md:col-span-4 flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white ${emp.status === 'Inactive' ? 'bg-gray-400' : 'bg-[#0078D4]'}`}>
                                    {emp.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[#242424]">{emp.name}</p>
                                    <p className="text-xs text-[#605E5C]">{emp.email}</p>
                                </div>
                            </div>
                            <div className="md:col-span-3 flex justify-between md:block">
                                <span className="md:hidden text-xs font-bold text-[#605E5C]">Cargo:</span>
                                <div className="text-right md:text-left">
                                    <p className="text-sm text-[#242424]">{emp.department}</p>
                                    <p className="text-xs text-[#605E5C]">{emp.role}</p>
                                </div>
                            </div>
                            <div className="md:col-span-3 flex justify-between md:block">
                                <span className="md:hidden text-xs font-bold text-[#605E5C]">Estado:</span>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${emp.status === 'Active' ? 'bg-[#DFF6DD] text-[#107C10]' : 'bg-[#FDE7E9] text-[#A80000]'}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${emp.status === 'Active' ? 'bg-[#107C10]' : 'bg-[#A80000]'}`}></span>
                                    {emp.status === 'Active' ? 'Activo' : 'Inhabilitado'}
                                </span>
                            </div>
                            <div className="md:col-span-2 flex justify-end md:justify-center gap-2 transition-opacity">
                                <button onClick={() => openEditModal(emp)} className="p-2 text-[#605E5C] hover:bg-[#EFF6FC] hover:text-[#0078D4] rounded-[4px]" title="Editar">
                                    <Pencil size={18} />
                                </button>
                                <button onClick={() => toggleStatus(emp.id)} className={`p-2 rounded-[4px] transition-colors ${emp.status === 'Active' ? 'hover:bg-[#FDE7E9] text-[#A80000]' : 'hover:bg-[#DFF6DD] text-[#107C10]'}`} title={emp.status === 'Active' ? "Desactivar" : "Activar"}>
                                    {emp.status === 'Active' ? <UserX size={18} /> : <UserCheck size={18} />}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {showModal && (
                <EmployeeModal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    onSave={handleSave}
                    initialData={currentEmployee || undefined}
                    isEditing={isEditing}
                    bosses={bosses}
                />
            )}
        </div>
    );
};
