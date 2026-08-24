import React, { useState } from 'react';
import {
  Cpu,
  Flame,
  Gauge,
  AlertOctagon,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  FileSpreadsheet,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';

export const OperatorDashboard: React.FC = () => {
  const {
    currentUser,
    machines,
    skus,
    reportBreakdown,
    setCurrentView,
  } = usePOMS();

  const [selectedMachineId, setSelectedMachineId] = useState<string>(machines[0]?.id || 'MCH-01');
  const [showBreakdownModal, setShowBreakdownModal] = useState(false);
  const [breakdownCategory, setBreakdownCategory] = useState('Mechanical');
  const [breakdownSeverity, setBreakdownSeverity] = useState<'Critical' | 'Major' | 'Minor'>('Critical');
  const [breakdownDesc, setBreakdownDesc] = useState('');
  const [alertSuccess, setAlertSuccess] = useState(false);

  const activeMachine = machines.find((m) => m.id === selectedMachineId) || machines[0];

  const handleTriggerBreakdown = (e: React.FormEvent) => {
    e.preventDefault();
    if (!breakdownDesc.trim()) return;

    reportBreakdown({
      machineId: activeMachine.id,
      machineCode: activeMachine.code,
      department: 'Production',
      reportedBy: `${currentUser.name} (Operator)`,
      severity: breakdownSeverity,
      category: breakdownCategory,
      issueDescription: breakdownDesc,
    });

    setShowBreakdownModal(false);
    setBreakdownDesc('');
    setAlertSuccess(true);
    setTimeout(() => setAlertSuccess(false), 5000);
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Industrial Machine Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
              Floor Terminal Access
            </span>
            <span className="text-xs text-slate-400">&bull; Operator: <strong>{currentUser.name}</strong></span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black tracking-tight">
            Assigned Line: {activeMachine.code} &mdash; {activeMachine.name}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Group: {activeMachine.group} &bull; Location: {activeMachine.location} &bull; Rated Speed: {activeMachine.ratedSpeedPerHour} units/hr
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <select
            value={selectedMachineId}
            onChange={(e) => setSelectedMachineId(e.target.value)}
            className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 focus:outline-hidden focus:border-blue-500"
          >
            {machines.map((m) => (
              <option key={m.id} value={m.id}>
                {m.code} - {m.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowBreakdownModal(true)}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-xl shadow-lg shadow-rose-600/30 flex items-center gap-2 transition-all cursor-pointer animate-pulse"
          >
            <AlertOctagon className="w-4 h-4" />
            <span>Emergency Stoppage Alert</span>
          </button>
        </div>
      </div>

      {alertSuccess && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs font-bold flex items-center gap-2">
          <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0" />
          <span>Emergency Breakdown Ticket logged and dispatched to Maintenance HOD &amp; Technicians!</span>
        </div>
      )}

      {/* Industrial Machine Telemetry Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Line Speed */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs text-center flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>OPERATING SPEED</span>
            <Gauge className="w-4 h-4 text-blue-600" />
          </div>
          <div className="my-4">
            <p className="text-4xl font-black text-slate-900 font-mono">
              {activeMachine.status === 'Running' ? (activeMachine.ratedSpeedPerHour * 0.94).toFixed(0) : '0'}
            </p>
            <span className="text-xs text-slate-400 font-semibold">RPM / Bags/hr</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                activeMachine.status === 'Running' ? 'bg-blue-600' : 'bg-slate-300'
              }`}
              style={{ width: activeMachine.status === 'Running' ? '94%' : '0%' }}
            ></div>
          </div>
        </div>

        {/* Machine Status */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs text-center flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>LINE HEALTH</span>
            <Cpu className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="my-4">
            <span className={`inline-block px-3 py-1 rounded-full text-base font-black ${
              activeMachine.status === 'Running'
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : activeMachine.status === 'Breakdown'
                ? 'bg-rose-100 text-rose-800 border border-rose-300 animate-pulse'
                : 'bg-amber-100 text-amber-800 border border-amber-300'
            }`}>
              {activeMachine.status}
            </span>
            <p className="text-xs text-slate-400 mt-2">Motor Current: 38.4 A</p>
          </div>
          <span className="text-[11px] text-slate-500">Vibration normal &bull; Drive healthy</span>
        </div>

        {/* Extruder Zone Temps */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>HEATER ZONES</span>
            <Flame className="w-4 h-4 text-orange-600" />
          </div>
          <div className="grid grid-cols-2 gap-2 my-2 text-center font-mono">
            <div className="bg-slate-50 p-2 rounded border border-slate-200">
              <span className="text-[10px] text-slate-500 block">Z1 Feed</span>
              <strong className="text-xs text-slate-900">225°C</strong>
            </div>
            <div className="bg-slate-50 p-2 rounded border border-slate-200">
              <span className="text-[10px] text-slate-500 block">Z2 Barrel</span>
              <strong className="text-xs text-slate-900">238°C</strong>
            </div>
            <div className="bg-slate-50 p-2 rounded border border-slate-200">
              <span className="text-[10px] text-slate-500 block">Z3 Adapter</span>
              <strong className="text-xs text-slate-900">242°C</strong>
            </div>
            <div className="bg-slate-50 p-2 rounded border border-slate-200">
              <span className="text-[10px] text-slate-500 block">Z4 Die</span>
              <strong className="text-xs text-slate-900">245°C</strong>
            </div>
          </div>
          <span className="text-[10px] text-emerald-600 text-center font-semibold">PID within &plusmn;2°C of target</span>
        </div>

        {/* Current Batch Progress */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between text-center">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>SHIFT BATCH PROGRESS</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="my-3">
            <p className="text-3xl font-black text-indigo-700 font-mono">14,250</p>
            <span className="text-xs text-slate-500">Bags Produced (Target: 16,000)</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div className="bg-indigo-600 h-full rounded-full" style={{ width: '89%' }}></div>
          </div>
        </div>
      </div>

      {/* Breakdown Modal */}
      {showBreakdownModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-rose-200">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">Report Emergency Line Breakdown</h3>
                <p className="text-xs text-slate-500">Machine: {activeMachine.code} ({activeMachine.name})</p>
              </div>
            </div>

            <form onSubmit={handleTriggerBreakdown} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Stoppage Category</label>
                  <select
                    value={breakdownCategory}
                    onChange={(e) => setBreakdownCategory(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs font-medium"
                  >
                    <option value="Mechanical">Mechanical (Roll/Gear/Belt)</option>
                    <option value="Electrical">Electrical / Motor / Drive</option>
                    <option value="Heater / Thermocouple">Heater / Thermocouple</option>
                    <option value="Hydraulic / Pneumatic">Hydraulic / Pneumatic</option>
                    <option value="Tape Jam / Snapping">Tape Jam / Snapping</option>
                    <option value="Operator Error">Operator Error</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Severity Level</label>
                  <select
                    value={breakdownSeverity}
                    onChange={(e) => setBreakdownSeverity(e.target.value as any)}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs font-medium"
                  >
                    <option value="Critical">Critical (Line Completely Halted)</option>
                    <option value="Major">Major (Running at Reduced Speed)</option>
                    <option value="Minor">Minor (Warning Alarm)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Issue Description &amp; Symptoms</label>
                <textarea
                  value={breakdownDesc}
                  onChange={(e) => setBreakdownDesc(e.target.value)}
                  placeholder="e.g. Extruder main screw motor tripped with overload error code E-04..."
                  rows={3}
                  required
                  className="w-full p-3 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBreakdownModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-lg shadow-md cursor-pointer"
                >
                  Broadcast Emergency Alarm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
