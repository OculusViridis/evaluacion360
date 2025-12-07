import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SidebarItemProps {
    icon: LucideIcon;
    label: string;
    active?: boolean;
    onClick: () => void;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({ icon: Icon, label, active, onClick }) => (
    <button
        onClick={onClick}
        className={cn(
            "w-full flex items-center justify-center lg:justify-start gap-3 px-3 py-2 rounded-[4px] text-sm transition-colors",
            active
                ? 'bg-[#EFF6FC] text-[#0078D4] font-semibold relative after:content-[""] after:absolute after:left-0 after:top-2 after:bottom-2 after:w-[3px] after:bg-[#0078D4] after:rounded-r'
                : 'text-[#201F1E] hover:bg-[#F3F2F1]'
        )}
        title={label}
    >
        <Icon size={20} />
        <span className="hidden lg:block">{label}</span>
    </button>
);
