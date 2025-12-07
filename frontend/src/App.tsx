import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { LoginView } from './features/auth/LoginView';
import { MainLayout } from './components/layout/MainLayout';
import { DashboardView } from './features/dashboard/DashboardView';
import { EmployeesView } from './features/employees/EmployeesView';
import { SettingsLayout } from './features/settings/SettingsLayout';
import { MyEvaluationsList } from './features/evaluations/MyEvaluationsList';
import { TeamEvaluationsList } from './features/evaluations/TeamEvaluationsList';
import { EvaluationForm } from './features/evaluations/EvaluationForm';
import { ActionPlanModal } from './features/evaluations/ActionPlanModal';
import { ReportView } from './features/evaluations/ReportView';
import { api } from './services/api';

function AppContent() {
  const [user, setUser] = useState<any>(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const navigate = useNavigate();

  // Derived role
  const userRole = user?.rol === 'Admin' || user?.rol === 'CEO' ? 'admin' : 'user';

  // State for Evaluation Form
  const [selectedEvaluation, setSelectedEvaluation] = useState<any>(null);
  const [isReportMode, setIsReportMode] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [showActionPlanModal, setShowActionPlanModal] = useState(false);

  const handleLogin = (userData: any) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    navigate('/dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    navigate(`/${tab}`);
  };

  const startEvaluation = (evaluation: any) => {
    setSelectedEvaluation(evaluation);
    setIsReadOnly(false);
    setIsReportMode(false);
    navigate(`/evaluate/${evaluation.id}`);
  };

  const viewEvaluation = (evaluation: any) => {
    setSelectedEvaluation(evaluation);
    setIsReadOnly(true);
    setIsReportMode(false);
    navigate(`/evaluate/${evaluation.id}`);
  };

  const viewTeamReport = (member: any) => {
    setSelectedEvaluation({
      id: member.id,
      collaborator: member.name,
      relation: member.role,
      percentage: member.percentage,
      averageScore: member.averageScore,
      breakdown: member.breakdown,
      actionPlan: member.actionPlan,
      responses: member.responses,
      period: member.period,
      periodId: member.periodId
    });
    setIsReadOnly(true);
    setIsReportMode(true);
    navigate(`/report/${member.id}`);
  };

  const openMyActionPlan = async () => {
    if (!user) return;
    try {
      const periods = await api.getPeriods() as any[];
      const activePeriod = periods.find((p: any) => p.estado === 'Activo');
      if (activePeriod) {
        try {
          const plan = await api.getActionPlan(user.id_usuario, activePeriod.id_periodo);
          setSelectedEvaluation({
            id: user.id_usuario,
            collaborator: user.nombre,
            actionPlan: plan,
            periodId: activePeriod.id_periodo
          });
          setShowActionPlanModal(true);
        } catch (e) {
          setSelectedEvaluation({
            id: user.id_usuario,
            collaborator: user.nombre,
            actionPlan: null,
            periodId: activePeriod.id_periodo
          });
          setShowActionPlanModal(true);
        }
      } else {
        alert("No hay periodo activo.");
      }
    } catch (err) {
      console.error(err);
      alert("Error al cargar el plan de acción.");
    }
  };

  const handleSaveActionPlan = async (plan: any) => {
    try {
      await api.saveActionPlan({
        id_colaborador: selectedEvaluation.id,
        id_periodo: selectedEvaluation.periodId,
        plan: plan
      });
      setShowActionPlanModal(false);
      alert("Plan de acción guardado correctamente.");
    } catch (err) {
      console.error(err);
      alert("Error al guardar el plan de acción.");
    }
  };

  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginView onLogin={handleLogin} />} />

        <Route path="/" element={<MainLayout activeTab={activeTab} setActiveTab={handleTabChange} userRole={userRole} onLogout={handleLogout}><DashboardView userRole={userRole} setActiveTab={handleTabChange} openMyActionPlan={openMyActionPlan} userId={user?.id_usuario} /></MainLayout>} />
        <Route path="/dashboard" element={<MainLayout activeTab="dashboard" setActiveTab={handleTabChange} userRole={userRole} onLogout={handleLogout}><DashboardView userRole={userRole} setActiveTab={handleTabChange} openMyActionPlan={openMyActionPlan} userId={user?.id_usuario} /></MainLayout>} />

        <Route path="/employees" element={<MainLayout activeTab="employees" setActiveTab={handleTabChange} userRole={userRole} onLogout={handleLogout}><EmployeesView /></MainLayout>} />

        <Route path="/settings" element={<MainLayout activeTab="settings" setActiveTab={handleTabChange} userRole={userRole} onLogout={handleLogout}><SettingsLayout /></MainLayout>} />

        <Route path="/evaluations" element={<MainLayout activeTab="evaluations" setActiveTab={handleTabChange} userRole={userRole} onLogout={handleLogout}><MyEvaluationsList userId={user?.id_usuario} onStartEvaluation={startEvaluation} onViewEvaluation={viewEvaluation} /></MainLayout>} />

        <Route path="/team_evaluations" element={<MainLayout activeTab="team_evaluations" setActiveTab={handleTabChange} userRole={userRole} onLogout={handleLogout}><TeamEvaluationsList userId={user?.id_usuario} onViewReport={viewTeamReport} /></MainLayout>} />

        <Route path="/evaluate/:id" element={
          <MainLayout activeTab="evaluations" setActiveTab={handleTabChange} userRole={userRole} onLogout={handleLogout}>
            {selectedEvaluation && (
              <EvaluationForm
                evaluation={selectedEvaluation}
                isReportMode={isReportMode}
                isReadOnly={isReadOnly}
                onBack={() => navigate('/evaluations')}
              />
            )}
          </MainLayout>
        } />

        <Route path="/report/:id" element={
          <MainLayout activeTab="team_evaluations" setActiveTab={handleTabChange} userRole={userRole} onLogout={handleLogout}>
            <ReportView initialEvaluation={selectedEvaluation} />
          </MainLayout>
        } />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>

      {showActionPlanModal && selectedEvaluation && (
        <ActionPlanModal
          isOpen={showActionPlanModal}
          onClose={() => setShowActionPlanModal(false)}
          onSave={handleSaveActionPlan}
          initialPlan={selectedEvaluation.actionPlan}
          isReadOnly={isReadOnly}
          collaboratorName={selectedEvaluation.collaborator}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
