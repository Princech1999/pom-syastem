import React, { useState } from 'react';
import {
  Shield,
  KeyRound,
  UserCheck,
  Building2,
  Lock,
  ArrowRight,
  Sparkles,
  Layers,
  Cpu,
  Wrench,
  FlaskConical,
  Clock,
  DoorOpen,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { User, UserRole } from '../../types/poms';
import { getRoleConfig, ROLE_CONFIGS } from '../../utils/rbac';

export const LoginPortal: React.FC = () => {
  const { users, login, loginWithCredentials } = usePOMS();
  const [selectedUser, setSelectedUser] = useState<User | null>(users[0] || null);
  const [identifier, setIdentifier] = useState('');
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loginMode, setLoginMode] = useState<'persona' | 'manual'>('persona');

  const handlePersonaSelect = (user: User) => {
    setSelectedUser(user);
    setErrorMsg(null);
  };

  const handlePersonaLogin = () => {
    if (selectedUser) {
      login(selectedUser);
    }
  };

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setErrorMsg('Please enter your Employee Code or Email.');
      return;
    }
    const result = loginWithCredentials(identifier, pin);
    if (!result.success) {
      setErrorMsg(result.error || 'Authentication failed. Check credentials.');
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'plant_head':
        return Building2;
      case 'super_admin':
        return Shield;
      case 'hod':
        return Layers;
      case 'supervisor':
        return Clock;
      case 'mis_analyst':
        return FileSpreadsheet;
      case 'operator':
        return Cpu;
      case 'security_officer':
        return DoorOpen;
      default:
        return UserCheck;
    }
  };

  return (
    <div className="min-h-screen w-screen bg-slate-950 text-slate-100 flex flex-col justify-between overflow-x-hidden">
      {/* Top Bar Header */}
      <header className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-black text-xl text-white shadow-lg shadow-blue-600/30">
            P
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg text-white tracking-tight">POMS Enterprise</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                RBAC v2.4
              </span>
            </div>
            <p className="text-xs text-slate-400">Plant Operations Management & MIS Operating System</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
            <button
              onClick={() => setLoginMode('persona')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                loginMode === 'persona'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              1-Click Persona Access
            </button>
            <button
              onClick={() => setLoginMode('manual')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                loginMode === 'manual'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Credentials / PIN Login
            </button>
          </div>
        </div>
      </header>

      {/* Main Authentication Arena */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6 lg:p-8 flex flex-col justify-center">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h1 className="text-3xl font-black text-white tracking-tight sm:text-4xl">
            Enterprise Role-Based Access Portal
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Select a verified manufacturing plant persona to launch their tailored role cockpit,
            permission matrix, and department workflows.
          </p>
        </div>

        {loginMode === 'persona' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Persona Grid (8 Cols) */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {users.map((user) => {
                const config = getRoleConfig(user.role);
                const isSelected = selectedUser?.id === user.id;
                const IconComp = getRoleIcon(user.role);

                return (
                  <div
                    key={user.id}
                    id={`persona-card-${user.id}`}
                    onClick={() => handlePersonaSelect(user)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                      isSelected
                        ? 'bg-blue-950/40 border-blue-500 shadow-lg shadow-blue-500/10 ring-1 ring-blue-500'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${config.badgeBg} ${config.badgeText}`}>
                          {config.shortLabel}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">{user.employeeCode || user.id}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200 shrink-0">
                          <IconComp className="w-5 h-5 text-blue-400" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-white truncate">{user.name}</h3>
                          <p className="text-xs text-slate-400 truncate">{user.designation || user.department}</p>
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {config.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Dept: <strong className="text-slate-300 font-semibold">{user.department}</strong></span>
                      <span className="font-mono text-blue-400 font-bold flex items-center gap-1">
                        PIN: {user.pin || '1234'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right: Selected Persona Detail & Launch Cockpit (4 Cols) */}
            <div className="lg:col-span-4 bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl flex flex-col justify-between">
              {selectedUser ? (
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Active Clearance Selected
                    </span>
                    <span className="flex h-2.5 w-2.5 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                  </div>

                  <div className="mt-5 flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-black text-xl">
                      {selectedUser.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <h2 className="text-base font-black text-white">{selectedUser.name}</h2>
                      <p className="text-xs font-semibold text-blue-400">{selectedUser.designation}</p>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">{selectedUser.email}</p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex justify-between items-center text-xs">
                      <span className="text-slate-400">Security Clearance</span>
                      <span className="font-bold text-slate-200">
                        {getRoleConfig(selectedUser.role).clearanceLevel}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex justify-between items-center text-xs">
                      <span className="text-slate-400">Assigned Complex</span>
                      <span className="font-bold text-slate-200">Unit 1 Complex (PLT-01)</span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex justify-between items-center text-xs">
                      <span className="text-slate-400">Landing Cockpit</span>
                      <span className="font-bold text-blue-400 font-mono">
                        {getRoleConfig(selectedUser.role).defaultView}
                      </span>
                    </div>
                  </div>

                  {/* Permissions Checklist */}
                  <div className="mt-5">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                      Authorized Capabilities ({getRoleConfig(selectedUser.role).permissions.length})
                    </span>
                    <div className="space-y-1 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                      {getRoleConfig(selectedUser.role).permissions.map((perm, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-[11px] text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="font-mono truncate">{perm.replace(/_/g, ' ')}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8">
                    <button
                      id="launch-persona-btn"
                      onClick={handlePersonaLogin}
                      className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer group"
                    >
                      <span>Launch {getRoleConfig(selectedUser.role).shortLabel} Dashboard</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <p className="text-center text-[11px] text-slate-500 mt-2">
                      Secure authentication recorded to plant audit log.
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          /* Manual Login Mode */
          <div className="max-w-md mx-auto w-full bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 mx-auto flex items-center justify-center mb-3">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-white">Employee Sign-In</h2>
              <p className="text-xs text-slate-400">Enter your assigned Employee ID or Email and PIN</p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center gap-2 text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleManualLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Employee Code / Work Email
                </label>
                <input
                  type="text"
                  id="login-identifier"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. EMP-1001 or rajesh.sharma@poms.corp"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white placeholder-slate-600 focus:outline-hidden focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Security PIN / Passcode
                </label>
                <input
                  type="password"
                  id="login-pin"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter 4-digit PIN (e.g. 1234)"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white placeholder-slate-600 focus:outline-hidden focus:border-blue-500 font-mono"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  id="submit-manual-login"
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-lg shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Authenticate & Enter Plant OS</span>
                </button>
              </div>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-800 text-xs text-slate-400">
              <span className="font-bold text-slate-300 block mb-2">Quick Test Logins:</span>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => { setIdentifier('EMP-1001'); setPin('1234'); }}
                  className="p-1.5 bg-slate-950 rounded hover:bg-slate-800 text-left truncate"
                >
                  Plant Head: EMP-1001
                </button>
                <button
                  type="button"
                  onClick={() => { setIdentifier('EMP-1003'); setPin('1111'); }}
                  className="p-1.5 bg-slate-950 rounded hover:bg-slate-800 text-left truncate"
                >
                  HOD Prod: EMP-1003
                </button>
                <button
                  type="button"
                  onClick={() => { setIdentifier('EMP-1006'); setPin('4444'); }}
                  className="p-1.5 bg-slate-950 rounded hover:bg-slate-800 text-left truncate"
                >
                  Supervisor: EMP-1006
                </button>
                <button
                  type="button"
                  onClick={() => { setIdentifier('EMP-1009'); setPin('7777'); }}
                  className="p-1.5 bg-slate-950 rounded hover:bg-slate-800 text-left truncate"
                >
                  Operator: EMP-1009
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer Info */}
      <footer className="px-6 py-3 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-500">
        POMS v2.4 Enterprise Manufacturing Execution System &bull; Active Plant: Unit 1 Complex &bull; Strict Role-Based Access Control Enforced
      </footer>
    </div>
  );
};
