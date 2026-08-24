import React from 'react';
import { ShieldAlert, ArrowLeft, Lock, UserCheck } from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { canAccessView, getRoleConfig, getDefaultDashboardForUser } from '../../utils/rbac';

interface PermissionGuardProps {
  viewKey: string;
  children: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({ viewKey, children }) => {
  const { currentUser, setCurrentView } = usePOMS();

  const isAllowed = canAccessView(currentUser, viewKey);

  if (!isAllowed) {
    const userRoleConfig = getRoleConfig(currentUser.role);
    const defaultView = getDefaultDashboardForUser(currentUser);

    return (
      <div className="min-h-[80vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-xl p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
            Access Clearance Restricted
          </span>

          <h2 className="mt-4 text-xl font-black text-slate-900">
            Unauthorized Role Access
          </h2>

          <p className="mt-2 text-xs text-slate-600 leading-relaxed">
            Your current role as <strong className="text-slate-900 font-semibold">{userRoleConfig.label}</strong> ({userRoleConfig.clearanceLevel}) does not have security clearance for the requested module (<code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-rose-700 font-bold">{viewKey}</code>).
          </p>

          <div className="my-6 p-4 rounded-xl bg-slate-50 border border-slate-200 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Active User:</span>
              <span className="font-bold text-slate-900">{currentUser.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Department:</span>
              <span className="font-bold text-slate-900">{currentUser.department}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Assigned Dashboard:</span>
              <span className="font-mono font-bold text-blue-700">{defaultView}</span>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => setCurrentView(defaultView)}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to My Role Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
