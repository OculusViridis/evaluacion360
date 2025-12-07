import React from 'react';
import { cn } from '../../lib/utils';

interface FluentInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
}

export const FluentInput: React.FC<FluentInputProps> = ({
    label,
    className,
    disabled,
    ...props
}) => (
    <div className="flex flex-col gap-1.5 mb-4">
        {label && <label className="text-sm font-semibold text-[#242424]">{label}</label>}
        <input
            disabled={disabled}
            className={cn(
                "w-full p-2.5 text-sm border-b border-[#8A8886] rounded-t-[4px] outline-none transition-colors",
                disabled
                    ? 'bg-[#F3F2F1] text-[#605E5C] cursor-not-allowed border-transparent'
                    : 'bg-[#F3F2F1] focus:border-b-2 focus:border-[#0078D4] focus:bg-white hover:bg-[#E1DFDD]',
                className
            )}
            {...props}
        />
    </div>
);
