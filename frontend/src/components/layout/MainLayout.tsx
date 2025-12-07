import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { BottomNavItem } from '../ui/BottomNavItem';
import { LayoutGrid, UserCog, Settings, ClipboardList, UsersRound } from 'lucide-react';

interface MainLayoutProps {
    children: React.ReactNode;
    activeTab: string;
    setActiveTab: (tab: string) => void;
    userRole: string;
    onLogout: () => void;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children, activeTab, setActiveTab, userRole, onLogout }) => {
    return (
        <div className="min-h-screen bg-[#FAF9F8] flex font-sans text-[#201F1E]">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} userRole={userRole} onLogout={onLogout} />

            <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
                <Header userRole={userRole} onLogout={onLogout} />

                <div className="flex-1 overflow-auto p-4 pb-20 md:pb-8 lg:p-8">
                    <div className="max-w-6xl mx-auto">
                        {children}
                    </div>
                </div>

                <nav className="md:hidden fixed bottom-0 w-full bg-white border-t border-[#E1DFDD] flex justify-around items-center px-2 py-2 z-30 pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
                    <BottomNavItem icon={LayoutGrid} label="Inicio" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
                    {userRole === 'admin' && (
                        <>
                            <BottomNavItem icon={UserCog} label="Equipo" active={activeTab === 'employees'} onClick={() => setActiveTab('employees')} />
                            <BottomNavItem icon={Settings} label="Ajustes" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
                        </>
                    )}
                    <BottomNavItem icon={ClipboardList} label="Evaluar" active={activeTab === 'evaluations' || activeTab === 'perform_evaluation'} onClick={() => setActiveTab('evaluations')} />
                    <BottomNavItem icon={UsersRound} label="Mi Equipo" active={activeTab === 'team_evaluations'} onClick={() => setActiveTab('team_evaluations')} />
                </nav>
            </main>
        </div>
    );
};
