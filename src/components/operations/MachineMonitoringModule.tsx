import React, { useState } from 'react';
import {
  Cpu,
  Play,
  Pause,
  AlertOctagon,
  Wrench,
  Clock,
  CheckCircle2,
  TrendingUp,
  Layers,
  Filter,
  Plus,
  ArrowUpRight,
  Sparkles,
  Search,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { Machine, MachineStatus } from '../../types/poms';
import { SHUTDOWN_REASONS } from '../../data/mockMasterData';

export const MachineMonitoringModule: React.FC = () => {
  const { machines, updateMachineStatus, reportBreakdown, skus, currentUser } = usePOMS();

  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMachineDrawer, setActiveMachineDrawer] = useState<Machine | null>(null);

  // Status Change Modal State
  const [statusModalMachine, setStatusModalMachine] = useState<Machine | null>(null);
  const [targetStatus, setTargetStatus] = useState<MachineStatus>('Running');
  const [downtimeReason, setDowntimeReason] = useState<string>(SHUTDOWN_REASONS[0]);
  const [issueDescription, setIssueDescription] = useState<string>('');

  const groups = ['ALL', 'Extrusion', 'Weaving Loom', 'Lamination', 'Printing Press', 'Bag Conversion', 'Slitting & Cutting'];

  const filteredMachines = machines.filter((m) => {
    const matchesGroup = selectedGroup === 'ALL' || m.group === selectedGroup;
    const matchesStatus = selectedStatus === 'ALL' || m.status === selectedStatus;
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGroup && matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: MachineStatus) => {
    switch (status) {
      case 'Running':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
            Running
          </span>
        );
      case 'Stopped':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <Pause className="h-2.5 w-2.5 mr-1 text-amber-600" />
            Stopped
          </span>
        );
      case 'Breakdown':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-300 animate-pulse">
            <AlertOctagon className="h-2.5 w-2.5 mr-1 text-red-600" />
            Breakdown
          </span>
        );
      case 'Maintenance':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
            <Wrench className="h-2.5 w-2.5 mr-1 text-blue-600" />
            Maintenance
          </span>
        );
      case 'Idle':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700">
            <Clock className="h-2.5 w-2.5 mr-1" />
            Idle
          </span>
        );
    }
  };

  const handleOpenStatusChange = (machine: Machine, newStatus: MachineStatus) => {
    setStatusModalMachine(machine);
    setTargetStatus(newStatus);
    setDowntimeReason(SHUTDOWN_REASONS[0]);
    setIssueDescription('');
  };

  const handleApplyStatusChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusModalMachine) return;

    if (targetStatus === 'Breakdown') {
      reportBreakdown({
        machineId: statusModalMachine.id,
        machineCode: statusModalMachine.code,
        department: 'Maintenance',
        reportedBy: currentUser.name,
        severity: 'Major',
        issueDescription: issueDescription || downtimeReason,
        category: 'Mechanical',
      });
    } else {
      updateMachineStatus(statusModalMachine.id, targetStatus, targetStatus !== 'Running' ? downtimeReason : undefined);
    }

    setStatusModalMachine(null);
  };

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2.5">
            <Cpu className="h-6 w-6 text-blue-800" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Plant Floor Machine Monitoring (20 Production Lines)
            </h2>
            <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-800 border border-blue-200">
              Live Telemetry
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time status, line speed, shift output, downtime logging, and preventive maintenance across Extrusion, Weaving, Lamination & Bag conversion.
          </p>
        </div>

        {/* Status counters summary */}
        <div className="flex items-center space-x-2 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
            {machines.filter((m) => m.status === 'Running').length} Running
          </span>
          <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
            {machines.filter((m) => m.status === 'Stopped').length} Stopped
          </span>
          <span className="px-2.5 py-1 rounded-md bg-red-50 text-red-700 border border-red-200">
            {machines.filter((m) => m.status === 'Breakdown').length} Breakdown
          </span>
          <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
            {machines.filter((m) => m.status === 'Maintenance').length} PM
          </span>
        </div>
      </div>

      {/* FILTER CONTROLS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        {/* Machine Groups Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0 text-xs">
          {groups.map((grp) => (
            <button
              key={grp}
              onClick={() => setSelectedGroup(grp)}
              className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                selectedGroup === grp
                  ? 'bg-blue-800 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {grp}
            </button>
          ))}
        </div>

        {/* Search & Status Filter */}
        <div className="flex items-center space-x-2 text-xs">
          <input
            type="text"
            placeholder="Search code or line..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-48 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-1 focus:ring-blue-600"
          />

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 outline-none"
          >
            <option value="ALL">All Status</option>
            <option value="Running">Running</option>
            <option value="Stopped">Stopped</option>
            <option value="Breakdown">Breakdown</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* 20 MACHINES VISUAL GRID CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredMachines.map((machine) => {
          const activeSku = skus.find((s) => s.id === machine.activeSkuId);
          const utilization = machine.runningHoursToday > 0 ? Number(((machine.runningHoursToday / 24.0) * 100).toFixed(1)) : 0;
          const isDown = machine.status === 'Stopped' || machine.status === 'Breakdown' || machine.status === 'Maintenance';

          return (
            <div
              key={machine.id}
              className={`rounded-xl border transition-all shadow-xs hover:shadow-md bg-white p-4 flex flex-col justify-between ${
                machine.status === 'Running'
                  ? 'border-emerald-200 hover:border-emerald-400'
                  : machine.status === 'Breakdown'
                  ? 'border-red-300 bg-red-50/20'
                  : machine.status === 'Stopped'
                  ? 'border-amber-300 bg-amber-50/20'
                  : 'border-slate-200'
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-mono text-xs font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {machine.code}
                    </span>
                    <p className="text-xs font-bold text-slate-800 mt-1.5 line-clamp-1">{machine.name}</p>
                    <p className="text-[10px] text-slate-500">{machine.location}</p>
                  </div>
                  {getStatusBadge(machine.status)}
                </div>

                {/* SKU / Operator / Supervisor info */}
                <div className="mt-3 bg-slate-50 rounded-lg p-2.5 text-xs space-y-1 border border-slate-100">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-500">Active SKU:</span>
                    <span className="font-bold text-blue-700 truncate max-w-[120px]" title={activeSku?.name}>
                      {activeSku?.code || 'Standard Woven'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-500">Operator:</span>
                    <span className="font-semibold text-slate-800">{machine.currentOperator || 'Unassigned'}</span>
                  </div>
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-500">Speed / Capacity:</span>
                    <span className="font-mono font-medium text-slate-700">{machine.ratedSpeedPerHour} units/hr</span>
                  </div>
                </div>

                {/* Telemetry Numbers */}
                <div className="mt-3 grid grid-cols-3 gap-1 text-center text-xs">
                  <div className="p-1.5 rounded bg-slate-50 border border-slate-100">
                    <span className="block text-[10px] text-slate-400 font-bold uppercase">Actual</span>
                    <span className="font-bold font-mono text-slate-900">{machine.productionTodayMT} MT</span>
                  </div>
                  <div className="p-1.5 rounded bg-slate-50 border border-slate-100">
                    <span className="block text-[10px] text-slate-400 font-bold uppercase">Run Time</span>
                    <span className="font-bold font-mono text-emerald-700">{machine.runningHoursToday} h</span>
                  </div>
                  <div className="p-1.5 rounded bg-slate-50 border border-slate-100">
                    <span className="block text-[10px] text-slate-400 font-bold uppercase">Down</span>
                    <span className={`font-bold font-mono ${machine.shutdownHoursToday > 0 ? 'text-amber-700' : 'text-slate-500'}`}>
                      {machine.shutdownHoursToday} h
                    </span>
                  </div>
                </div>

                {/* Downtime Alert Banner if inactive */}
                {isDown && machine.currentDowntimeReason && (
                  <div className="mt-2.5 p-2 rounded bg-amber-100/70 border border-amber-300 text-[10px] text-amber-900 font-semibold flex items-start gap-1">
                    <AlertOctagon className="h-3 w-3 shrink-0 mt-0.5 text-amber-700" />
                    <span>{machine.currentDowntimeReason}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => setActiveMachineDrawer(machine)}
                  className="text-xs text-blue-700 hover:text-blue-900 font-semibold"
                >
                  View Telemetry
                </button>

                <div className="flex items-center space-x-1">
                  {machine.status === 'Running' ? (
                    <>
                      <button
                        onClick={() => handleOpenStatusChange(machine, 'Stopped')}
                        className="px-2 py-1 bg-amber-100 text-amber-800 hover:bg-amber-200 rounded text-[10px] font-bold"
                        title="Log stop reason"
                      >
                        Stop
                      </button>
                      <button
                        onClick={() => handleOpenStatusChange(machine, 'Breakdown')}
                        className="px-2 py-1 bg-red-100 text-red-800 hover:bg-red-200 rounded text-[10px] font-bold"
                        title="Report breakdown"
                      >
                        Breakdown
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleOpenStatusChange(machine, 'Running')}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold shadow-2xs"
                    >
                      Resume Line
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: CHANGE STATUS / REPORT BREAKDOWN */}
      {statusModalMachine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">
              Update Line Status: {statusModalMachine.code}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Changing status to <strong className="text-blue-700 uppercase">{targetStatus}</strong>
            </p>

            <form onSubmit={handleApplyStatusChange} className="mt-4 space-y-3 text-xs">
              {targetStatus !== 'Running' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Select Reason for Inactivity</label>
                  <select
                    value={downtimeReason}
                    onChange={(e) => setDowntimeReason(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                    required
                  >
                    {SHUTDOWN_REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {targetStatus === 'Breakdown' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Issue Description & Symptoms</label>
                  <textarea
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    placeholder="Describe specific fault (e.g. VFD overcurrent trip, heater thermocouple sensor failed)..."
                    className="w-full h-20 bg-slate-50 border border-slate-300 rounded-lg p-2 outline-none focus:ring-1 focus:ring-red-500"
                    required
                  />
                </div>
              )}

              <div className="mt-5 flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStatusModalMachine(null)}
                  className="px-3.5 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-4 py-1.5 font-bold text-white rounded-lg shadow-xs ${
                    targetStatus === 'Running'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : targetStatus === 'Breakdown'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  Confirm Status Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DRAWER / MODAL: DETAILED MACHINE SPECS */}
      {activeMachineDrawer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                  {activeMachineDrawer.code}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{activeMachineDrawer.name}</h3>
              </div>
              <button onClick={() => setActiveMachineDrawer(null)} className="text-slate-400 hover:text-slate-800">
                ✕
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg">
                <div>
                  <span className="text-slate-500 font-medium">Machine Group:</span>
                  <p className="font-bold text-slate-800">{activeMachineDrawer.group}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Location:</span>
                  <p className="font-bold text-slate-800">{activeMachineDrawer.location}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Rated Capacity:</span>
                  <p className="font-bold text-slate-800">{activeMachineDrawer.capacityMTPerShift} MT / 12h Shift</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Rated Speed:</span>
                  <p className="font-bold text-slate-800">{activeMachineDrawer.ratedSpeedPerHour} units/hr</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-blue-50/60 rounded-lg border border-blue-100">
                <div>
                  <span className="text-blue-900 font-semibold">Last Maintenance:</span>
                  <p className="font-mono text-slate-800">{activeMachineDrawer.lastMaintenanceDate}</p>
                </div>
                <div>
                  <span className="text-blue-900 font-semibold">Next Scheduled PM:</span>
                  <p className="font-mono text-blue-800 font-bold">{activeMachineDrawer.nextScheduledPM}</p>
                </div>
              </div>

              <div className="p-3 bg-slate-900 text-white rounded-lg space-y-1">
                <div className="flex justify-between">
                  <span>Today's Actual MT:</span>
                  <span className="font-bold text-emerald-400">{activeMachineDrawer.productionTodayMT} MT</span>
                </div>
                <div className="flex justify-between">
                  <span>Running Hours:</span>
                  <span className="font-bold">{activeMachineDrawer.runningHoursToday} hrs</span>
                </div>
                <div className="flex justify-between">
                  <span>Shutdown Hours:</span>
                  <span className="font-bold text-amber-300">{activeMachineDrawer.shutdownHoursToday} hrs</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveMachineDrawer(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
