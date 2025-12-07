import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface BottomNavItemProps {
    icon: LucideIcon;
    label: string;
    active?: boolean;
    onClick: () => void;
}

export const BottomNavItem: React.FC<BottomNavItemProps> = ({ icon: Icon, label, active, onClick }) => (
    <button
        onClick={onClick}
        className={cn(
            "flex flex-col items-center justify-center gap-1 p-2 rounded-[4px] transition-colors",
            active ? 'text-[#0078D4]' : 'text-[#605E5C] hover:bg-[#F3F2F1]'
        )}
    >
        <Icon size={24} strokeWidth={active ? 2.5 : 2} />
        <span className="text-[10px] font-medium">{label}</span>
    </button>
);
