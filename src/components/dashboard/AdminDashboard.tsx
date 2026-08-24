import React, { useState } from 'react';
import {
  Shield,
  KeyRound,
  Users,
  Database,
  Lock,
  CheckCircle2,
  XCircle,
  Activity,
  History,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { ROLE_CONFIGS, PERMISSIONS_LIST, getRoleConfig } from '../../utils/rbac';
import { UserRole } from '../../types/poms';

export const AdminDashboard: React.FC = () => {
  const {
    currentUser,
    users,
    setCurrentUser,
    auditLogs,
    plants,
    machines,
    skus,
    contractors,
    labourEmployees,
    resetToDemoBaseline,
  } = usePOMS();

  const [activeTab, setActiveTab] = useState<'matrix' | 'users' | 'audit'>('matrix');
  const [filterModule, setFilterModule] = useState('ALL');

  const filteredLogs = filterModule === 'ALL'
    ? auditLogs.slice(0, 15)
    : auditLogs.filter((l) => l.module === filterModule).slice(0, 15);

  const rolesList: UserRole[] = [
    'plant_head',
    'super_admin',
    'hod',
    'supervisor',
    'mis_analyst',
    'operator',
    'security_officer',
  ];

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-slate-900 rounded-2xl p-6 lg:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/30 text-purple-200 border border-purple-400/40">
              System Administration &amp; Security Master
            </span>
            <span className="text-xs text-slate-300">&bull; Clearance: Tier 1 Root</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black tracking-tight">
            Security &amp; RBAC Control Matrix &mdash; {currentUser.name}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Configure role access permissions, oversee employee credentials, and review immutable audit compliance streams.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={resetToDemoBaseline}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            <span>Reset Demo Baseline</span>
          </button>
        </div>
      </div>

      {/* System Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active System Personas</span>
            <span className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{users.length} Users</p>
          <p className="text-xs text-slate-500 mt-1">Across 7 role tiers</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Master Data Records</span>
            <span className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Database className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">
            {machines.length + skus.length + contractors.length + labourEmployees.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">20 Machines &bull; 8 SKUs &bull; 20 Labour</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Compliance Audit Logs</span>
            <span className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <History className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-2">{auditLogs.length} Events</p>
          <p className="text-xs text-slate-500 mt-1">100% immutable tracking</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Security State</span>
            <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Shield className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-indigo-700 mt-2">Active RBAC</p>
          <p className="text-xs text-emerald-600 font-semibold mt-1">Zero permission violations</p>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('matrix')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'matrix'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Role Permission Matrix
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              User Personas &amp; PIN Registry
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'audit'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Live Security Audit Stream
            </button>
          </div>
        </div>

        {/* Tab 1: Role Permission Matrix */}
        {activeTab === 'matrix' && (
          <div className="mt-6">
            <div className="mb-4">
              <h2 className="text-sm font-black text-slate-900">Enterprise RBAC Access Control Matrix</h2>
              <p className="text-xs text-slate-500">
                Detailed mapping of user roles to granular execution capabilities across plant operational modules.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 font-bold">
                    <th className="py-3 px-4 min-w-[220px]">Permission / Capability</th>
                    {rolesList.map((r) => {
                      const cfg = getRoleConfig(r);
                      return (
                        <th key={r} className="py-3 px-3 text-center min-w-[110px]">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${cfg.badgeBg} ${cfg.badgeText}`}>
                            {cfg.shortLabel}
                          </span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {PERMISSIONS_LIST.map((perm) => (
                    <tr key={perm} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-bold text-slate-900 font-sans">
                        {perm.replace(/_/g, ' ')}
                      </td>
                      {rolesList.map((r) => {
                        const cfg = getRoleConfig(r);
                        const hasPerm = cfg.permissions.includes(perm);
                        return (
                          <td key={r} className="py-2.5 px-3 text-center">
                            {hasPerm ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                            ) : (
                              <span className="text-slate-300 font-sans">&mdash;</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: User Personas & Credentials */}
        {activeTab === 'users' && (
          <div className="mt-6 space-y-4">
            <div className="mb-4">
              <h2 className="text-sm font-black text-slate-900">User Directory &amp; Assigned Roles</h2>
              <p className="text-xs text-slate-500">
                Switch active operational persona or inspect login credentials.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {users.map((u) => {
                const cfg = getRoleConfig(u.role);
                const isCurrent = currentUser.id === u.id;

                return (
                  <div
                    key={u.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-purple-50/40 border-purple-400 ring-1 ring-purple-400'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${cfg.badgeBg} ${cfg.badgeText}`}>
                          {cfg.shortLabel}
                        </span>
                        <span className="text-xs font-mono text-slate-500">{u.employeeCode}</span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900">{u.name}</h3>
                      <p className="text-xs text-slate-500">{u.designation || u.department}</p>
                      <p className="text-[11px] font-mono text-slate-400 mt-1">{u.email}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="font-mono text-purple-700 font-bold">PIN: {u.pin || '1234'}</span>
                      {isCurrent ? (
                        <span className="text-[11px] font-bold text-purple-700">Currently Active</span>
                      ) : (
                        <button
                          onClick={() => setCurrentUser(u)}
                          className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] rounded-md cursor-pointer transition-all"
                        >
                          Switch to User
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Security Audit Log Stream */}
        {activeTab === 'audit' && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-black text-slate-900">Plant System Audit Trail</h2>
                <p className="text-xs text-slate-500">Immutable chronological record of all user actions, logins, and approvals</p>
              </div>

              <select
                value={filterModule}
                onChange={(e) => setFilterModule(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700"
              >
                <option value="ALL">All Modules</option>
                <option value="Daily Production">Daily Production</option>
                <option value="SAP Sync">SAP Sync</option>
                <option value="Gate Entry">Gate Entry</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Master Data">Master Data / Auth</option>
              </select>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {filteredLogs.map((log) => (
                <div key={log.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.action === 'CREATE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : log.action === 'UPDATE'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {log.action}
                      </span>
                      <span className="font-bold text-slate-900">{log.module}</span>
                      <span className="text-slate-400 font-mono text-[11px]">{log.timestamp}</span>
                    </div>
                    <p className="text-slate-600 mt-1">{log.comments}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-bold text-slate-800 block">{log.user}</span>
                    <span className="text-[10px] text-slate-400 font-mono uppercase">{log.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
