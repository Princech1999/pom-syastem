import React from 'react';
import {
  LayoutDashboard,
  FileSpreadsheet,
  Cpu,
  Clock,
  Trash2,
  Users,
  DoorOpen,
  Truck,
  CheckSquare,
  FileText,
  Database,
  ShieldCheck,
  Wrench,
  FlaskConical,
  LogOut,
  Shield,
  Layers,
  Sparkles,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { canAccessView, getRoleConfig, getDefaultDashboardForUser } from '../../utils/rbac';

export interface SidebarProps {
  activeView?: string;
  onSelectView?: (view: string) => void;
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  activeTab,
  setActiveTab,
}) => {
  const { currentView, setCurrentView, kpis, tasks, breakdowns, currentUser, logout } = usePOMS();

  const selectedView = activeView || currentView || activeTab || 'EXECUTIVE_DASHBOARD';
  const handleSelect = (viewKey: string) => {
    if (onSelectView) onSelectView(viewKey);
    if (setCurrentView) setCurrentView(viewKey);
    if (setActiveTab) setActiveTab(viewKey);
  };

  const openBreakdownsCount = breakdowns.filter((b) => b.status === 'Open' || b.status === 'Technician Assigned').length;
  const pendingTasksCount = tasks.filter((t) => t.status === 'Pending' || t.status === 'In Progress').length;
  const userRoleConfig = getRoleConfig(currentUser.role);

  // All possible navigation items
  const allNavGroups = [
    {
      groupTitle: 'Role Cockpit',
      items: [
        {
          id: 'EXECUTIVE_DASHBOARD',
          altId: 'dashboard',
          label: 'Executive Dashboard',
          icon: LayoutDashboard,
          badge: 'Overview',
        },
        {
          id: 'HOD_DASHBOARD',
          altId: 'hod_cockpit',
          label: 'HOD Command Center',
          icon: Layers,
          badge: 'Approvals',
          badgeColor: 'bg-blue-500/20 text-blue-300',
        },
        {
          id: 'SUPERVISOR_DASHBOARD',
          altId: 'supervisor_deck',
          label: 'Shift Operations Deck',
          icon: Clock,
          badge: 'Live',
          badgeColor: 'bg-amber-500/20 text-amber-300',
        },
        {
          id: 'MIS_DASHBOARD',
          altId: 'mis_hub',
          label: 'MIS & SAP Recon Hub',
          icon: FileSpreadsheet,
          badge: 'SAP RFC',
          badgeColor: 'bg-teal-500/20 text-teal-300',
        },
        {
          id: 'OPERATOR_TERMINAL',
          altId: 'operator_floor',
          label: 'Machine Floor Terminal',
          icon: Cpu,
          badge: 'Gauges',
          badgeColor: 'bg-indigo-500/20 text-indigo-300',
        },
        {
          id: 'SECURITY_TERMINAL',
          altId: 'security_gate',
          label: 'Security & Gate Pass',
          icon: DoorOpen,
          badge: `${kpis.presentManpower} In`,
          badgeColor: 'bg-indigo-500/20 text-indigo-300',
        },
        {
          id: 'ADMIN_PORTAL',
          altId: 'admin_control',
          label: 'Security & RBAC Matrix',
          icon: Shield,
          badge: 'Root',
          badgeColor: 'bg-purple-500/20 text-purple-300',
        },
      ],
    },
    {
      groupTitle: 'Operations & Plant Floor',
      items: [
        {
          id: 'PRODUCTION_ENTRY',
          altId: 'production',
          label: 'Operations & Production',
          icon: FileSpreadsheet,
          badge: 'Daily Logs',
        },
        {
          id: 'MACHINE_MONITORING',
          altId: 'machines',
          label: 'Machine Floor (20 Lines)',
          icon: Cpu,
          badge: openBreakdownsCount > 0 ? `${openBreakdownsCount} down` : `${kpis.machinesRunning} live`,
          badgeColor: openBreakdownsCount > 0 ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300',
        },
        {
          id: 'MAINTENANCE_DOWNTIME',
          altId: 'downtime',
          label: 'Maintenance & Downtime',
          icon: Wrench,
          badge: openBreakdownsCount > 0 ? `${openBreakdownsCount}` : undefined,
          badgeColor: 'bg-rose-500/20 text-rose-300',
        },
        {
          id: 'QUALITY_CONTROL',
          altId: 'quality',
          label: 'Quality & Lab Inspection',
          icon: FlaskConical,
          badge: 'QC Checks',
        },
        {
          id: 'GATE_ENTRY',
          altId: 'gate_entry',
          label: 'Gate Entry & Manpower',
          icon: DoorOpen,
          badge: `${kpis.presentManpower} On-Duty`,
        },
        {
          id: 'LOADING_UNLOADING',
          altId: 'loading',
          label: 'Logistics & Dispatch',
          icon: Truck,
          badge: kpis.activeShipmentsCount > 0 ? `${kpis.activeShipmentsCount} Bay` : undefined,
          badgeColor: 'bg-blue-500/20 text-blue-300',
        },
        {
          id: 'TASK_MANAGEMENT',
          altId: 'tasks',
          label: 'HOD Action Items & Tasks',
          icon: CheckSquare,
          badge: pendingTasksCount > 0 ? `${pendingTasksCount}` : undefined,
          badgeColor: 'bg-amber-500/20 text-amber-300',
        },
        {
          id: 'REPORTS_MIS',
          altId: 'reports',
          label: 'Analytics & MIS Export',
          icon: FileText,
          badge: 'Excel / PDF',
        },
      ],
    },
    {
      groupTitle: 'System & Master Data',
      items: [
        {
          id: 'MASTER_DATA',
          altId: 'master_data',
          label: 'Master Data & Settings',
          icon: Database,
          badge: 'Admin',
        },
      ],
    },
  ];

  // Filter groups & items by active user RBAC permissions
  const filteredNavGroups = allNavGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canAccessView(currentUser, item.id)),
    }))
    .filter((group) => group.items.length > 0);

  const userInitials =
    currentUser?.name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'PH';

  return (
    <aside
      id="sidebar-nav"
      className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 select-none h-screen z-20"
    >
      {/* Brand Header */}
      <div className="p-4 flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-black text-white shadow-xs">
            P
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-sm tracking-tight text-white">POMS Enterprise</span>
            <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
              <span>Plant Unit 1</span> &bull; <span className="text-emerald-400 font-mono">Live</span>
            </span>
          </div>
        </div>
      </div>

      {/* Role Clearance Pill */}
      <div className="px-4 py-2.5 bg-slate-950/60 border-b border-slate-800/80 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-[11px] font-bold text-slate-300 truncate">{userRoleConfig.label}</span>
        </div>
        <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${userRoleConfig.badgeBg} ${userRoleConfig.badgeText}`}>
          {userRoleConfig.clearanceLevel}
        </span>
      </div>

      {/* Nav Items list */}
      <nav className="flex-1 p-3 space-y-4 overflow-y-auto custom-scrollbar">
        {filteredNavGroups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1">
            <div className="px-3 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              {group.groupTitle}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  selectedView === item.id ||
                  selectedView === item.altId;

                const IconComp = item.icon;

                return (
                  <button
                    key={item.id}
                    id={`nav-item-${item.id.toLowerCase()}`}
                    onClick={() => handleSelect(item.id)}
                    className={`flex items-center justify-between w-full px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white font-bold shadow-xs'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <IconComp
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive ? 'text-white' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                          isActive
                            ? 'bg-blue-700/60 text-white'
                            : item.badgeColor || 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Profile Card at bottom with Sign Out */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/80 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center font-black text-xs text-blue-400 shrink-0">
              {userInitials}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-white truncate">{currentUser?.name}</span>
              <span className="text-[10px] text-slate-400 truncate">
                {currentUser?.designation || currentUser?.department}
              </span>
            </div>
          </div>

          <button
            onClick={logout}
            title="Sign Out / Switch Persona"
            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-all cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

