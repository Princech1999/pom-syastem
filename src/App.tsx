import React, { useState } from 'react';
import { POMSProvider, usePOMS } from './context/POMSContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { ExecutiveDashboard } from './components/dashboard/ExecutiveDashboard';
import { HODDashboard } from './components/dashboard/HODDashboard';
import { SupervisorDashboard } from './components/dashboard/SupervisorDashboard';
import { MISDashboard } from './components/dashboard/MISDashboard';
import { OperatorDashboard } from './components/dashboard/OperatorDashboard';
import { SecurityDashboard } from './components/dashboard/SecurityDashboard';
import { AdminDashboard } from './components/dashboard/AdminDashboard';
import { ProductionModule } from './components/operations/ProductionModule';
import { MachineMonitoringModule } from './components/operations/MachineMonitoringModule';
import { GateEntryModule } from './components/logistics/GateEntryModule';
import { LoadingUnloadingModule } from './components/logistics/LoadingUnloadingModule';
import { TaskManagementModule } from './components/management/TaskManagementModule';
import { ReportsMISModule } from './components/reports/ReportsMISModule';
import { MaintenanceModule } from './components/operations/MaintenanceModule';
import { QualityModule } from './components/operations/QualityModule';
import { MasterDataManager } from './components/admin/MasterDataManager';
import { LoginPortal } from './components/auth/LoginPortal';
import { PermissionGuard } from './components/auth/PermissionGuard';

const MainLayout: React.FC = () => {
  const { currentView, setCurrentView, isAuthenticated } = usePOMS();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (!isAuthenticated) {
    return <LoginPortal />;
  }

  const renderActiveView = () => {
    switch (currentView) {
      case 'EXECUTIVE_DASHBOARD':
        return (
          <PermissionGuard viewKey="EXECUTIVE_DASHBOARD">
            <ExecutiveDashboard onNavigate={(v) => setCurrentView(v)} />
          </PermissionGuard>
        );
      case 'HOD_DASHBOARD':
        return (
          <PermissionGuard viewKey="HOD_DASHBOARD">
            <HODDashboard />
          </PermissionGuard>
        );
      case 'SUPERVISOR_DASHBOARD':
        return (
          <PermissionGuard viewKey="SUPERVISOR_DASHBOARD">
            <SupervisorDashboard />
          </PermissionGuard>
        );
      case 'MIS_DASHBOARD':
        return (
          <PermissionGuard viewKey="MIS_DASHBOARD">
            <MISDashboard />
          </PermissionGuard>
        );
      case 'OPERATOR_TERMINAL':
        return (
          <PermissionGuard viewKey="OPERATOR_TERMINAL">
            <OperatorDashboard />
          </PermissionGuard>
        );
      case 'SECURITY_TERMINAL':
        return (
          <PermissionGuard viewKey="SECURITY_TERMINAL">
            <SecurityDashboard />
          </PermissionGuard>
        );
      case 'ADMIN_PORTAL':
        return (
          <PermissionGuard viewKey="ADMIN_PORTAL">
            <AdminDashboard />
          </PermissionGuard>
        );
      case 'PRODUCTION_ENTRY':
        return (
          <PermissionGuard viewKey="PRODUCTION_ENTRY">
            <ProductionModule />
          </PermissionGuard>
        );
      case 'MACHINE_MONITORING':
        return (
          <PermissionGuard viewKey="MACHINE_MONITORING">
            <MachineMonitoringModule />
          </PermissionGuard>
        );
      case 'GATE_ENTRY':
        return (
          <PermissionGuard viewKey="GATE_ENTRY">
            <GateEntryModule />
          </PermissionGuard>
        );
      case 'LOADING_UNLOADING':
        return (
          <PermissionGuard viewKey="LOADING_UNLOADING">
            <LoadingUnloadingModule />
          </PermissionGuard>
        );
      case 'MAINTENANCE_DOWNTIME':
        return (
          <PermissionGuard viewKey="MAINTENANCE_DOWNTIME">
            <MaintenanceModule />
          </PermissionGuard>
        );
      case 'QUALITY_CONTROL':
        return (
          <PermissionGuard viewKey="QUALITY_CONTROL">
            <QualityModule />
          </PermissionGuard>
        );
      case 'TASK_MANAGEMENT':
        return (
          <PermissionGuard viewKey="TASK_MANAGEMENT">
            <TaskManagementModule />
          </PermissionGuard>
        );
      case 'REPORTS_MIS':
        return (
          <PermissionGuard viewKey="REPORTS_MIS">
            <ReportsMISModule />
          </PermissionGuard>
        );
      case 'MASTER_DATA':
        return (
          <PermissionGuard viewKey="MASTER_DATA">
            <MasterDataManager />
          </PermissionGuard>
        );
      default:
        return (
          <PermissionGuard viewKey={currentView}>
            <ExecutiveDashboard onNavigate={(v) => setCurrentView(v)} />
          </PermissionGuard>
        );
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 font-sans antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        activeView={currentView}
        onSelectView={(view) => setCurrentView(view)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          onNavigate={(v) => setCurrentView(v)}
        />

        <main className="flex-1 overflow-y-auto bg-slate-50 custom-scrollbar">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <POMSProvider>
      <MainLayout />
    </POMSProvider>
  );
}
