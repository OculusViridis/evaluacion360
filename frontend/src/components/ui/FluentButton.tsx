import React from 'react';
import { cn } from '../../lib/utils';

interface FluentButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    primary?: boolean;
}

export const FluentButton: React.FC<FluentButtonProps> = ({
    children,
    primary,
    className,
    disabled,
    ...props
}) => (
    <button
        disabled={disabled}
        className={cn(
            "px-6 py-2 rounded-[4px] text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2",
            primary
                ? 'bg-[#0078D4] text-white hover:bg-[#106EBE] active:bg-[#005A9E] shadow-sm'
                : 'bg-white text-[#242424] border border-[#8A8886] hover:bg-[#F3F2F1]',
            disabled && 'opacity-50 cursor-not-allowed',
            className
        )}
        {...props}
    >
        {children}
    </button>
);
