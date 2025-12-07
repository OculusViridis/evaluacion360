import React from 'react';
import { cn } from '../../lib/utils';

interface BarChartItem {
    label: string;
    score: number;
}

interface SimpleBarChartProps {
    data: BarChartItem[];
    title: string;
    colorClass: string;
}

export const SimpleBarChart: React.FC<SimpleBarChartProps> = ({ data, title, colorClass }) => {
    const totalScore = data.reduce((acc, item) => acc + item.score, 0);
    const maxScore = data.length * 5;
    const totalPercentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

    const textColor = colorClass.includes('blue') ? 'text-blue-600'
        : colorClass.includes('green') ? 'text-green-600'
            : colorClass.includes('purple') ? 'text-purple-600'
                : colorClass.includes('orange') ? 'text-orange-600'
                    : 'text-[#0078D4]';

    return (
        <div className="bg-[#FAFAFA] p-4 rounded-[8px] border border-[#E1DFDD] h-full flex flex-col">
            <h4 className="text-xs font-bold text-[#605E5C] uppercase mb-4 text-center">{title}</h4>
            <div className="space-y-3 flex-1">
                {data.map((item, index) => (
                    <div key={index} className="flex flex-col gap-1">
                        <div className="flex justify-between text-[10px] text-[#242424]">
                            <span className="truncate w-24 font-medium">{item.label}</span>
                            <span className="font-bold">{(item.score || 0).toFixed(1)}</span>
                        </div>
                        <div className="w-full bg-[#E1DFDD] rounded-full h-2 overflow-hidden">
                            <div
                                className={cn("h-full rounded-full transition-all duration-500", colorClass)}
                                style={{ width: `${(item.score / 5) * 100}%` }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-4 pt-3 border-t border-[#E1DFDD] flex justify-between items-center">
                <span className="text-xs font-semibold text-[#605E5C]">Total</span>
                <span className={cn("text-sm font-bold", textColor)}>{totalPercentage}%</span>
            </div>
        </div>
    );
};
