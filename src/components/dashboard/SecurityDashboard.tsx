import React, { useState } from 'react';
import {
  DoorOpen,
  Truck,
  Users,
  ShieldCheck,
  Plus,
  Scale,
  Clock,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  QrCode,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';

export const SecurityDashboard: React.FC = () => {
  const {
    currentUser,
    gateEntries,
    labourEmployees,
    loadingRecords,
    addGateEntry,
    setCurrentView,
  } = usePOMS();

  const [showGateInModal, setShowGateInModal] = useState(false);
  const [labourIdInput, setLabourIdInput] = useState('');
  const [punchSuccess, setPunchSuccess] = useState<string | null>(null);

  // Stats
  const activeTrucksInYard = loadingRecords.filter((r) => r.stage !== 'Dispatched');
  const todayGateEntries = gateEntries.slice(0, 10);
  const totalPresentLabour = labourEmployees.filter((l) => l.status === 'Present').length;

  const handleLabourPunch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!labourIdInput.trim()) return;

    const matched = labourEmployees.find(
      (l) => l.labourCode.toLowerCase() === labourIdInput.trim().toLowerCase() || l.id.toLowerCase() === labourIdInput.trim().toLowerCase()
    );

    if (matched) {
      addGateEntry({
        entityType: 'Contractor_Labour',
        referenceId: matched.id,
        entityName: matched.name,
        companyName: matched.contractorName,
        entryType: 'IN',
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        securityGuardName: currentUser.name,
        remarks: 'Biometric Gate Punch Validated',
      });
      setPunchSuccess(`Verified IN: ${matched.name} (${matched.contractorName}) - ${matched.labourCode}`);
      setLabourIdInput('');
      setTimeout(() => setPunchSuccess(null), 4000);
    } else {
      alert('Labour ID not found in master records.');
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 lg:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/40">
              Plant Perimeter &amp; Gate Control Terminal
            </span>
            <span className="text-xs text-slate-300">&bull; Main Ingress Gate 1</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black tracking-tight">
            Security Officer &mdash; {currentUser.name}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Authorize vehicle ingress passes, verify contractor muster headcount, and record weighbridge movements.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setCurrentView('GATE_ENTRY')}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Vehicle Gate Pass</span>
          </button>
          <button
            onClick={() => setCurrentView('LABOUR_ATTENDANCE')}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            <span>Contractor Muster Roll</span>
          </button>
        </div>
      </div>

      {punchSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{punchSuccess}</span>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Vehicles in Plant Yard</span>
            <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Truck className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-indigo-700 mt-2">{activeTrucksInYard.length}</p>
          <p className="text-xs text-slate-500 mt-1">Active bay loading / weighbridge</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Verified Manpower</span>
            <span className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-2">{totalPresentLabour}</p>
          <p className="text-xs text-slate-500 mt-1">Contractor staff clocked on premises</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Weighbridge Clearances</span>
            <span className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Scale className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">12</p>
          <p className="text-xs text-slate-500 mt-1">Tare &amp; Gross weight tickets verified</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gate Incidents</span>
            <span className="p-2 rounded-lg bg-slate-50 text-slate-600">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">0</p>
          <p className="text-xs text-emerald-600 font-semibold mt-1">All perimeter zones secure</p>
        </div>
      </div>

      {/* Main Security Operations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Quick Labour Ingress Punch Scanner (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <QrCode className="w-5 h-5 text-indigo-600" />
              <h2 className="text-sm font-black text-slate-900">Contractor Biometric Entry Terminal</h2>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Scan barcode or enter Labour Code (e.g. <code>LBR-001</code> to <code>LBR-020</code>) for instant turnstile verification.
            </p>

            <form onSubmit={handleLabourPunch} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Labour ID / Code</label>
                <input
                  type="text"
                  value={labourIdInput}
                  onChange={(e) => setLabourIdInput(e.target.value)}
                  placeholder="e.g. LBR-005"
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-sm font-mono font-bold uppercase focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Validate &amp; Clock In</span>
              </button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500">
            <span className="font-bold text-slate-700 block mb-1">Quick Sample Codes:</span>
            <div className="flex flex-wrap gap-1 font-mono text-[11px]">
              {['LBR-001', 'LBR-002', 'LBR-003', 'LBR-004'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLabourIdInput(code)}
                  className="px-2 py-1 bg-slate-100 rounded hover:bg-slate-200 text-slate-800"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Yard Ingress Queue (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-xs p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-black text-slate-900">Live Yard Ingress &amp; Gate Activity Stream</h2>
              <p className="text-xs text-slate-500">Real-time log of security gate checks, vehicle dispatches, and visitor movements</p>
            </div>
            <button
              onClick={() => setCurrentView('GATE_ENTRY')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
            >
              All Passes &rarr;
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {todayGateEntries.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No gate logs recorded yet today.</p>
            ) : (
              todayGateEntries.map((entry) => (
                <div key={entry.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className={`p-2 rounded-lg ${
                      entry.entryType === 'IN' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                    }`}>
                      {entry.entryType === 'IN' ? <DoorOpen className="w-4 h-4" /> : <Truck className="w-4 h-4" />}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{entry.entityName}</span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-slate-100 text-slate-700 font-mono">
                          {entry.entityType}
                        </span>
                      </div>
                      <p className="text-slate-500 text-[11px]">
                        {entry.companyName} &bull; Guard: {entry.securityGuardName}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      entry.entryType === 'IN' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      GATE {entry.entryType}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-mono mt-0.5">
                      {entry.timestamp.substring(11, 16)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
