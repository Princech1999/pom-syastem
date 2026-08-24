import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Database,
  RefreshCw,
  Download,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  BarChart3,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { exportToExcel } from '../../utils/exportUtils';

export const MISDashboard: React.FC = () => {
  const {
    currentUser,
    productionRecords,
    breakdowns,
    loadingRecords,
    qualityRecords,
    syncAllApprovedWithSAP,
    selectedDate,
    setCurrentView,
  } = usePOMS();

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);

  const approvedRecords = productionRecords.filter((r) => r.status === 'Approved');
  const sapSyncedRecords = productionRecords.filter((r) => r.status === 'SAP Synced');
  const submittedPending = productionRecords.filter((r) => r.status === 'Submitted');

  // SAP Variance Calculations
  const varianceRecords = productionRecords.map((r) => {
    const plantMT = r.totalActualMT;
    const sapMT = r.daySapQtyMT + r.nightSapQtyMT;
    const diff = plantMT - sapMT;
    return {
      ...r,
      plantMT,
      sapMT,
      diff,
      isDiscrepancy: Math.abs(diff) > 0.05,
    };
  });

  const totalDiscrepancies = varianceRecords.filter((r) => r.isDiscrepancy).length;

  const handleSyncAll = () => {
    setIsSyncing(true);
    setTimeout(() => {
      syncAllApprovedWithSAP();
      setIsSyncing(false);
      setSyncSuccessMsg(`Successfully pushed ${approvedRecords.length} approved production records to SAP S/4HANA RFC.`);
      setTimeout(() => setSyncSuccessMsg(null), 5000);
    }, 1200);
  };

  const handleQuickExportMIS = () => {
    const prodSheet = productionRecords.map((r) => ({
      'Date': r.date,
      'Machine': r.machineCode,
      'SKU': r.skuCode,
      'Actual MT': r.totalActualMT,
      'Target MT': r.totalTargetMT,
      'SAP MT': r.daySapQtyMT + r.nightSapQtyMT,
      'Wastage Kg': r.totalWastageKg,
      'Status': r.status,
    }));

    exportToExcel(`POMS_MIS_Master_Dataset_${selectedDate}`, {
      Daily_Production_Variance: prodSheet,
    });
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-slate-900 rounded-2xl p-6 lg:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-500/30 text-teal-200 border border-teal-400/40">
              SAP S/4HANA &amp; MIS Analytics Hub
            </span>
            <span className="text-xs text-slate-300">&bull; SAP RFC Gateway: <strong className="text-emerald-400">Connected (Prod-01)</strong></span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black tracking-tight">
            MIS Analyst &mdash; {currentUser.name}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Reconcile physical floor production with ERP SAP entries, run variance audits, and export MIS packages.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleSyncAll}
            disabled={isSyncing || approvedRecords.length === 0}
            className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing to SAP...' : `Sync ${approvedRecords.length} Approved to SAP`}</span>
          </button>

          <button
            onClick={handleQuickExportMIS}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl flex items-center gap-2 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-teal-400" />
            <span>Export MIS Excel</span>
          </button>
        </div>
      </div>

      {syncSuccessMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{syncSuccessMsg}</span>
        </div>
      )}

      {/* Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Approved for SAP</span>
            <span className="p-2 rounded-lg bg-teal-50 text-teal-600">
              <Database className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-teal-700 mt-2">{approvedRecords.length}</p>
          <p className="text-xs text-slate-500 mt-1">Ready for RFC batch push</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Already Synced</span>
            <span className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-2">{sapSyncedRecords.length}</p>
          <p className="text-xs text-slate-500 mt-1">Matched in SAP S/4HANA</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Variance Discrepancies</span>
            <span className="p-2 rounded-lg bg-rose-50 text-rose-600">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-rose-600 mt-2">{totalDiscrepancies}</p>
          <p className="text-xs text-rose-600 font-semibold mt-1">
            {totalDiscrepancies > 0 ? 'Plant vs SAP diff > 0.05 MT' : 'Zero variance'}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Waiting HOD Sign-off</span>
            <span className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-amber-700 mt-2">{submittedPending.length}</p>
          <p className="text-xs text-slate-500 mt-1">Pending approval from HOD</p>
        </div>
      </div>

      {/* Variance Reconciliation Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-black text-slate-900">SAP S/4HANA Production Quantity Reconciliation</h2>
            <p className="text-xs text-slate-500">Live comparison of physical weight recorder vs SAP logged production quantity</p>
          </div>
          <button
            onClick={() => setCurrentView('REPORTS_MIS')}
            className="text-xs font-bold text-teal-700 hover:text-teal-900"
          >
            Full Analytics &amp; Reports &rarr;
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                <th className="py-2.5 px-3">Machine Code</th>
                <th className="py-2.5 px-3">SKU Code</th>
                <th className="py-2.5 px-3">Plant Actual (MT)</th>
                <th className="py-2.5 px-3">SAP Recorded (MT)</th>
                <th className="py-2.5 px-3">Variance (MT)</th>
                <th className="py-2.5 px-3">Sync Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {varianceRecords.map((r) => (
                <tr key={r.id} className={`hover:bg-slate-50 ${r.isDiscrepancy ? 'bg-amber-50/40' : ''}`}>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{r.machineCode}</td>
                  <td className="py-2.5 px-3 text-slate-700 font-sans">{r.skuCode}</td>
                  <td className="py-2.5 px-3 font-bold text-blue-700">{r.plantMT.toFixed(2)}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-800">{r.sapMT.toFixed(2)}</td>
                  <td className="py-2.5 px-3">
                    <span className={`font-bold px-1.5 py-0.5 rounded text-[11px] ${
                      r.diff > 0
                        ? 'text-emerald-700 bg-emerald-100'
                        : r.diff < 0
                        ? 'text-rose-700 bg-rose-100'
                        : 'text-slate-600 bg-slate-100'
                    }`}>
                      {r.diff > 0 ? `+${r.diff.toFixed(2)}` : r.diff.toFixed(2)} MT
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-sans">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      r.status === 'SAP Synced'
                        ? 'bg-emerald-100 text-emerald-800'
                        : r.status === 'Approved'
                        ? 'bg-teal-100 text-teal-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
