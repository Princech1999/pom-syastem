import React, { useState } from 'react';
import {
  Layers,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Wrench,
  FlaskConical,
  FileCheck,
  XCircle,
  ArrowRight,
  TrendingUp,
  Users,
  Cpu,
  Plus,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';

export const HODDashboard: React.FC = () => {
  const {
    currentUser,
    productionRecords,
    breakdowns,
    qualityRecords,
    tasks,
    machines,
    approveProductionRecord,
    rejectProductionRecord,
    resolveBreakdown,
    setCurrentView,
    selectedDate,
  } = usePOMS();

  const [rejectModalRecordId, setRejectModalRecordId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [resolveModalTicketId, setResolveModalTicketId] = useState<string | null>(null);
  const [actionTakenText, setActionTakenText] = useState('');
  const [technicianName, setTechnicianName] = useState('Senior Millwright Engr');

  const deptName = currentUser.department || 'Production';

  // Filter records requiring HOD attention
  const pendingProductionApprovals = productionRecords.filter((r) => r.status === 'Submitted');
  const openBreakdownTickets = breakdowns.filter((b) => b.status === 'Open' || b.status === 'In Progress' || b.status === 'Technician Assigned');
  const holdQualityLots = qualityRecords.filter((q) => q.status === 'Hold');
  const myDeptTasks = tasks.filter((t) => t.department === deptName || t.assignedToEmail === currentUser.email);

  const handleApproveProd = (id: string) => {
    approveProductionRecord(id, currentUser.name);
  };

  const handleConfirmRejectProd = () => {
    if (rejectModalRecordId && rejectReason.trim()) {
      rejectProductionRecord(rejectModalRecordId, rejectReason, currentUser.name);
      setRejectModalRecordId(null);
      setRejectReason('');
    }
  };

  const handleConfirmResolveTicket = () => {
    if (resolveModalTicketId && actionTakenText.trim()) {
      resolveBreakdown(resolveModalTicketId, actionTakenText, technicianName);
      setResolveModalTicketId(null);
      setActionTakenText('');
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 to-slate-900 rounded-2xl p-6 lg:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/30 text-blue-200 border border-blue-400/40">
              Department Command Center
            </span>
            <span className="text-xs text-slate-300">&bull; {deptName} Operations</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black tracking-tight">
            {currentUser.name} &mdash; HOD Command Deck
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Sign off on pending shift logsheets, resolve open breakdown tickets, and monitor departmental KPIs.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setCurrentView('TASK_MANAGEMENT')}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Assign Department Task</span>
          </button>
          <button
            onClick={() => setCurrentView('PRODUCTION_ENTRY')}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition-all cursor-pointer"
          >
            <span>View All Logsheets</span>
          </button>
        </div>
      </div>

      {/* KPI Highlight Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Log Approvals</span>
            <span className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <FileCheck className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{pendingProductionApprovals.length}</p>
          <p className="text-xs text-amber-600 font-semibold mt-1">
            {pendingProductionApprovals.length > 0 ? 'Action required for SAP S/4HANA release' : 'All shift logs up to date'}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Breakdowns</span>
            <span className="p-2 rounded-lg bg-rose-50 text-rose-600">
              <Wrench className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-rose-600 mt-2">{openBreakdownTickets.length}</p>
          <p className="text-xs text-slate-500 mt-1">Under Maintenance repair</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">QC Hold Batches</span>
            <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <FlaskConical className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-indigo-600 mt-2">{holdQualityLots.length}</p>
          <p className="text-xs text-slate-500 mt-1">Requires QA disposition sign-off</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Department Action Items</span>
            <span className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{myDeptTasks.filter((t) => t.status !== 'Completed').length}</p>
          <p className="text-xs text-slate-500 mt-1">Assigned to {deptName} team</p>
        </div>
      </div>

      {/* Main Approval & Review Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Pending Shift Log Approvals (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-black text-slate-900">Shift Logsheets Pending HOD Sign-Off</h2>
              <p className="text-xs text-slate-500">Supervisor submitted production logs waiting for your approval before ERP sync</p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              {pendingProductionApprovals.length} Pending
            </span>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {pendingProductionApprovals.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <p className="font-bold text-sm text-slate-800">All Supervisor Logs Approved</p>
                <p className="text-xs text-slate-500">There are no pending shift records waiting for your review.</p>
              </div>
            ) : (
              pendingProductionApprovals.map((rec) => (
                <div key={rec.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-900 text-sm">{rec.machineCode}</span>
                      <span className="text-xs px-2 py-0.5 bg-slate-100 rounded text-slate-700 font-semibold">{rec.skuCode}</span>
                      <span className="text-[11px] font-mono text-slate-500">{rec.date}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-4 text-xs text-slate-600">
                      <span>Actual: <strong className="text-slate-900">{rec.totalActualMT.toFixed(2)} MT</strong></span>
                      <span>Target: <strong className="text-slate-700">{rec.totalTargetMT.toFixed(2)} MT</strong></span>
                      <span>Wastage: <strong className="text-rose-600">{rec.totalWastageKg} Kg</strong></span>
                      <span>Submitted by: <strong>{rec.submittedBy || 'Supervisor'}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleApproveProd(rec.id)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs flex items-center gap-1 cursor-pointer transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve & Release</span>
                    </button>
                    <button
                      onClick={() => setRejectModalRecordId(rec.id)}
                      className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-lg border border-rose-200 flex items-center gap-1 cursor-pointer transition-all"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Active Downtimes & QC Lots (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active Breakdowns */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Wrench className="w-4 h-4 text-rose-600" />
                <span>Open Line Stoppages</span>
              </h2>
              <button
                onClick={() => setCurrentView('MAINTENANCE_DOWNTIME')}
                className="text-xs font-bold text-blue-600 hover:text-blue-800"
              >
                View All &rarr;
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {openBreakdownTickets.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">No active line breakdowns reported.</p>
              ) : (
                openBreakdownTickets.slice(0, 3).map((t) => (
                  <div key={t.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{t.machineCode}</span>
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 font-bold text-[10px]">
                          {t.severity}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1 font-medium">{t.issueDescription}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">Cat: {t.category}</span>
                    </div>

                    <button
                      onClick={() => setResolveModalTicketId(t.id)}
                      className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] rounded shrink-0 cursor-pointer"
                    >
                      Resolve
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Department Tasks */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>{deptName} Action Items</span>
              </h2>
              <button
                onClick={() => setCurrentView('TASK_MANAGEMENT')}
                className="text-xs font-bold text-blue-600 hover:text-blue-800"
              >
                Manage Tasks &rarr;
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {myDeptTasks.slice(0, 4).map((task) => (
                <div key={task.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div className="min-w-0 pr-2">
                    <p className="font-bold text-slate-900 truncate">{task.title}</p>
                    <span className="text-[10px] text-slate-500">Due: {task.dueDate} &bull; {task.assignedToName}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                    task.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectModalRecordId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Reject Production Log</h3>
            <p className="text-xs text-slate-500 mt-1">
              Provide specific variance or data correction notes for the supervisor.
            </p>

            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Unexplained 800kg scrap recorded, please re-verify counter readings..."
              rows={3}
              className="mt-3 w-full p-3 border border-slate-300 rounded-lg text-xs focus:outline-hidden focus:border-blue-500"
            />

            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setRejectModalRecordId(null)}
                className="px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRejectProd}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resolve Breakdown Modal */}
      {resolveModalTicketId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Resolve Breakdown Ticket</h3>
            <p className="text-xs text-slate-500 mt-1">
              Record root cause resolution and return machine to running status.
            </p>

            <div className="mt-3 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Technician / Engineer</label>
                <input
                  type="text"
                  value={technicianName}
                  onChange={(e) => setTechnicianName(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Action Taken & Root Cause</label>
                <textarea
                  value={actionTakenText}
                  onChange={(e) => setActionTakenText(e.target.value)}
                  placeholder="e.g. Replaced burnt thermocouple on Zone 3 heater and recalibrated PLC PID loop."
                  rows={3}
                  className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setResolveModalTicketId(null)}
                className="px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmResolveTicket}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg"
              >
                Close Ticket & Mark Live
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
