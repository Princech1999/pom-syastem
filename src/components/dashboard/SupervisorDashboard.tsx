import React, { useState } from 'react';
import {
  Clock,
  Cpu,
  Users,
  FileSpreadsheet,
  AlertTriangle,
  CheckSquare,
  Plus,
  ArrowRight,
  TrendingUp,
  Flame,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';

export const SupervisorDashboard: React.FC = () => {
  const {
    currentUser,
    machines,
    productionRecords,
    kpis,
    gateEntries,
    tasks,
    selectedDate,
    selectedShift,
    setCurrentView,
  } = usePOMS();

  const [checklist, setChecklist] = useState([
    { id: 1, text: 'Raw material PP/HDPE granule hopper level verified (>70%)', done: true },
    { id: 2, text: 'Extruder Zone 1-4 heat profiles checked against SKU spec', done: true },
    { id: 3, text: 'Contractor labor attendance biometric punches validated', done: true },
    { id: 4, text: 'Line scrap bins tared and zeroed for waste monitoring', done: false },
    { id: 5, text: 'Loom shuttle tension and bobbin feed visual check complete', done: false },
  ]);

  const toggleCheck = (id: number) => {
    setChecklist((prev) =>
      prev.map((c) => (c.id === id ? { ...c, done: !c.done } : c))
    );
  };

  const todayRecords = productionRecords.filter((r) => r.date === selectedDate);
  const loggedMachinesCount = todayRecords.length;
  const pendingLogsheetCount = Math.max(0, machines.length - loggedMachinesCount);

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Shift Banner */}
      <div className="bg-gradient-to-r from-amber-700 via-amber-800 to-slate-900 rounded-2xl p-6 lg:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-400 text-amber-950 font-mono">
              SHIFT OPERATIONS DECK
            </span>
            <span className="text-xs text-amber-200">
              Active Shift: <strong>{selectedShift === 'NIGHT' ? 'Night Shift (20:00 - 08:00)' : 'Day Shift (08:00 - 20:00)'}</strong>
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black tracking-tight">
            Supervisor {currentUser.name}
          </h1>
          <p className="text-sm text-amber-100 mt-1">
            Plant Unit 1 Complex &bull; 20 Production Lines Floor Supervisor Operations
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setCurrentView('PRODUCTION_ENTRY')}
            className="px-4 py-2.5 bg-white hover:bg-slate-100 text-amber-950 font-black text-xs rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-700" />
            <span>Enter Daily Shift Log</span>
          </button>
          <button
            onClick={() => setCurrentView('MAINTENANCE_DOWNTIME')}
            className="px-4 py-2.5 bg-amber-900/80 hover:bg-amber-900 text-amber-100 border border-amber-500/40 font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            <span>Log Stoppage</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lines Running</span>
            <span className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <Cpu className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">
            {kpis.machinesRunning} <span className="text-xs text-slate-500 font-normal">/ {kpis.totalMachines} lines</span>
          </p>
          <div className="mt-2 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full"
              style={{ width: `${(kpis.machinesRunning / kpis.totalMachines) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Shift Output (Actual MT)</span>
            <span className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-blue-700 mt-2">{kpis.todayProductionMT.toFixed(2)} MT</p>
          <p className="text-xs text-slate-500 mt-1">Target: {kpis.todayTargetMT.toFixed(2)} MT ({kpis.targetAchievementPercent}%)</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Floor Labor Present</span>
            <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{kpis.presentManpower} Workers</p>
          <p className="text-xs text-emerald-600 font-semibold mt-1">{kpis.attendancePercent}% shift muster</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Logsheet Completion</span>
            <span className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <FileSpreadsheet className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-amber-700 mt-2">
            {loggedMachinesCount} <span className="text-xs text-slate-500 font-normal">/ {machines.length} Done</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {pendingLogsheetCount > 0 ? `${pendingLogsheetCount} lines pending entry` : 'All 20 lines logged'}
          </p>
        </div>
      </div>

      {/* Main Supervisor Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Machine Line Status Board (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-xs p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-black text-slate-900">Floor Line Status Matrix (20 Machines)</h2>
              <p className="text-xs text-slate-500">Live operational status and production pace per machine line</p>
            </div>
            <button
              onClick={() => setCurrentView('MACHINE_MONITORING')}
              className="text-xs font-bold text-blue-600 hover:text-blue-800"
            >
              Full Floor Telemetry &rarr;
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
            {machines.map((m) => {
              const record = todayRecords.find((r) => r.machineId === m.id);
              const isDone = !!record;
              const isDown = m.status === 'Breakdown';

              return (
                <div
                  key={m.id}
                  className={`p-3 rounded-lg border text-center transition-all ${
                    isDown
                      ? 'bg-rose-50 border-rose-300'
                      : isDone
                      ? 'bg-emerald-50/50 border-emerald-300'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <span className="text-xs font-black text-slate-900 block">{m.code}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded mt-1 inline-block ${
                    m.status === 'Running'
                      ? 'bg-emerald-100 text-emerald-800'
                      : m.status === 'Breakdown'
                      ? 'bg-rose-100 text-rose-800 animate-pulse'
                      : 'bg-slate-200 text-slate-700'
                  }`}>
                    {m.status}
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-1">
                    {isDone ? `${record.totalActualMT.toFixed(1)} MT` : 'Not logged'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Shift Handover Checklist (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-amber-600" />
                <span>Shift Handover Checklist</span>
              </h2>
              <span className="text-xs font-bold text-slate-500">
                {checklist.filter((c) => c.done).length}/{checklist.length}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  onClick={() => toggleCheck(item.id)}
                  className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer select-none p-2 rounded hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() => toggleCheck(item.id)}
                    className="mt-0.5 rounded text-amber-600 focus:ring-amber-500 h-4 w-4"
                  />
                  <span className={item.done ? 'line-through text-slate-400' : 'font-medium'}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <button
              onClick={() => setCurrentView('PRODUCTION_ENTRY')}
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Go to Daily Production Entry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
