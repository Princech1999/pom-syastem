import React, { useState } from 'react';
import {
  Wrench,
  AlertOctagon,
  Plus,
  CheckCircle2,
  Clock,
  Calendar,
  Layers,
  Search,
  Filter,
  Check,
  Download,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { BreakdownTicket } from '../../types/poms';
import { BREAKDOWN_CATEGORIES } from '../../data/mockMasterData';
import { exportToExcel } from '../../utils/exportUtils';

export const MaintenanceModule: React.FC = () => {
  const {
    breakdownTickets,
    machines,
    reportBreakdown,
    resolveBreakdown,
    currentUser,
    selectedDate,
  } = usePOMS();

  const [showAddModal, setShowAddModal] = useState(false);
  const [resolveModalTicket, setResolveModalTicket] = useState<BreakdownTicket | null>(null);
  const [actionTaken, setActionTaken] = useState('');
  const [sparesReplaced, setSparesReplaced] = useState('');
  const [actualDowntimeHours, setActualDowntimeHours] = useState(2.0);

  // Filter
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // New ticket state
  const [formState, setFormState] = useState({
    machineId: machines[0]?.id || '',
    category: BREAKDOWN_CATEGORIES[0],
    severity: 'Major' as BreakdownTicket['severity'],
    issueDescription: '',
  });

  const allTickets = breakdownTickets || [];

  const filteredTickets = allTickets.filter((t) => {
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const ticketIdStr = (t.ticketNo || t.id || '').toLowerCase();
    const machineCodeStr = (t.machineCode || '').toLowerCase();
    const descStr = (t.issueDescription || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      ticketIdStr.includes(query) ||
      machineCodeStr.includes(query) ||
      descStr.includes(query);
    return matchesStatus && matchesSearch;
  });

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const targetMach = machines.find((m) => m.id === formState.machineId);
    if (!targetMach) return;

    reportBreakdown({
      machineId: targetMach.id,
      machineCode: targetMach.code,
      department: 'Maintenance',
      reportedBy: currentUser.name,
      severity: formState.severity,
      issueDescription: formState.issueDescription,
      category: formState.category,
    });

    setShowAddModal(false);
    setFormState({
      machineId: machines[0]?.id || '',
      category: BREAKDOWN_CATEGORIES[0],
      severity: 'Major',
      issueDescription: '',
    });
  };

  const handleConfirmResolution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolveModalTicket) return;

    resolveBreakdown(
      resolveModalTicket.id,
      actionTaken || 'Repaired component and verified test run',
      currentUser.name,
      actualDowntimeHours,
      sparesReplaced ? [sparesReplaced] : undefined
    );

    setResolveModalTicket(null);
    setActionTaken('');
    setSparesReplaced('');
  };

  const handleExportExcel = () => {
    const data = filteredTickets.map((t) => ({
      'Ticket No': t.ticketNo,
      'Machine': t.machineCode,
      'Category': t.category,
      'Severity': t.severity,
      'Status': t.status,
      'Reported By': t.reportedBy,
      'Reported Time': `${t.date} ${t.startTime}`,
      'Resolved Time': t.resolvedTime ? `${t.date} ${t.resolvedTime}` : 'Open',
      'Downtime Duration (Hrs)': t.downtimeHours,
      'Assigned Tech': t.assignedTechnician || '',
      'Issue Description': t.issueDescription,
      'Action Taken': t.actionTaken || '',
    }));
    exportToExcel(`POMS_Maintenance_Tickets_${selectedDate}`, { Breakdown_Logs: data });
  };

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2.5">
            <Wrench className="h-6 w-6 text-blue-800" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Plant Maintenance & Breakdown Ticket Manager
            </h2>
            <span className="rounded-md bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-800 border border-red-200">
              MTTR & PM Hub
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Log line stops, assign technicians, track MTTR (Mean Time to Repair), schedule PM routines, and manage spare parts.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 rounded-lg bg-red-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-red-800 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Report Breakdown</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            <span>Export Log (Excel)</span>
          </button>
        </div>
      </div>

      {/* KPI METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Active Breakdowns</span>
          <p className="text-2xl font-black text-red-600 mt-1">
            {allTickets.filter((t) => t.status === 'Open' || t.status === 'In Progress').length}
          </p>
          <span className="text-xs text-slate-500">Under Technician Repair</span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Resolved Today</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {allTickets.filter((t) => t.status === 'Resolved').length}
          </p>
          <span className="text-xs text-emerald-600 font-semibold">100% Back to Line</span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Average MTTR</span>
          <p className="text-2xl font-black text-slate-900 mt-1">1.8 <span className="text-xs font-normal text-slate-500">Hours</span></p>
          <span className="text-xs text-slate-500 font-medium">Target: &lt; 2.0 Hours</span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Scheduled PMs Due</span>
          <p className="text-2xl font-black text-blue-900 mt-1">3 <span className="text-xs font-normal text-slate-500">Lines</span></p>
          <span className="text-xs text-blue-600 font-medium">EXT-01, EXT-03, LOOM-08</span>
        </div>
      </div>

      {/* FILTER & SEARCH */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search ticket number, machine, or fault..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="text-slate-500 font-medium">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 outline-none"
          >
            <option value="ALL">All Tickets</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* TICKETS TABLE */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-800 text-white font-bold border-b border-slate-700">
                <th className="py-2.5 px-3">Ticket #</th>
                <th className="py-2.5 px-3">Machine</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Severity</th>
                <th className="py-2.5 px-3">Issue Description</th>
                <th className="py-2.5 px-3">Reported By / Time</th>
                <th className="py-2.5 px-3">Duration (Hrs)</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Technician Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No breakdown incidents found.
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-blue-700 whitespace-nowrap">
                      {t.ticketNo || t.id}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                      {t.machineCode}
                    </td>
                    <td className="py-3 px-3 text-slate-700 whitespace-nowrap">{t.category}</td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          t.severity === 'Critical'
                            ? 'bg-red-100 text-red-800 border border-red-300'
                            : t.severity === 'Major'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {t.severity}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-800 max-w-xs truncate" title={t.issueDescription}>
                      {t.issueDescription}
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      <p className="font-semibold text-slate-800">{t.reportedBy}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{t.startTime}</p>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {t.downtimeHours} h
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          t.status === 'Resolved'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : t.status === 'In Progress'
                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                            : 'bg-red-100 text-red-800 border border-red-300 animate-pulse'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      {t.status !== 'Resolved' ? (
                        <button
                          onClick={() => {
                            setResolveModalTicket(t);
                            setActualDowntimeHours(t.downtimeHours || 2.0);
                          }}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold shadow-2xs"
                        >
                          Resolve & Close
                        </button>
                      ) : (
                        <span className="text-[10px] font-semibold text-slate-400">Closed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: REPORT BREAKDOWN */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-red-900 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">Report Urgent Machine Breakdown</h3>
              <button onClick={() => setShowAddModal(false)} className="text-white/80 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateTicket} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Machine</label>
                <select
                  value={formState.machineId}
                  onChange={(e) => setFormState({ ...formState, machineId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                >
                  {machines.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.code} - {m.name} ({m.group})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Breakdown Category</label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                  >
                    {BREAKDOWN_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Severity</label>
                  <select
                    value={formState.severity}
                    onChange={(e) => setFormState({ ...formState, severity: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                  >
                    <option value="Critical">Critical (Complete Stop)</option>
                    <option value="Major">Major</option>
                    <option value="Minor">Minor / Speed Reduced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Fault Description & Symptoms</label>
                <textarea
                  value={formState.issueDescription}
                  onChange={(e) => setFormState({ ...formState, issueDescription: e.target.value })}
                  placeholder="Describe fault (e.g. Die heating zone 3 element burned, hydraulic pressure drop)..."
                  className="w-full h-24 bg-slate-50 border border-slate-300 rounded-lg p-2"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-700 hover:bg-red-800 text-white font-bold rounded-lg shadow-xs"
                >
                  Dispatch Maintenance Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RESOLVE TICKET */}
      {resolveModalTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">Resolve Ticket: {resolveModalTicket.ticketNo}</h3>
              <button onClick={() => setResolveModalTicket(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleConfirmResolution} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Root Cause & Corrective Action Taken</label>
                <textarea
                  value={actionTaken}
                  onChange={(e) => setActionTaken(e.target.value)}
                  placeholder="Describe repairs (e.g. Replaced thermocouple sensor, calibrated temperature controller, conducted test run)..."
                  className="w-full h-20 bg-slate-50 border border-slate-300 rounded-lg p-2"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Downtime (Hours)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={actualDowntimeHours}
                    onChange={(e) => setActualDowntimeHours(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Spares Consumed</label>
                  <input
                    type="text"
                    placeholder="e.g. Ceramic Heater Band 450W"
                    value={sparesReplaced}
                    onChange={(e) => setSparesReplaced(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setResolveModalTicket(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-xs"
                >
                  Confirm & Resume Line
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
