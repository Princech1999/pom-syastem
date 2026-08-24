import React, { useState } from 'react';
import {
  FileText,
  Download,
  Calendar,
  Filter,
  BarChart3,
  TrendingUp,
  AlertOctagon,
  Users,
  CheckCircle2,
  FileSpreadsheet,
  Layers,
  ArrowUpRight,
  Database,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { usePOMS } from '../../context/POMSContext';
import { exportDailyProductionPDF, exportToExcel } from '../../utils/exportUtils';

export const ReportsMISModule: React.FC = () => {
  const {
    productionRecords,
    breakdownTickets,
    gateEntries,
    loadingRecords,
    tasks,
    selectedDate,
    plants,
    selectedPlantId,
    kpis,
  } = usePOMS();

  const currentPlant = plants.find((p) => p.id === selectedPlantId) || plants[0];
  const [reportType, setReportType] = useState<string>('PRODUCTION');
  const [startDate, setStartDate] = useState(selectedDate);
  const [endDate, setEndDate] = useState(selectedDate);

  const allTickets = breakdownTickets || [];
  const allProduction = productionRecords || [];
  const allLoading = loadingRecords || [];

  // Downtime Pareto Data
  const downtimeReasonsMap: Record<string, number> = {};
  allTickets.forEach((b) => {
    const cat = b.category || 'General';
    downtimeReasonsMap[cat] = (downtimeReasonsMap[cat] || 0) + (b.downtimeHours || (b.downtimeMinutes ? b.downtimeMinutes / 60 : 2.5));
  });
  const paretoData = Object.keys(downtimeReasonsMap).map((k) => ({
    name: k,
    hours: downtimeReasonsMap[k],
  }));

  // Production vs Target by Machine
  const machineChartData = allProduction.map((r) => ({
    machine: r.machineCode,
    actual: r.totalActualMT,
    target: r.totalTargetMT,
    scrap: (r.totalWastageKg / 1000).toFixed(2),
  }));

  // SAP Variance Data
  const sapVarianceData = allProduction.map((r) => ({
    machine: r.machineCode,
    actual: r.totalActualMT,
    sap: r.daySapQtyMT + r.nightSapQtyMT,
    variance: r.sapVarianceMT,
  }));

  const handleDownloadFullPlantMISExcel = () => {
    const prodSheet = allProduction.map((r) => ({
      'Date': r.date,
      'Machine': r.machineCode,
      'SKU': r.skuCode,
      'Total Output (MT)': r.totalActualMT,
      'Target (MT)': r.totalTargetMT,
      'Scrap (Kg)': r.totalWastageKg,
      'Run Hours': r.totalRunningHours,
      'SAP Variance': r.sapVarianceMT,
      'Status': r.status,
    }));

    const downtimeSheet = allTickets.map((b) => ({
      'Ticket No': b.ticketNo || b.id,
      'Machine': b.machineCode,
      'Category': b.category,
      'Downtime Hours': b.downtimeHours || (b.downtimeMinutes ? b.downtimeMinutes / 60 : 2.5),
      'Status': b.status,
      'Action Taken': b.actionTaken || '',
    }));

    const dispatchSheet = allLoading.map((l) => ({
      'Pass No': l.gatePassNo,
      'Vehicle': l.vehicleNo,
      'Godown': l.godownName,
      'Weight (MT)': l.weightMT,
      'Bags': l.bagsCount,
      'Contractor': l.contractorName,
    }));

    exportToExcel(`POMS_Plant_Executive_MIS_${selectedDate}`, {
      Daily_Production: prodSheet,
      Machine_Downtime_Log: downtimeSheet,
      Finished_Goods_Dispatch: dispatchSheet,
    });
  };

  const handleDownloadPDF = () => {
    const totalMT = Number(productionRecords.reduce((a, b) => a + b.totalActualMT, 0).toFixed(2));
    const targetMT = Number(productionRecords.reduce((a, b) => a + b.totalTargetMT, 0).toFixed(2));
    const ach = targetMT > 0 ? Number(((totalMT / targetMT) * 100).toFixed(1)) : 0;
    exportDailyProductionPDF(currentPlant.name, selectedDate, productionRecords, totalMT, targetMT, ach);
  };

  const COLORS = ['#1e40af', '#059669', '#d97706', '#dc2626', '#7c3aed'];

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2.5">
            <FileSpreadsheet className="h-6 w-6 text-blue-800" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Plant Executive MIS & Audit Reporting Hub
            </h2>
            <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200">
              Audit Ready
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Automated compilation for Plant Head, Unit Head, and Corporate Management with 1-click Excel and PDF export.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleDownloadFullPlantMISExcel}
            className="flex items-center space-x-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-800 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Export Complete MIS (Excel)</span>
          </button>
          <button
            onClick={handleDownloadPDF}
            className="flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
          >
            <FileText className="h-4 w-4 text-red-600" />
            <span>Generate Executive PDF</span>
          </button>
        </div>
      </div>

      {/* REPORT TYPE SELECTOR PILLS */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 text-xs">
        {[
          { id: 'PRODUCTION', label: '1. Daily Production vs Target' },
          { id: 'DOWNTIME', label: '2. Downtime & Breakdown Pareto' },
          { id: 'SAP_RECON', label: '3. SAP S/4HANA Reconciliation' },
          { id: 'MANPOWER', label: '4. Manpower & Muster Roll' },
          { id: 'LOGISTICS', label: '5. Dispatch & Godown 4/7 Stock' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setReportType(tab.id)}
            className={`px-4 py-2 rounded-xl font-bold transition-colors whitespace-nowrap ${
              reportType === tab.id
                ? 'bg-blue-800 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* REPORT VIEW: 1. PRODUCTION VS TARGET */}
      {reportType === 'PRODUCTION' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-1">Production vs Target Comparison by Line (MT)</h3>
            <p className="text-xs text-slate-500 mb-4">Visualizing actual daily output against rated plant targets</p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={machineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="machine" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #cbd5e1' }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="actual" name="Actual Output (MT)" fill="#1e40af" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="target" name="Rated Target (MT)" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Tabular Summary */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800">
              Machine-Wise Production & Scrap Breakdown
            </div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                  <th className="py-2.5 px-3">Machine</th>
                  <th className="py-2.5 px-3">SKU Name</th>
                  <th className="py-2.5 px-3">Actual (MT)</th>
                  <th className="py-2.5 px-3">Target (MT)</th>
                  <th className="py-2.5 px-3">Achievement</th>
                  <th className="py-2.5 px-3">Wastage (Kg)</th>
                  <th className="py-2.5 px-3">Run Hours</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {productionRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{r.machineCode}</td>
                    <td className="py-2.5 px-3 text-slate-700">{r.skuName}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{r.totalActualMT} MT</td>
                    <td className="py-2.5 px-3 text-slate-600">{r.totalTargetMT} MT</td>
                    <td className="py-2.5 px-3 font-bold">
                      <span className={r.achievementPercent >= 90 ? 'text-emerald-700' : 'text-amber-700'}>
                        {r.achievementPercent}%
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-amber-800">{r.totalWastageKg} Kg</td>
                    <td className="py-2.5 px-3 text-slate-600">{r.totalRunningHours}h</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORT VIEW: 2. DOWNTIME PARETO */}
      {reportType === 'DOWNTIME' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-1">Downtime Hours by Breakdown Category</h3>
              <p className="text-xs text-slate-500 mb-4">Pareto distribution of maintenance and mechanical stops</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={paretoData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                    <Bar dataKey="hours" name="Lost Hours" fill="#dc2626" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-1">Breakdown Category Share (%)</h3>
              <p className="text-xs text-slate-500 mb-4">Root cause proportion for ongoing preventive plans</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paretoData}
                      dataKey="hours"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ name, percent }: any) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {paretoData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800">
              Active Breakdown Incident Log & Mean Time to Repair (MTTR)
            </div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                  <th className="py-2.5 px-3">Ticket No</th>
                  <th className="py-2.5 px-3">Machine</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Severity</th>
                  <th className="py-2.5 px-3">Downtime Duration</th>
                  <th className="py-2.5 px-3">Corrective Action</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-700">{t.ticketNo || t.id}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{t.machineCode}</td>
                    <td className="py-2.5 px-3 text-slate-700">{t.category}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">
                        {t.severity}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                      {t.downtimeHours || (t.downtimeMinutes ? (t.downtimeMinutes / 60).toFixed(1) : 2.5)} hrs
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 max-w-xs truncate">{t.actionTaken || t.issueDescription}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORT VIEW: 3. SAP S/4HANA RECONCILIATION */}
      {reportType === 'SAP_RECON' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Physical Floor vs SAP S/4HANA Variance</h3>
                <p className="text-xs text-slate-500">Detecting un-posted shift outputs or scrap mismatches</p>
              </div>
              <span className="px-2.5 py-1 bg-blue-50 text-blue-800 rounded-md text-xs font-bold border border-blue-200 flex items-center gap-1">
                <Database className="h-3.5 w-3.5" /> SAP Synced: 99.8%
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sapVarianceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="machine" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="actual" name="Floor Logsheet (MT)" fill="#1e40af" />
                  <Bar dataKey="sap" name="SAP Posted (MT)" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* REPORT VIEW: 4. MANPOWER MUSTER */}
      {reportType === 'MANPOWER' && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Shift Muster & Contractor Strength</h3>
          <p className="text-xs text-slate-500">Total present today: <strong>{kpis.presentManpower} personnel</strong> ({kpis.attendancePercent}% attendance rate)</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase">Apex Industrial Services</span>
              <p className="text-xl font-bold text-slate-900 mt-1">68 Workers</p>
              <span className="text-xs text-emerald-700 font-semibold">97% Shift Compliance</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase">Shiva Manpower Agency</span>
              <p className="text-xl font-bold text-slate-900 mt-1">45 Workers</p>
              <span className="text-xs text-emerald-700 font-semibold">93% Shift Compliance</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase">Direct Plant Roll</span>
              <p className="text-xl font-bold text-slate-900 mt-1">71 Technicians</p>
              <span className="text-xs text-emerald-700 font-semibold">100% Shift Compliance</span>
            </div>
          </div>
        </div>
      )}

      {/* REPORT VIEW: 5. LOGISTICS & DISPATCH */}
      {reportType === 'LOGISTICS' && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Finished Goods Dispatch & Loading Summary</h3>
          <p className="text-xs text-slate-500">Completed shipments from Godown 4 and Godown 7</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                  <th className="py-2.5 px-3">Gate Pass #</th>
                  <th className="py-2.5 px-3">Vehicle</th>
                  <th className="py-2.5 px-3">Driver</th>
                  <th className="py-2.5 px-3">Warehouse Bay</th>
                  <th className="py-2.5 px-3">Weight (MT)</th>
                  <th className="py-2.5 px-3">Bags</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingRecords.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-700">{l.gatePassNo}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{l.vehicleNo}</td>
                    <td className="py-2.5 px-3 text-slate-700">{l.driverName}</td>
                    <td className="py-2.5 px-3 text-slate-800">{l.godownName}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{l.weightMT} MT</td>
                    <td className="py-2.5 px-3 text-slate-600">{l.bagsCount.toLocaleString()}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {l.stage}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
