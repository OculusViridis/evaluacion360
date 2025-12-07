import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FluentCardProps {
    title?: string;
    icon?: LucideIcon;
    subtitle?: string;
    status?: string;
    children?: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

export const FluentCard: React.FC<FluentCardProps> = ({
    title,
    icon: Icon,
    subtitle,
    status,
    children,
    className,
    onClick
}) => (
    <div
        onClick={onClick}
        className={cn(
            "bg-white p-4 rounded-[8px] shadow-[0_1.6px_3.6px_0_rgba(0,0,0,0.13),0_0.3px_0.9px_0_rgba(0,0,0,0.11)] transition-shadow border border-transparent",
            onClick ? 'cursor-pointer hover:shadow-[0_3.2px_7.2px_0_rgba(0,0,0,0.13),0_0.6px_1.8px_0_rgba(0,0,0,0.11)] hover:border-[#E1DFDD]' : '',
            className
        )}
    >
        {(title || Icon) && (
            <div className="flex justify-between items-start mb-3">
                {Icon && (
                    <div className="p-2 bg-[#F3F2F1] rounded-full text-[#0078D4]">
                        <Icon size={20} />
                    </div>
                )}
                {(title || subtitle) && (
                    <div className={Icon ? "ml-3 flex-1" : "flex-1"}>
                        {title && <h3 className="font-semibold text-[#242424]">{title}</h3>}
                        {subtitle && <p className="text-xs text-[#605E5C]">{subtitle}</p>}
                    </div>
                )}
            </div>
        )}

        {status && (
            <div className="flex items-center gap-2 text-xs font-medium mb-2">
                <span className={cn("w-2 h-2 rounded-full", status === 'Active' ? 'bg-green-500' : 'bg-orange-400')}></span>
                <span className="text-[#605E5C]">{status}</span>
            </div>
        )}
        {children}
    </div>
);
