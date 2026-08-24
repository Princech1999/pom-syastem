import { User, UserRole, Permission, DepartmentType } from '../types/poms';

export interface RoleConfig {
  role: UserRole;
  label: string;
  shortLabel: string;
  badge: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  description: string;
  defaultView: string;
  clearanceLevel: string;
  allowedViews: string[];
  permissions: Permission[];
}

export const PERMISSIONS_LIST: Permission[] = [
  'VIEW_EXECUTIVE_DASHBOARD',
  'VIEW_HOD_DASHBOARD',
  'VIEW_SUPERVISOR_DASHBOARD',
  'VIEW_MIS_DASHBOARD',
  'VIEW_OPERATOR_DASHBOARD',
  'VIEW_SECURITY_DASHBOARD',
  'VIEW_ADMIN_DASHBOARD',
  'CREATE_PRODUCTION_LOG',
  'EDIT_PRODUCTION_LOG',
  'APPROVE_PRODUCTION_LOG',
  'REJECT_PRODUCTION_LOG',
  'LOG_MACHINE_DOWNTIME',
  'RESOLVE_MAINTENANCE_TICKET',
  'PERFORM_QC_TEST',
  'APPROVE_QC_RELEASE',
  'GATE_ENTRY_RECORD',
  'DISPATCH_GATEPASS_ISSUE',
  'MANAGE_TASKS',
  'TRIGGER_SAP_SYNC',
  'GENERATE_MIS_REPORTS',
  'EDIT_MASTER_DATA',
  'MANAGE_USER_PERMISSIONS',
  'VIEW_AUDIT_LOGS',
];

