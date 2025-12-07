import React from 'react';
import { LayoutGrid, Users, ClipboardList, Settings, LogOut, UserCog } from 'lucide-react';
import { SidebarItem } from '../ui/SidebarItem';

interface SidebarProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
    userRole: string;
    onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userRole, onLogout }) => {
    return (
        <aside className="hidden md:flex w-16 lg:w-64 bg-[#FFFFFF] border-r border-[#E1DFDD] flex-col transition-all duration-300 shadow-[1px_0_3px_rgba(0,0,0,0.05)] z-10">
            <div className="p-4 flex items-center justify-center lg:justify-start gap-3 mb-6">
                <img src="/evaluation-icon.jpg" alt="Logo" className="w-8 h-8 object-contain" />
                <span className="font-bold text-lg hidden lg:block">Evaluación 360</span>
            </div>
            <nav className="flex-1 px-2 space-y-1">
                <SidebarItem icon={LayoutGrid} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
                {userRole === 'admin' && (
                    <>
                        <SidebarItem icon={UserCog} label="Empleados" active={activeTab === 'employees'} onClick={() => setActiveTab('employees')} />
                        <SidebarItem icon={Settings} label="Configuración" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
                    </>
                )}
                <SidebarItem icon={ClipboardList} label="Mis Evaluaciones" active={activeTab === 'evaluations' || (activeTab === 'perform_evaluation')} onClick={() => setActiveTab('evaluations')} />
                <SidebarItem icon={Users} label="Evaluaciones de Equipo" active={activeTab === 'team_evaluations'} onClick={() => setActiveTab('team_evaluations')} />
            </nav>
            <div className="p-2 border-t border-[#E1DFDD]">
                <button onClick={onLogout} className="flex items-center justify-center lg:justify-start gap-3 w-full p-2 text-[#201F1E] hover:bg-[#F3F2F1] rounded-[4px]">
                    <LogOut size={20} />
                    <span className="text-sm font-medium hidden lg:block">Cerrar sesión</span>
                </button>
            </div>
        </aside>
    );
};
