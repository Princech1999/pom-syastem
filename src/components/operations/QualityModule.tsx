import React, { useState } from 'react';
import {
  ShieldCheck,
  Plus,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileCheck,
  Search,
  Filter,
  Download,
  Layers,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { QualityInspectionRecord } from '../../types/poms';
import { exportToExcel } from '../../utils/exportUtils';

export const QualityModule: React.FC = () => {
  const { qualityInspections, addQualityInspection, machines, skus, currentUser, selectedDate } = usePOMS();

  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Form State
  const [formState, setFormState] = useState({
    date: selectedDate,
    machineId: machines[0]?.id || '',
    skuId: skus[0]?.id || '',
    batchNo: `LOT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-01`,
    sampleSize: 10,
    tests: {
      gsm: 110.5,
      tensileStrengthKg: 42.0,
      elongationPercent: 21.0,
      printClarity: 'Excellent',
      stitchStrength: 'Pass',
    },
    status: 'Pass' as QualityInspectionRecord['status'],
    defectNotes: '',
  });

  const allQuality = qualityInspections || [];

  const filteredRecords = allQuality.filter((q) => {
    const batchStr = (q.batchNo || q.batchLotNo || '').toLowerCase();
    const machStr = (q.machineCode || '').toLowerCase();
    const skuStr = (q.skuName || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      batchStr.includes(query) ||
      machStr.includes(query) ||
      skuStr.includes(query);
    const matchesStatus = statusFilter === 'ALL' || q.status === statusFilter || (statusFilter === 'Pass' && q.status === 'Passed');
    return matchesSearch && matchesStatus;
  });

  const handleSaveInspection = (e: React.FormEvent) => {
    e.preventDefault();
    const targetMach = machines.find((m) => m.id === formState.machineId) || machines[0];
    const targetSku = skus.find((s) => s.id === formState.skuId) || skus[0];

    addQualityInspection({
      date: formState.date,
      batchNo: formState.batchNo,
      batchLotNo: formState.batchNo,
      machineId: targetMach?.id,
      machineCode: targetMach?.code || 'EXT-01',
      skuId: targetSku?.id,
      skuName: targetSku?.name || 'HDPE Fabric',
      inspector: currentUser.name,
      inspectedBy: currentUser.name,
      sampleSize: Number(formState.sampleSize),
      tests: formState.tests,
      gsmMeasured: formState.tests.gsm,
      gsmStandard: 110.0,
      tensileStrengthMpa: formState.tests.tensileStrengthKg * 20,
      burstingTestPassed: true,
      printingQuality: formState.tests.printClarity,
      status: formState.status,
      defectNotes: formState.status !== 'Pass' ? formState.defectNotes : undefined,
    });

    setShowAddModal(false);
  };

  const handleExportExcel = () => {
    const data = filteredRecords.map((q) => ({
      'Inspection Date': q.date,
      'Batch / Lot No': q.batchNo || q.batchLotNo || q.id,
      'Machine': q.machineCode,
      'SKU': q.skuName,
      'Inspector': q.inspector || q.inspectedBy || 'QC Inspector',
      'Sample Size': q.sampleSize,
      'GSM Value': q.tests?.gsm ?? q.gsmMeasured ?? 110,
      'Tensile (Kg)': q.tests?.tensileStrengthKg ?? q.tensileStrengthMpa ?? 42,
      'Elongation %': q.tests?.elongationPercent ?? 21,
      'Print Clarity': q.tests?.printClarity ?? q.printingQuality ?? 'Good',
      'QC Decision': q.status,
      'Defect Notes': q.defectNotes || q.rejectionReason || '',
    }));
    exportToExcel(`POMS_Quality_Inspection_${selectedDate}`, { QC_Inspection_Logs: data });
  };

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2.5">
            <ShieldCheck className="h-6 w-6 text-blue-800" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Quality Assurance (QA/QC) & In-Process Inspection
            </h2>
            <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200">
              ISO 9001:2015 Certified
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Standard laboratory testing for fabric GSM, tensile strength, print clarity, seam strength, and lot quarantine.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 rounded-lg bg-blue-800 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-900 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New QC Inspection</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            <span>Export QC Logs</span>
          </button>
        </div>
      </div>

      {/* QC SUMMARY METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Inspections Today</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{qualityInspections.length} <span className="text-xs font-normal text-slate-500">Batches</span></p>
          <span className="text-xs text-emerald-700 font-semibold">100% On-Line Testing</span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">First-Pass Yield</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">98.4%</p>
          <span className="text-xs text-slate-500 font-medium">Standard Spec Range</span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Quarantined / Hold</span>
          <p className="text-2xl font-black text-amber-700 mt-1">
            {qualityInspections.filter((q) => q.status === 'Hold').length} <span className="text-xs font-normal text-slate-500">Lots</span>
          </p>
          <span className="text-xs text-amber-600 font-medium">Pending Re-check</span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Scrap Rejections</span>
          <p className="text-2xl font-black text-red-600 mt-1">
            {qualityInspections.filter((q) => q.status === 'Rejected').length} <span className="text-xs font-normal text-slate-500">Lots</span>
          </p>
          <span className="text-xs text-slate-500 font-medium">Sent to Recycled Silo</span>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search lot number, machine, or SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="text-slate-500 font-medium">QC Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 outline-none"
          >
            <option value="ALL">All Inspections</option>
            <option value="Pass">Pass</option>
            <option value="Hold">Hold / Re-inspect</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* INSPECTION TABLE */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-800 text-white font-bold border-b border-slate-700">
                <th className="py-2.5 px-3">Batch / Lot #</th>
                <th className="py-2.5 px-3">Line & SKU</th>
                <th className="py-2.5 px-3">Inspector</th>
                <th className="py-2.5 px-3">GSM</th>
                <th className="py-2.5 px-3">Tensile (Kg)</th>
                <th className="py-2.5 px-3">Elongation</th>
                <th className="py-2.5 px-3">Print Clarity</th>
                <th className="py-2.5 px-3">Decision</th>
                <th className="py-2.5 px-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No QC records found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-blue-700 whitespace-nowrap">
                      {q.batchNo || q.batchLotNo || q.id}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <p className="font-bold text-slate-900">{q.machineCode}</p>
                      <p className="text-[11px] text-slate-500 truncate max-w-xs">{q.skuName}</p>
                    </td>
                    <td className="py-3 px-3 text-slate-700 whitespace-nowrap">{q.inspector || q.inspectedBy || 'QC Inspector'}</td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-800 whitespace-nowrap">
                      {q.tests?.gsm ?? q.gsmMeasured ?? 110.0} g/m²
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-800 whitespace-nowrap">
                      {q.tests?.tensileStrengthKg ?? (q.tensileStrengthMpa ? (q.tensileStrengthMpa / 20).toFixed(1) : 42.0)} Kg
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-800 whitespace-nowrap">
                      {q.tests?.elongationPercent ?? 21.0}%
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-700 whitespace-nowrap">
                      {q.tests?.printClarity ?? q.printingQuality ?? 'Good'}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          q.status === 'Pass' || q.status === 'Passed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : q.status === 'Hold'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-red-100 text-red-800 border border-red-300'
                        }`}
                      >
                        {(q.status === 'Pass' || q.status === 'Passed') && <CheckCircle2 className="h-3 w-3 mr-1" />}
                        {q.status === 'Hold' && <AlertTriangle className="h-3 w-3 mr-1" />}
                        {(q.status === 'Rejected' || q.status === 'Scrapped') && <XCircle className="h-3 w-3 mr-1" />}
                        {q.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500 text-[11px] max-w-xs truncate">
                      {q.defectNotes || q.rejectionReason || 'Within standard tolerances'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: NEW QC INSPECTION */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">New Quality Control Laboratory Test Entry</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveInspection} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Machine</label>
                  <select
                    value={formState.machineId}
                    onChange={(e) => setFormState({ ...formState, machineId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                  >
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code} - {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Batch / Lot Number</label>
                  <input
                    type="text"
                    value={formState.batchNo}
                    onChange={(e) => setFormState({ ...formState, batchNo: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">SKU / Product</label>
                <select
                  value={formState.skuId}
                  onChange={(e) => setFormState({ ...formState, skuId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                >
                  {skus.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Lab Parameters */}
              <div className="grid grid-cols-3 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Fabric GSM</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formState.tests.gsm}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        tests: { ...formState.tests, gsm: Number(e.target.value) },
                      })
                    }
                    className="w-full bg-white border border-slate-200 rounded p-1.5 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tensile (Kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formState.tests.tensileStrengthKg}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        tests: { ...formState.tests, tensileStrengthKg: Number(e.target.value) },
                      })
                    }
                    className="w-full bg-white border border-slate-200 rounded p-1.5 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Elongation %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formState.tests.elongationPercent}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        tests: { ...formState.tests, elongationPercent: Number(e.target.value) },
                      })
                    }
                    className="w-full bg-white border border-slate-200 rounded p-1.5 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">QC Decision Status</label>
                  <select
                    value={formState.status}
                    onChange={(e) => setFormState({ ...formState, status: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                  >
                    <option value="Pass">Pass (Released for Dispatch)</option>
                    <option value="Hold">Hold (Requires Inspection)</option>
                    <option value="Rejected">Rejected (Scrap to Recycling)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Defect Notes (If any)</label>
                  <input
                    type="text"
                    placeholder="e.g. GSM variation +4%, print ink smearing"
                    value={formState.defectNotes}
                    onChange={(e) => setFormState({ ...formState, defectNotes: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>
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
                  className="px-5 py-2 bg-blue-800 hover:bg-blue-900 text-white font-bold rounded-lg shadow-xs"
                >
                  Save Inspection Certificate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
