import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { FluentInput } from '../../components/ui/FluentInput';
import { FluentButton } from '../../components/ui/FluentButton';
import type { Employee } from '../../types';

interface EmployeeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
    initialData?: Employee;
    isEditing: boolean;
    bosses: { id: number; name: string }[];
}

export const EmployeeModal: React.FC<EmployeeModalProps> = ({ isOpen, onClose, onSave, initialData, isEditing, bosses }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        department: '',
        role: '',
        password: '',
        sede_trabajo: '',
        id_jefe_inmediato: ''
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name,
                email: initialData.email,
                department: initialData.department,
                role: initialData.role,
                password: '', // Don't show password on edit
                sede_trabajo: (initialData as any).sede_trabajo || '',
                id_jefe_inmediato: (initialData as any).id_jefe_inmediato || ''
            });
        } else {
            setFormData({ name: '', email: '', department: '', role: '', password: '', sede_trabajo: '', id_jefe_inmediato: '' });
        }
    }, [initialData]);

    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm flex items-end lg:items-center justify-center lg:justify-end z-50 animate-in fade-in duration-200">
            <div className="w-full lg:max-w-md h-[90%] lg:h-full bg-white shadow-2xl rounded-t-xl lg:rounded-none lg:border-l border-[#E1DFDD] flex flex-col animate-in slide-in-from-bottom lg:slide-in-from-right duration-300">
                <div className="p-6 border-b border-[#E1DFDD] flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-[#242424]">{isEditing ? 'Editar Empleado' : 'Nuevo Empleado'}</h2>
                    <button onClick={onClose} className="text-[#605E5C] hover:text-[#242424]">
                        <X size={24} />
                    </button>
                </div>
                <div className="p-6 flex-1 overflow-auto">
                    <FluentInput
                        label="Nombre Completo"
                        placeholder="Ej. Maria Gonzales"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    <FluentInput
                        label="Correo Electrónico"
                        placeholder="usuario@empresa.com"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                    {!isEditing && (
                        <FluentInput
                            label="Contraseña"
                            placeholder="********"
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    )}
                    <FluentInput
                        label="Departamento"
                        placeholder="Ej. Finanzas"
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    />
                    <FluentInput
                        label="Cargo / Puesto"
                        placeholder="Ej. Analista Senior"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    />
                    <FluentInput
                        label="Sede de Trabajo"
                        placeholder="Ej. Oficina Central"
                        value={formData.sede_trabajo}
                        onChange={(e) => setFormData({ ...formData, sede_trabajo: e.target.value })}
                    />
                    <div className="flex flex-col gap-1.5 mb-4">
                        <label className="text-sm font-semibold text-[#242424]">Jefe Inmediato</label>
                        <select
                            value={formData.id_jefe_inmediato}
                            onChange={(e) => setFormData({ ...formData, id_jefe_inmediato: e.target.value })}
                            className="w-full p-2.5 text-sm border-b border-[#8A8886] bg-[#F3F2F1] rounded-t-[4px] focus:border-b-2 focus:border-[#0078D4] focus:bg-white outline-none"
                        >
                            <option value="">Ninguno / Es Jefe</option>
                            {bosses.map(boss => (
                                <option key={boss.id} value={boss.id}>{boss.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="p-6 border-t border-[#E1DFDD] bg-[#FAFAFA] flex justify-end gap-3 pb-safe">
                    <FluentButton onClick={onClose}>Cancelar</FluentButton>
                    <FluentButton primary onClick={() => onSave(formData)}>Guardar</FluentButton>
                </div>
            </div>
        </div>
    );
};
