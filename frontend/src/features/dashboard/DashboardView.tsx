import React, { useState, useEffect } from 'react';
import { Users, CheckCircle2, ClipboardList, Target } from 'lucide-react';
import { FluentCard } from '../../components/ui/FluentCard';
import { api } from '../../services/api';

interface DashboardViewProps {
    userRole: string;
    setActiveTab: (tab: string) => void;
    openMyActionPlan: () => void;
    userId?: number;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ userRole, setActiveTab, openMyActionPlan, userId }) => {
    const [stats, setStats] = useState({
        activePeriod: 'Cargando...',
        activeUsers: 0,
        pendingTasks: 0,
        myPendingTasks: 0,
        completionPercentage: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const periods = await api.getPeriods() as any[];
                const activeP = periods.find((p: any) => p.estado === 'Activo');

                let activeUsersCount = 0;
                let myPending = 0;
                let percentage = 0;

                if (userRole === 'admin') {
                    const users = await api.getSimpleUsers() as any[];
                    activeUsersCount = users.length;

                    if (activeP) {
                        try {
                            const allAssignments = await api.getAllAssignments() as any[];
                            const periodAssignments = allAssignments.filter((a: any) => a.id_periodo === activeP.id_periodo);
                            const total = periodAssignments.length;
                            const completed = periodAssignments.filter((a: any) => a.estado === 'Finalizado').length;

                            if (total > 0) {
                                percentage = Math.round((completed / total) * 100);
                            }
                        } catch (e) {
                            console.error("Error calculating percentage:", e);
                        }
                    }
                }

                if (userId) {
                    const tasks = await api.getMyTasks(userId) as any[];
                    myPending = tasks.filter((t: any) => t.tarea_estado !== 'Finalizado').length;
                }

                setStats({
                    activePeriod: activeP ? activeP.nombre_periodo : 'No hay periodo activo',
                    activeUsers: activeUsersCount,
                    pendingTasks: 0, // TODO: Implement global stats
                    myPendingTasks: myPending,
                    completionPercentage: percentage
                });

            } catch (error) {
                console.error("Error loading dashboard:", error);
            }
        };
        fetchStats();
    }, [userRole, userId]);

    return (
        <div className="animate-in fade-in">
            <div className="mb-6 lg:mb-8">
                <h1 className="text-xl lg:text-2xl font-semibold mb-1">{userRole === 'admin' ? 'Dashboard' : 'Mi Espacio'}</h1>
                <p className="text-[#605E5C] text-sm">{userRole === 'admin' ? 'Gestione las evaluaciones activas.' : 'Bienvenido de nuevo.'}</p>
            </div>
            {userRole === 'admin' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="bg-[#0078D4] text-white p-4 rounded-[8px] shadow-md col-span-1 md:col-span-2">
                        <h3 className="text-lg font-semibold">{stats.activePeriod}</h3>
                        <p className="opacity-90 text-sm mb-4">Periodo actual</p>
                        <div className="text-3xl font-bold mb-1">{stats.completionPercentage}%</div>
                        <p className="text-xs opacity-80">Completado por la organización</p>
                    </div>
                    <FluentCard title="Usuarios" icon={Users} subtitle="Total registrados" status={`${stats.activeUsers} Total`} />
                    <FluentCard title="Periodos" icon={CheckCircle2} subtitle="Estado" status={stats.activePeriod !== 'No hay periodo activo' ? 'Activo' : 'Inactivo'} />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="cursor-pointer" onClick={() => setActiveTab('evaluations')}>
                        <FluentCard title="Mis Evaluaciones" icon={ClipboardList} subtitle="Pendientes" status={`${stats.myPendingTasks} Tareas`} />
                    </div>
                    <div className="cursor-pointer" onClick={openMyActionPlan}>
                        <FluentCard title="Mi Plan de Acción" icon={Target} subtitle="Objetivos de desarrollo" status="Ver detalles" />
                    </div>
                    <FluentCard title="Histórico" icon={CheckCircle2} subtitle="Ver feedback anterior" />
                </div>
            )}
        </div>
    );
};
