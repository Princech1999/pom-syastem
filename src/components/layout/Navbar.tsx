import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  Bell,
  UserCheck,
  Shield,
  Layers,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Plus,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { UserRole } from '../../types/poms';
import { getRoleConfig, ROLE_CONFIGS } from '../../utils/rbac';

interface NavbarProps {
  onToggleSidebar?: () => void;
  onNavigate?: (view: string) => void;
  onOpenSAPModal?: () => void;
  onOpenAuditModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onNavigate,
  onOpenSAPModal,
  onOpenAuditModal,
}) => {
  const {
    currentUser,
    switchRole,
    plants,
    selectedPlantId,
    setSelectedPlantId,
    selectedDate,
    setSelectedDate,
    selectedShift,
    setSelectedShift,
    kpis,
    resetToDemoBaseline,
    currentView,
    setCurrentView,
  } = usePOMS();

  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const roles: { role: UserRole; label: string; desc: string }[] = [
    { role: 'plant_head', label: 'Plant Head / Unit Head', desc: 'Full plant oversight, task assignment, executive MIS' },
    { role: 'super_admin', label: 'Super Admin', desc: 'Complete master data, users, roles, plant configurations' },
    { role: 'hod', label: 'HOD (Production/Maint/QC)', desc: 'Departmental dashboards, review & approve supervisor logs' },
    { role: 'supervisor', label: 'Shift Supervisor', desc: 'Daily logsheet entry (Day/Night), labour, runtime & downtime' },
    { role: 'mis_analyst', label: 'MIS / Data Analyst', desc: 'Data validation, SAP sync variance, export Excel & PDF' },
    { role: 'operator', label: 'Machine Operator', desc: 'Assigned machine readings, speed, active batch status' },
    { role: 'security_officer', label: 'Security Officer', desc: 'Ingress gate passes, contractor muster biometric punch' },
  ];

  const currentPlant = plants.find((p) => p.id === selectedPlantId) || plants[0];

  // Helper title for current view
  const getViewTitle = () => {
    switch (currentView) {
      case 'EXECUTIVE_DASHBOARD':
        return { title: 'Executive Dashboard', subtitle: 'Real-time plant performance, machine utilization & KPIs' };
      case 'PRODUCTION_ENTRY':
        return { title: 'Operations & Production Entry', subtitle: 'Machine-wise daily logsheet, SKU batching & wastage recording' };
      case 'MACHINE_MONITORING':
        return { title: 'Machine Floor Monitoring', subtitle: 'Live status, operating speed & health of all 20 production lines' };
      case 'MAINTENANCE_DOWNTIME':
        return { title: 'Maintenance & Downtime Management', subtitle: 'Breakdown ticket logging, root cause analysis & MTTR tracking' };
      case 'QUALITY_CONTROL':
        return { title: 'Quality Control & Lab Inspection', subtitle: 'Batch GSM testing, tensile verification & defect classification' };
      case 'GATE_ENTRY':
        return { title: 'Gate Entry & Manpower Attendance', subtitle: 'Security check-in, contractor labor rosters & punch logs' };
      case 'LOADING_UNLOADING':
        return { title: 'Logistics & Dispatch Bays', subtitle: 'Truck turnaround tracking, godown loading & gate pass dispatch' };
      case 'TASK_MANAGEMENT':
        return { title: 'HOD Tasks & Corrective Actions', subtitle: 'Departmental action items, assignment tracking & SLA deadlines' };
      case 'REPORTS_MIS':
        return { title: 'MIS Reports & Data Export', subtitle: 'Comprehensive analytical reports, Excel tables & print-ready PDFs' };
      case 'MASTER_DATA':
        return { title: 'Plant Master Configuration', subtitle: 'Machines, SKUs, Godowns, Contractors & User RBAC profiles' };
      default:
        return { title: 'Operations Dashboard', subtitle: 'Centralized Manufacturing Execution & MIS' };
    }
  };

  const viewInfo = getViewTitle();

  const handleNav = (v: string) => {
    if (onNavigate) onNavigate(v);
    if (setCurrentView) setCurrentView(v);
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 lg:px-8 shrink-0 z-10">
      {/* Left: View Heading & Breadcrumb */}
      <div className="flex items-center gap-4 min-w-0">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg lg:text-xl font-semibold text-slate-800 tracking-tight truncate">
              {viewInfo.title}
            </h1>
            <span className="hidden sm:inline-flex rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-500/20">
              Live Factory
            </span>
          </div>
          <p className="text-xs text-slate-500 hidden md:block truncate">
            {viewInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Center & Right Controls */}
      <div className="flex items-center gap-3">
        {/* Plant Selector */}
        <div className="hidden lg:flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-700">
          <Building2 className="w-3.5 h-3.5 text-slate-500" />
          <select
            value={selectedPlantId}
            onChange={(e) => setSelectedPlantId(e.target.value)}
            className="bg-transparent font-medium text-slate-800 outline-none cursor-pointer pr-1"
          >
            {plants.map((plant) => (
              <option key={plant.id} value={plant.id}>
                {plant.name}
              </option>
            ))}
          </select>
        </div>

        {/* Date Selector */}
        <div className="hidden sm:flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-700">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-xs font-medium text-slate-800 outline-none cursor-pointer"
          />
        </div>

        {/* Shift Segmented Toggle */}
        <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200/80 text-xs">
          {(['ALL', 'DAY', 'NIGHT'] as const).map((shift) => (
            <button
              key={shift}
              onClick={() => setSelectedShift(shift)}
              className={`px-3 py-1 font-medium rounded-md transition-all ${
                selectedShift === shift
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {shift === 'ALL' ? 'All Shifts' : shift === 'DAY' ? 'Day' : 'Night'}
            </button>
          ))}
        </div>

        {/* Quick Action Button */}
        <button
          onClick={() => handleNav('PRODUCTION_ENTRY')}
          className="hidden md:flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-medium shadow-2xs transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Entry</span>
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
            title="Operational Alerts"
          >
            <Bell className="w-4 h-4" />
            {kpis.machinesBreakdown > 0 && (
              <span className="absolute top-1 right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white p-3 shadow-xl ring-1 ring-black/5 z-50 border border-slate-200">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-800">Operational Alerts (Live)</span>
                <span className="text-[10px] bg-red-100 text-red-700 font-semibold px-1.5 py-0.5 rounded">
                  {kpis.machinesBreakdown} Breakdown
                </span>
              </div>
              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto text-xs py-1">
                {kpis.machinesBreakdown > 0 && (
                  <div className="py-2">
                    <p className="font-semibold text-rose-600 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Machine Breakdown Alert
                    </p>
                    <p className="text-slate-600 text-[11px] mt-0.5">
                      Loom #03 (LOM-03) reported electrical VFD trip. Maintenance technician assigned.
                    </p>
                  </div>
                )}
                {kpis.overdueTasksCount > 0 && (
                  <div className="py-2">
                    <p className="font-semibold text-amber-700">Pending Tasks Overdue</p>
                    <p className="text-slate-600 text-[11px]">
                      {kpis.overdueTasksCount} task(s) require attention from assigned HODs.
                    </p>
                  </div>
                )}
                <div className="py-2">
                  <p className="font-semibold text-emerald-700">Today's Target Progress</p>
                  <p className="text-slate-600 text-[11px]">
                    Current plant output is at {kpis.targetAchievementPercent}% of the {kpis.todayTargetMT} MT shift goal.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Role Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-800 transition-colors shadow-2xs"
          >
            <div className="flex flex-col text-left">
              <span className="text-xs font-semibold leading-tight">{currentUser.name}</span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-blue-300">
                {currentUser.role.replace('_', ' ')}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
          </button>

          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl bg-white p-2 shadow-2xl ring-1 ring-black/10 z-50 border border-slate-200">
              <div className="px-2 py-1.5 border-b border-slate-100">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Switch Persona / Role
                </p>
                <p className="text-xs text-slate-600">Simulate RBAC permissions instantly</p>
              </div>

              <div className="py-1 space-y-1">
                {roles.map((r) => {
                  const isActive = currentUser.role === r.role;
                  return (
                    <button
                      key={r.role}
                      onClick={() => {
                        switchRole(r.role);
                        setShowRoleDropdown(false);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors flex items-start space-x-2 ${
                        isActive ? 'bg-blue-50 text-blue-900 border border-blue-200' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <UserCheck className={`w-4 h-4 mt-0.5 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                      <div>
                        <p className="text-xs font-bold leading-tight">{r.label}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">{r.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between px-2">
                <button
                  onClick={() => {
                    setShowRoleDropdown(false);
                    setShowResetConfirm(true);
                  }}
                  className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Demo Baseline</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Reset Demo Data?</h3>
            <p className="mt-2 text-xs text-slate-600">
              This will restore all 20+ machines, production records, gate entries, and master data back to the clean benchmark seed baseline.
            </p>
            <div className="mt-5 flex justify-end space-x-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetToDemoBaseline();
                  setShowResetConfirm(false);
                }}
                className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
              >
                Yes, Reset Baseline
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
