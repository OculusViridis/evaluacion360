import React from 'react';
import { BarChart3 } from 'lucide-react';
import { cn } from '../../lib/utils';

interface RatingScaleProps {
    value: number;
    onChange: (val: number) => void;
    readOnly?: boolean;
    isAverageMode?: boolean;
}

export const RatingScale: React.FC<RatingScaleProps> = ({ value = 0, onChange, readOnly, isAverageMode }) => {
    const options = [
        { val: 1, label: "Nunca" },
        { val: 2, label: "Casi nunca" },
        { val: 3, label: "A veces" },
        { val: 4, label: "Frecuentemente" },
        { val: 5, label: "Siempre" }
    ];

    return (
        <div className="mt-2">
            <div className={cn("flex flex-wrap gap-2", readOnly && !isAverageMode && 'opacity-90 pointer-events-none')}>
                {options.map((opt) => {
                    const isSelected = isAverageMode
                        ? Math.round(value) === opt.val
                        : value === opt.val;

                    return (
                        <button
                            key={opt.val}
                            onClick={() => !readOnly && onChange(opt.val)}
                            disabled={readOnly}
                            className={cn(
                                "px-3 py-2 rounded-[4px] text-xs sm:text-sm font-medium transition-all duration-200 border flex-1 sm:flex-none relative",
                                isSelected
                                    ? 'bg-[#0078D4] text-white border-[#0078D4] shadow-sm ring-2 ring-[#E1DFDD]'
                                    : `bg-white text-[#242424] border-[#8A8886] ${!readOnly ? 'hover:bg-[#EFF6FC] hover:border-[#0078D4]' : ''}`
                            )}
                        >
                            {opt.label}
                            {isAverageMode && isSelected && (
                                <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-[10px] px-1.5 py-0.5 rounded-full shadow-sm border border-white font-bold">
                                    {value.toFixed(1)}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
            {isAverageMode && (
                <div className="mt-2 text-xs text-[#605E5C] flex items-center gap-2">
                    <BarChart3 size={12} />
                    <span>Promedio calculado: <strong>{value.toFixed(2)} / 5.00</strong></span>
                </div>
            )}
        </div>
    );
};
