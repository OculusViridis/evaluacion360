import React, { useState } from 'react';
import { Search, Bell, MoreHorizontal, LogOut } from 'lucide-react';

interface HeaderProps {
    userRole: string;
    onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ userRole, onLogout }) => {
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    return (
        <>
            <header className="hidden md:flex h-14 bg-white border-b border-[#E1DFDD] items-center justify-between px-6 shadow-sm shrink-0">
                <div className="flex items-center bg-[#F3F2F1] px-3 py-1.5 rounded-[4px] w-full max-w-md">
                    <Search size={16} className="text-[#605E5C]" />
                    <input type="text" placeholder="Buscar..." className="bg-transparent border-none outline-none text-sm ml-2 w-full placeholder-[#605E5C]" />
                </div>
                <div className="flex items-center gap-4">
                    <button className="text-[#605E5C] hover:text-[#0078D4]">
                        <Bell size={20} />
                    </button>
                    <div className="w-8 h-8 rounded-full bg-[#0078D4] text-white flex items-center justify-center text-xs font-bold shadow-sm cursor-default">
                        {userRole === 'admin' ? 'AD' : 'US'}
                    </div>
                </div>
            </header>
            <header className="md:hidden h-14 bg-white border-b border-[#E1DFDD] flex items-center justify-between px-4 shrink-0 relative z-20">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#0078D4] text-white flex items-center justify-center text-xs font-bold shadow-sm cursor-default">
                        {userRole === 'admin' ? 'AD' : 'US'}
                    </div>
                    <span className="font-semibold text-[#242424]">Evaluación 360</span>
                </div>
                <div className="flex items-center gap-3">
                    <button className="p-2 text-[#605E5C] hover:bg-[#F3F2F1] rounded-[4px]">
                        <Search size={22} />
                    </button>
                    <div className="relative">
                        <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="p-2 text-[#605E5C] hover:bg-[#F3F2F1] rounded-[4px]">
                            <MoreHorizontal size={22} />
                        </button>
                        {showMobileMenu && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setShowMobileMenu(false)}></div>
                                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-[8px] shadow-xl border border-[#E1DFDD] z-50 animate-in fade-in slide-in-from-top-2">
                                    <div className="py-1">
                                        <button onClick={() => { onLogout(); setShowMobileMenu(false); }} className="w-full text-left px-4 py-3 text-sm text-[#A80000] hover:bg-[#F3F2F1] flex items-center gap-2">
                                            <LogOut size={16} /> Cerrar Sesión
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </header>
        </>
    );
};
