import React, { useState, useEffect } from 'react';
import { FluentCard } from '../../components/ui/FluentCard';
import { FluentButton } from '../../components/ui/FluentButton';
import type { TeamEvaluation, Period } from '../../types';
import { api } from '../../services/api';

interface TeamEvaluationsListProps {
    userId: number;
    onViewReport: (evaluation: TeamEvaluation) => void;
}

export const TeamEvaluationsList: React.FC<TeamEvaluationsListProps> = ({ userId, onViewReport }) => {
    const [evaluations, setEvaluations] = useState<TeamEvaluation[]>([]);
    const [periods, setPeriods] = useState<Period[]>([]);
    const [teamPeriodFilter, setTeamPeriodFilter] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            if (!userId) return;
            setLoading(true);
            try {
                // 1. Fetch Periods and Team
                const [periodsData, teamData] = await Promise.all([
                    api.getPeriods(),
                    api.getTeam(userId)
                ]) as [any[], any[]];

                // Map Periods
                const mappedPeriods: Period[] = periodsData.map((p: any) => ({
                    id: p.id_periodo,
                    name: p.nombre_periodo,
                    startDate: p.fecha_apertura,
                    endDate: p.fecha_culminacion,
                    status: p.estado === 'Activo' ? 'Active' : 'Closed'
                }));
                setPeriods(mappedPeriods);

                // Determine target period
                let targetPeriod = mappedPeriods.find(p => p.name === teamPeriodFilter);
                if (!targetPeriod) {
                    targetPeriod = mappedPeriods.find(p => p.status === 'Active') || mappedPeriods[0];
                    if (targetPeriod && !teamPeriodFilter) {
                        setTeamPeriodFilter(targetPeriod.name);
                    }
                }

                if (!targetPeriod) {
                    setEvaluations([]);
                    return;
                }

                // 2. For each team member, fetch report status for the target period
                const evaluationsPromises = teamData.map(async (member: any) => {
                    try {
                        const report = await api.getReport(member.id_usuario, targetPeriod!.id);
                        const reportData = report as any;
                        const radar = reportData.graficos_radar || {};

                        const mapBreakdown = (rel: string) => {
                            // Normalize helper: remove accents, lowercase, trim
                            const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
                            const target = normalize(rel);

                            // Find matching key in radar object
                            const radarKeys = Object.keys(radar);
                            const matchedKey = radarKeys.find(key => {
                                const k = normalize(key);
                                // Check for exact match, inclusion, or specific mappings
                                if (k === target) return true;
                                if (target.includes(k) || k.includes(target)) return true;

                                // Specific mappings for edge cases
                                if (target === 'autoevaluacion' && k === 'auto') return true;
                                if (target === 'jefeinmediato' && k === 'jefe') return true;
                                if (target === 'pares' && k === 'par') return true;

                                return false;
                            });

                            const data = matchedKey ? radar[matchedKey] : [];

                            return (data || []).map((item: any) => ({
                                label: item.competencia,
                                score: Number(item.puntaje_promedio) || 0
                            }));
                        };

                        return {
                            id: member.id_usuario,
                            name: member.nombre_completo,
                            role: member.rol || 'N/A',
                            period: targetPeriod!.name,
                            periodId: targetPeriod!.id,
                            status: 'Completed',
                            averageScore: reportData.resultado_global / 20, // Approx 0-5 scale
                            percentage: reportData.resultado_global,
                            responses: {},
                            breakdown: {
                                self: mapBreakdown('Autoevaluación'),
                                boss: mapBreakdown('Jefe Inmediato'),
                                subs: mapBreakdown('Subalterno'),
                                peers: mapBreakdown('Pares')
                            },
                            actionPlan: null
                        } as TeamEvaluation;
                    } catch (err) {
                        // If 404 or error, assume Pending
                        return {
                            id: member.id_usuario,
                            name: member.nombre_completo,
                            role: member.rol || 'N/A',
                            period: targetPeriod!.name,
                            periodId: targetPeriod!.id,
                            status: 'Pending',
                            averageScore: 0,
                            percentage: 0,
                            responses: {},
                            breakdown: null,
                            actionPlan: null
                        } as TeamEvaluation;
                    }
                });

                const results = await Promise.all(evaluationsPromises);
                setEvaluations(results);

            } catch (error) {
                console.error("Error fetching team evaluations:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [userId, teamPeriodFilter]);

    if (loading && evaluations.length === 0) return <div className="p-4">Cargando equipo...</div>;

    return (
        <div className="animate-in fade-in duration-300">
            <div className="mb-6 flex justify-between items-end">
                <div>
                    <h1 className="text-xl lg:text-2xl font-semibold mb-1 text-[#242424]">Evaluaciones de mi Equipo</h1>
                    <p className="text-[#605E5C] text-sm">Visualice el desempeño consolidado de sus subalternos.</p>
                </div>
                <select
                    className="p-2 border border-[#8A8886] rounded-[4px] text-sm bg-white text-[#242424] focus:border-[#0078D4] outline-none"
                    value={teamPeriodFilter}
                    onChange={(e) => setTeamPeriodFilter(e.target.value)}
                >
                    {periods.map(p => (
                        <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                </select>
            </div>
            <div className="grid grid-cols-1 gap-4">
                {evaluations.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">No hay miembros en el equipo o no hay datos para este periodo.</div>
                ) : (
                    evaluations.map((member) => (
                        <FluentCard key={member.id} className="hover:border-[#0078D4] group">
                            <div className="flex flex-col sm:flex-row justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-[#EFF6FC] text-[#0078D4] flex items-center justify-center text-lg font-bold border border-[#E1DFDD]">
                                        {member.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-[#242424] text-lg">{member.name}</h3>
                                        <p className="text-sm text-[#605E5C]">{member.role}</p>
                                        <span className="text-xs text-[#605E5C] block mt-1">Periodo: {member.period}</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between sm:justify-end gap-6 flex-1">
                                    {member.status === 'Completed' ? (
                                        <div className="text-center">
                                            <p className="text-[10px] uppercase font-bold text-[#605E5C]">Resultado Global</p>
                                            <div className="flex items-end gap-1.5">
                                                <span className="text-2xl font-bold text-[#0078D4]">{member.percentage}%</span>
                                                <span className="text-sm font-medium text-[#605E5C] mb-1">({member.averageScore.toFixed(1)})</span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center px-4">
                                            <span className="bg-[#FFF4CE] text-[#795E00] px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#795E00]"></span> En Proceso
                                            </span>
                                        </div>
                                    )}
                                    <FluentButton
                                        onClick={() => member.status === 'Completed' && onViewReport(member)}
                                        disabled={member.status !== 'Completed'}
                                        className={`h-10 ${member.status === 'Completed' ? '' : 'opacity-50'}`}
                                    >
                                        {member.status === 'Completed' ? 'Ver Informe' : 'Pendiente'}
                                    </FluentButton>
                                </div>
                            </div>
                        </FluentCard>
                    ))
                )}
            </div>
        </div>
    );
};