export const ROLE_CONFIGS: Record<UserRole, RoleConfig> = {
  plant_head: {
    role: 'plant_head',
    label: 'Plant Head / Unit Head',
    shortLabel: 'Unit Head',
    badge: 'Executive Clearance',
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-800',
    badgeBorder: 'border-purple-300',
    description: 'Complete plant performance oversight, HOD delegation, strategic MIS, executive approvals, and plant-wide KPIs.',
    defaultView: 'EXECUTIVE_DASHBOARD',
    clearanceLevel: 'Level 5 (Full Strategic & Executive)',
    allowedViews: [
      'EXECUTIVE_DASHBOARD',
      'HOD_DASHBOARD',
      'PRODUCTION_ENTRY',
      'MACHINE_MONITORING',
      'MAINTENANCE_DOWNTIME',
      'QUALITY_CONTROL',
      'GATE_ENTRY',
      'LOADING_UNLOADING',
      'TASK_MANAGEMENT',
      'REPORTS_MIS',
      'MASTER_DATA',
    ],
    permissions: [
      'VIEW_EXECUTIVE_DASHBOARD',
      'VIEW_HOD_DASHBOARD',
      'VIEW_SUPERVISOR_DASHBOARD',
      'VIEW_MIS_DASHBOARD',
      'VIEW_SECURITY_DASHBOARD',
      'APPROVE_PRODUCTION_LOG',
      'CREATE_PRODUCTION_LOG',
      'LOG_MACHINE_DOWNTIME',
      'RESOLVE_MAINTENANCE_TICKET',
      'APPROVE_QC_RELEASE',
      'MANAGE_TASKS',
      'GENERATE_MIS_REPORTS',
      'TRIGGER_SAP_SYNC',
      'VIEW_AUDIT_LOGS',
    ],
  },
  super_admin: {
    role: 'super_admin',
    label: 'Super Admin / IT Systems',
    shortLabel: 'Super Admin',
    badge: 'System Admin',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-800',
    badgeBorder: 'border-rose-300',
    description: 'System master configuration, role permission matrix, user account management, SAP RFC settings, and security audit stream.',
    defaultView: 'ADMIN_PORTAL',
    clearanceLevel: 'Level 6 (Root System Administrator)',
    allowedViews: [
      'ADMIN_PORTAL',
      'EXECUTIVE_DASHBOARD',
      'HOD_DASHBOARD',
      'SUPERVISOR_DASHBOARD',
      'MIS_DASHBOARD',
      'OPERATOR_TERMINAL',
      'SECURITY_TERMINAL',
      'PRODUCTION_ENTRY',
      'MACHINE_MONITORING',
      'MAINTENANCE_DOWNTIME',
      'QUALITY_CONTROL',
      'GATE_ENTRY',
      'LOADING_UNLOADING',
      'TASK_MANAGEMENT',
      'REPORTS_MIS',
      'MASTER_DATA',
    ],
    permissions: [
      'VIEW_ADMIN_DASHBOARD',
      'VIEW_EXECUTIVE_DASHBOARD',
      'VIEW_HOD_DASHBOARD',
      'VIEW_SUPERVISOR_DASHBOARD',
      'VIEW_MIS_DASHBOARD',
      'VIEW_SECURITY_DASHBOARD',
      'EDIT_MASTER_DATA',
      'MANAGE_USER_PERMISSIONS',
      'VIEW_AUDIT_LOGS',
      'TRIGGER_SAP_SYNC',
      'GENERATE_MIS_REPORTS',
      'MANAGE_TASKS',
    ],
  },
  hod: {
    role: 'hod',
    label: 'HOD (Head of Department)',
    shortLabel: 'Department HOD',
    badge: 'Departmental Head',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-800',
    badgeBorder: 'border-blue-300',
    description: 'Departmental ops command, shift log approvals, maintenance ticket resolution, QC lot disposition, and team action items.',
    defaultView: 'HOD_DASHBOARD',
    clearanceLevel: 'Level 4 (Departmental Sign-Off Authority)',
    allowedViews: [
      'HOD_DASHBOARD',
      'PRODUCTION_ENTRY',
      'MACHINE_MONITORING',
      'MAINTENANCE_DOWNTIME',
      'QUALITY_CONTROL',
      'TASK_MANAGEMENT',
      'REPORTS_MIS',
    ],
    permissions: [
      'VIEW_HOD_DASHBOARD',
      'APPROVE_PRODUCTION_LOG',
      'CREATE_PRODUCTION_LOG',
      'LOG_MACHINE_DOWNTIME',
      'RESOLVE_MAINTENANCE_TICKET',
      'PERFORM_QC_TEST',
      'APPROVE_QC_RELEASE',
      'MANAGE_TASKS',
      'GENERATE_MIS_REPORTS',
      'VIEW_AUDIT_LOGS',
    ],
  },
  supervisor: {
    role: 'supervisor',
    label: 'Shift Operations Supervisor',
    shortLabel: 'Shift Supervisor',
    badge: 'Floor Operations',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-800',
    badgeBorder: 'border-amber-300',
    description: 'Shift production entry (Day/Night), contractor manpower muster, hourly machine telemetry logs, and line downtime logging.',
    defaultView: 'SUPERVISOR_DASHBOARD',
    clearanceLevel: 'Level 3 (Shift Operations & Data Entry)',
    allowedViews: [
      'SUPERVISOR_DASHBOARD',
      'PRODUCTION_ENTRY',
      'MACHINE_MONITORING',
      'MAINTENANCE_DOWNTIME',
      'GATE_ENTRY',
      'TASK_MANAGEMENT',
    ],
    permissions: [
      'VIEW_SUPERVISOR_DASHBOARD',
      'CREATE_PRODUCTION_LOG',
      'LOG_MACHINE_DOWNTIME',
      'GATE_ENTRY_RECORD',
      'MANAGE_TASKS',
    ],
  },
  mis_analyst: {
    role: 'mis_analyst',
    label: 'MIS / SAP Data Analyst',
    shortLabel: 'MIS Analyst',
    badge: 'Data & SAP Sync',
    badgeBg: 'bg-teal-100',
    badgeText: 'text-teal-800',
    badgeBorder: 'border-teal-300',
    description: 'SAP S/4HANA sync validation, variance discrepancy resolution, automated Excel/PDF generation, and plant analytics.',
    defaultView: 'MIS_DASHBOARD',
    clearanceLevel: 'Level 3 (Analytics & ERP Sync)',
    allowedViews: [
      'MIS_DASHBOARD',
      'REPORTS_MIS',
      'PRODUCTION_ENTRY',
      'MACHINE_MONITORING',
      'TASK_MANAGEMENT',
    ],
    permissions: [
      'VIEW_MIS_DASHBOARD',
      'GENERATE_MIS_REPORTS',
      'TRIGGER_SAP_SYNC',
      'VIEW_AUDIT_LOGS',
      'MANAGE_TASKS',
    ],
  },
  operator: {
    role: 'operator',
    label: 'Machine Floor Operator',
    shortLabel: 'Line Operator',
    badge: 'Line Floor Terminal',
    badgeBg: 'bg-indigo-100',
    badgeText: 'text-indigo-800',
    badgeBorder: 'border-indigo-300',
    description: 'Dedicated machine terminal, live line speed & heat monitors, current batch counter, and 1-click breakdown alert.',
    defaultView: 'OPERATOR_DASHBOARD',
    clearanceLevel: 'Level 1 (Floor Terminal Access)',
    allowedViews: [
      'OPERATOR_DASHBOARD',
      'MACHINE_MONITORING',
      'MAINTENANCE_DOWNTIME',
      'TASK_MANAGEMENT',
    ],
    permissions: [
      'VIEW_OPERATOR_DASHBOARD',
      'LOG_MACHINE_DOWNTIME',
    ],
  },
  security_officer: {
    role: 'security_officer',
    label: 'Plant Security & Gate Officer',
    shortLabel: 'Security Officer',
    badge: 'Security Clearance',
    badgeBg: 'bg-slate-200',
    badgeText: 'text-slate-800',
    badgeBorder: 'border-slate-400',
    description: 'Main ingress/egress gate logging, contractor biometric labor attendance verification, weighbridge gross/tare, and truck passes.',
    defaultView: 'SECURITY_DASHBOARD',
    clearanceLevel: 'Level 2 (Ingress & Logistics Security)',
    allowedViews: [
      'SECURITY_DASHBOARD',
      'GATE_ENTRY',
      'LOADING_UNLOADING',
      'TASK_MANAGEMENT',
    ],
    permissions: [
      'VIEW_SECURITY_DASHBOARD',
      'GATE_ENTRY_RECORD',
      'DISPATCH_GATEPASS_ISSUE',
      'MANAGE_TASKS',
    ],
  },
};

export function getRoleConfig(role: UserRole): RoleConfig {
  return ROLE_CONFIGS[role] || ROLE_CONFIGS.plant_head;
}

export function hasPermission(user: User | null | undefined, permission: Permission): boolean {
  if (!user) return false;
  if (user.role === 'super_admin') return true;
  const config = getRoleConfig(user.role);
  if (config.permissions.includes(permission)) return true;
  if (user.permissions && user.permissions.includes(permission)) return true;
  return false;
}

export function canAccessView(user: User | null | undefined, viewKey: string): boolean {
  if (!user) return false;
  if (user.role === 'super_admin') return true;
  const config = getRoleConfig(user.role);
  return config.allowedViews.includes(viewKey);
}

export function getDefaultDashboardForUser(user: User | null | undefined): string {
  if (!user) return 'EXECUTIVE_DASHBOARD';
  const config = getRoleConfig(user.role);
  return config.defaultView;
}
