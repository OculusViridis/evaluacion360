import { useState } from 'react';
import { PeriodsManager } from './PeriodsManager';
import { CompetenciesManager } from './CompetenciesManager'; // Import fixed
import { AssignmentsManager } from './AssignmentsManager';

export const SettingsLayout = () => {
    const [settingsTab, setSettingsTab] = useState('periods');

    return (
        <div className="animate-in fade-in duration-300">
            <div className="mb-6 flex justify-between items-end">
                <div>
                    <h1 className="text-xl lg:text-2xl font-semibold mb-1 text-[#242424]">Configuración</h1>
                </div>
            </div>
            <div className="flex items-center gap-6 mb-6 border-b border-[#E1DFDD] overflow-x-auto">
                <button
                    onClick={() => setSettingsTab('periods')}
                    className={`pb-2 text-sm font-medium whitespace-nowrap transition-all relative ${settingsTab === 'periods' ? 'text-[#0078D4] after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[3px] after:bg-[#0078D4] after:rounded-t' : 'text-[#605E5C] hover:text-[#242424]'}`}
                >
                    Periodos
                </button>
                <button
                    onClick={() => setSettingsTab('competencies')}
                    className={`pb-2 text-sm font-medium whitespace-nowrap transition-all relative ${settingsTab === 'competencies' ? 'text-[#0078D4] after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[3px] after:bg-[#0078D4] after:rounded-t' : 'text-[#605E5C] hover:text-[#242424]'}`}
                >
                    Competencias
                </button>
                <button
                    onClick={() => setSettingsTab('assignments')}
                    className={`pb-2 text-sm font-medium whitespace-nowrap transition-all relative ${settingsTab === 'assignments' ? 'text-[#0078D4] after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[3px] after:bg-[#0078D4] after:rounded-t' : 'text-[#605E5C] hover:text-[#242424]'}`}
                >
                    Asignaciones
                </button>
            </div>

            {settingsTab === 'periods' && <PeriodsManager />}
            {settingsTab === 'competencies' && <CompetenciesManager />}
            {settingsTab === 'assignments' && <AssignmentsManager />}
        </div>
    );
};
