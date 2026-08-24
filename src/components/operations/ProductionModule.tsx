import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Plus,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Download,
  Search,
  Filter,
  Check,
  RefreshCw,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  Layers,
  ArrowRight,
  Sparkles,
  Info,
  Clock,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { DailyProductionRecord } from '../../types/poms';
import { SHUTDOWN_REASONS, WASTAGE_REASONS } from '../../data/mockMasterData';
import { exportDailyProductionPDF, exportToExcel, exportToCSV } from '../../utils/exportUtils';

export const ProductionModule: React.FC = () => {
  const {
    productionRecords,
    machines,
    skus,
    currentUser,
    selectedDate,
    selectedShift,
    addProductionRecord,
    updateProductionRecord,
    approveProductionRecord,
    rejectProductionRecord,
    syncRecordWithSAP,
    plants,
    selectedPlantId,
  } = usePOMS();

  const currentPlant = plants.find((p) => p.id === selectedPlantId) || plants[0];

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<DailyProductionRecord | null>(null);
  const [viewingRecord, setViewingRecord] = useState<DailyProductionRecord | null>(null);
  const [rejectModalRecordId, setRejectModalRecordId] = useState<string | null>(null);
  const [rejectionComment, setRejectionComment] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Form state for creating/editing production logsheet
  const [formState, setFormState] = useState({
    date: selectedDate,
    machineId: machines[0]?.id || '',
    skuId: skus[0]?.id || '',
    
    // Day shift fields
    daySupervisor: currentUser.name,
    dayOperator: 'Dinesh Rathod',
    dayLabourCount: 4,
    dayTargetMT: 5.0,
    dayActualMT: 4.8,
    dayBagsCount: 43600,
    daySapQtyMT: 4.8,
    dayWastageKg: 75,
    dayRunningHours: 11.0,
    dayShutdownHours: 1.0,
    dayShutdownReason: SHUTDOWN_REASONS[0],
    dayWastageReason: WASTAGE_REASONS[0],

    // Night shift fields
    nightSupervisor: 'Kishan Yadav',
    nightOperator: 'Pawan Solanki',
    nightLabourCount: 4,
    nightTargetMT: 5.0,
    nightActualMT: 4.7,
    nightBagsCount: 42700,
    nightSapQtyMT: 4.7,
    nightWastageKg: 80,
    nightRunningHours: 10.8,
    nightShutdownHours: 1.2,
    nightShutdownReason: SHUTDOWN_REASONS[1],
    nightWastageReason: WASTAGE_REASONS[1],
  });

  // Filter records
  const filteredRecords = productionRecords.filter((rec) => {
    const matchesDate = rec.date === selectedDate;
    const matchesSearch =
      rec.machineCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.skuName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.daySupervisor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.nightSupervisor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || rec.status === statusFilter;
    return matchesDate && matchesSearch && matchesStatus;
  });

  // Calculate live preview totals for the modal form
  const totalTargetMT = Number((Number(formState.dayTargetMT) + Number(formState.nightTargetMT)).toFixed(2));
  const totalActualMT = Number((Number(formState.dayActualMT) + Number(formState.nightActualMT)).toFixed(2));
  const totalRunningHours = Number((Number(formState.dayRunningHours) + Number(formState.nightRunningHours)).toFixed(1));
  const totalShutdownHours = Number((Number(formState.dayShutdownHours) + Number(formState.nightShutdownHours)).toFixed(1));
  const totalWastageKg = Number((Number(formState.dayWastageKg) + Number(formState.nightWastageKg)).toFixed(1));
  const achievementPercent = totalTargetMT > 0 ? Number(((totalActualMT / totalTargetMT) * 100).toFixed(1)) : 0;
  const wastagePercent = totalActualMT > 0 ? Number(((totalWastageKg / (totalActualMT * 1000 + totalWastageKg)) * 100).toFixed(2)) : 0;

  const handleOpenAddModal = (existingMachineId?: string) => {
    const defaultMach = machines.find((m) => m.id === existingMachineId) || machines[0];
    const defaultSku = skus.find((s) => s.id === defaultMach.activeSkuId) || skus[0];
    setFormState({
      date: selectedDate,
      machineId: defaultMach.id,
      skuId: defaultSku.id,
      daySupervisor: currentUser.name,
      dayOperator: defaultMach.currentOperator || 'Dinesh Rathod',
      dayLabourCount: 4,
      dayTargetMT: defaultMach.capacityMTPerShift || 5.0,
      dayActualMT: Number((defaultMach.capacityMTPerShift * 0.96).toFixed(2)),
      dayBagsCount: Math.round(((defaultMach.capacityMTPerShift * 0.96 * 1000 * 1000) / defaultSku.unitWeightGrams)),
      daySapQtyMT: Number((defaultMach.capacityMTPerShift * 0.96).toFixed(2)),
      dayWastageKg: 65,
      dayRunningHours: 11.2,
      dayShutdownHours: 0.8,
      dayShutdownReason: SHUTDOWN_REASONS[0],
      dayWastageReason: WASTAGE_REASONS[0],
      nightSupervisor: 'Kishan Yadav',
      nightOperator: 'Mukesh Sen',
      nightLabourCount: 4,
      nightTargetMT: defaultMach.capacityMTPerShift || 5.0,
      nightActualMT: Number((defaultMach.capacityMTPerShift * 0.94).toFixed(2)),
      nightBagsCount: Math.round(((defaultMach.capacityMTPerShift * 0.94 * 1000 * 1000) / defaultSku.unitWeightGrams)),
      nightSapQtyMT: Number((defaultMach.capacityMTPerShift * 0.94).toFixed(2)),
      nightWastageKg: 75,
      nightRunningHours: 11.0,
      nightShutdownHours: 1.0,
      nightShutdownReason: SHUTDOWN_REASONS[1],
      nightWastageReason: WASTAGE_REASONS[1],
    });
    setFormError(null);
    setShowAddModal(true);
  };

  const handleSaveProductionRecord = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const selectedMach = machines.find((m) => m.id === formState.machineId);
    const selectedSku = skus.find((s) => s.id === formState.skuId);

    if (!selectedMach || !selectedSku) {
      setFormError('Please select a valid Machine and SKU.');
      return;
    }

    const res = addProductionRecord({
      date: formState.date,
      machineId: selectedMach.id,
      machineCode: selectedMach.code,
      skuId: selectedSku.id,
      skuCode: selectedSku.code,
      skuName: selectedSku.name,
      daySupervisor: formState.daySupervisor,
      dayOperator: formState.dayOperator,
      dayLabourCount: Number(formState.dayLabourCount),
      dayTargetMT: Number(formState.dayTargetMT),
      dayActualMT: Number(formState.dayActualMT),
      dayBagsCount: Number(formState.dayBagsCount),
      daySapQtyMT: Number(formState.daySapQtyMT),
      dayWastageKg: Number(formState.dayWastageKg),
      dayRunningHours: Number(formState.dayRunningHours),
      dayShutdownHours: Number(formState.dayShutdownHours),
      dayShutdownReason: formState.dayShutdownReason,
      dayWastageReason: formState.dayWastageReason,
      nightSupervisor: formState.nightSupervisor,
      nightOperator: formState.nightOperator,
      nightLabourCount: Number(formState.nightLabourCount),
      nightTargetMT: Number(formState.nightTargetMT),
      nightActualMT: Number(formState.nightActualMT),
      nightBagsCount: Number(formState.nightBagsCount),
      nightSapQtyMT: Number(formState.nightSapQtyMT),
      nightWastageKg: Number(formState.nightWastageKg),
      nightRunningHours: Number(formState.nightRunningHours),
      nightShutdownHours: Number(formState.nightShutdownHours),
      nightShutdownReason: formState.nightShutdownReason,
      nightWastageReason: formState.nightWastageReason,
    });

    if (!res.success) {
      setFormError(res.error || 'Failed to validate operational data.');
      return;
    }

    setShowAddModal(false);
  };

  const handleExportExcel = () => {
    const exportData = filteredRecords.map((r) => ({
      'Log Date': r.date,
      'Machine Code': r.machineCode,
      'SKU Code': r.skuCode,
      'SKU Name': r.skuName,
      'Day Supervisor': r.daySupervisor,
      'Day Operator': r.dayOperator,
      'Day Labour Count': r.dayLabourCount,
      'Day Actual (MT)': r.dayActualMT,
      'Day Target (MT)': r.dayTargetMT,
      'Day Bags': r.dayBagsCount,
      'Day SAP Qty (MT)': r.daySapQtyMT,
      'Day Wastage (Kg)': r.dayWastageKg,
      'Day Run Hours': r.dayRunningHours,
      'Day Shutdown Hours': r.dayShutdownHours,
      'Day Shutdown Reason': r.dayShutdownReason || '',
      'Night Supervisor': r.nightSupervisor,
      'Night Operator': r.nightOperator,
      'Night Labour Count': r.nightLabourCount,
      'Night Actual (MT)': r.nightActualMT,
      'Night Target (MT)': r.nightTargetMT,
      'Night Bags': r.nightBagsCount,
      'Night SAP Qty (MT)': r.nightSapQtyMT,
      'Night Wastage (Kg)': r.nightWastageKg,
      'Night Run Hours': r.nightRunningHours,
      'Night Shutdown Hours': r.nightShutdownHours,
      'Night Shutdown Reason': r.nightShutdownReason || '',
      'Total 24h Actual (MT)': r.totalActualMT,
      'Total 24h Target (MT)': r.totalTargetMT,
      'Target Achievement %': r.achievementPercent,
      'Total Wastage (Kg)': r.totalWastageKg,
      'Wastage %': r.wastagePercent,
      'Total Running Hours': r.totalRunningHours,
      'Machine Utilization %': r.utilizationPercent,
      'SAP Variance (MT)': r.sapVarianceMT,
      'Status': r.status,
      'Submitted By': r.submittedBy,
      'Approved By': r.approvedBy || '',
    }));

    exportToExcel(`POMS_Daily_Production_${selectedDate}`, {
      Daily_Production_Log: exportData,
    });
  };

  const handleExportPDF = () => {
    const totalMT = Number(filteredRecords.reduce((acc, r) => acc + r.totalActualMT, 0).toFixed(2));
    const targetMT = Number(filteredRecords.reduce((acc, r) => acc + r.totalTargetMT, 0).toFixed(2));
    const ach = targetMT > 0 ? Number(((totalMT / targetMT) * 100).toFixed(1)) : 0;
    exportDailyProductionPDF(currentPlant.name, selectedDate, filteredRecords, totalMT, targetMT, ach);
  };

  // Status badge helper
  const getStatusBadge = (status: DailyProductionRecord['status']) => {
    switch (status) {
      case 'HOD_Approved':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="h-3 w-3 mr-1" /> HOD Approved
          </span>
        );
      case 'SAP_Synced':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
            <Check className="h-3 w-3 mr-1" /> SAP Synced
          </span>
        );
      case 'Submitted':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="h-3 w-3 mr-1" /> Pending HOD Review
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-300">
            <XCircle className="h-3 w-3 mr-1" /> Rejected / Needs Edit
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700">
            Draft
          </span>
        );
    }
  };

  const isHODOrAdmin =
    currentUser.role === 'hod' ||
    currentUser.role === 'plant_head' ||
    currentUser.role === 'super_admin';

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header & Excel Replacement Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2.5">
            <FileSpreadsheet className="h-6 w-6 text-blue-800" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Daily Production Management & MIS Hub
            </h2>
            <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200">
              Excel Sheet Replacement
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Replaces manual Day/Night shift spreadsheets. Enter machine running hours, actual vs target MT, SAP sync numbers, and scrap.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleOpenAddModal()}
            className="flex items-center space-x-1.5 rounded-lg bg-blue-800 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-900 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Production Entry</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
            title="Download formatted Excel (.xlsx)"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={handleExportPDF}
            className="flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
            title="Generate Shift MIS PDF"
          >
            <FileSpreadsheet className="h-4 w-4 text-red-600" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* FILTER & SEARCH TOOLBAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search machine, SKU, supervisor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="text-slate-500 font-medium">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="Submitted">Pending HOD Review</option>
            <option value="HOD_Approved">HOD Approved</option>
            <option value="SAP_Synced">SAP Synced</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* SPREADSHEET MATRIX TABLE (DAY + NIGHT SIDE-BY-SIDE) */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              {/* Top grouping row */}
              <tr className="bg-slate-800 text-white font-bold border-b border-slate-700">
                <th colSpan={3} className="py-2.5 px-3 border-r border-slate-700">Machine & Product</th>
                <th colSpan={4} className="py-2.5 px-3 bg-amber-900/60 border-r border-slate-700 text-amber-200 text-center">
                  ☀️ DAY SHIFT (08:00 - 20:00)
                </th>
                <th colSpan={4} className="py-2.5 px-3 bg-indigo-900/60 border-r border-slate-700 text-indigo-200 text-center">
                  🌙 NIGHT SHIFT (20:00 - 08:00)
                </th>
                <th colSpan={4} className="py-2.5 px-3 bg-blue-900/80 border-r border-slate-700 text-blue-200 text-center">
                  ⚡ 24-HOUR COMBINED TOTALS & KPIS
                </th>
                <th colSpan={2} className="py-2.5 px-3 text-center">Workflow & Actions</th>
              </tr>
              {/* Column sub-header row */}
              <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 text-[11px]">
                <th className="py-2 px-3">Machine</th>
                <th className="py-2 px-3">SKU Code</th>
                <th className="py-2 px-3 border-r border-slate-200">Product Name</th>
                {/* Day */}
                <th className="py-2 px-2 bg-amber-50/70">Act (MT)</th>
                <th className="py-2 px-2 bg-amber-50/70">Run Hr</th>
                <th className="py-2 px-2 bg-amber-50/70">Scrap Kg</th>
                <th className="py-2 px-2 bg-amber-50/70 border-r border-slate-200">Downtime Reason</th>
                {/* Night */}
                <th className="py-2 px-2 bg-indigo-50/70">Act (MT)</th>
                <th className="py-2 px-2 bg-indigo-50/70">Run Hr</th>
                <th className="py-2 px-2 bg-indigo-50/70">Scrap Kg</th>
                <th className="py-2 px-2 bg-indigo-50/70 border-r border-slate-200">Downtime Reason</th>
                {/* Combined */}
                <th className="py-2 px-2 bg-blue-50/70">Total MT</th>
                <th className="py-2 px-2 bg-blue-50/70">Target MT</th>
                <th className="py-2 px-2 bg-blue-50/70">Ach %</th>
                <th className="py-2 px-2 bg-blue-50/70 border-r border-slate-200">SAP Var</th>
                <th className="py-2 px-3 text-center">Status</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={17} className="py-12 text-center text-slate-400">
                    <FileSpreadsheet className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="font-semibold text-slate-600">No production records found for {selectedDate}</p>
                    <p className="text-xs text-slate-400 mt-1">Click "New Production Entry" above to log shift output.</p>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                    {/* Machine & SKU */}
                    <td className="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap">
                      {record.machineCode}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-blue-700 font-semibold whitespace-nowrap">
                      {record.skuCode}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 max-w-xs truncate border-r border-slate-200" title={record.skuName}>
                      {record.skuName}
                    </td>

                    {/* Day Shift */}
                    <td className="py-2.5 px-2 font-mono font-bold text-slate-900 bg-amber-50/30 whitespace-nowrap">
                      {record.dayActualMT.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-2 text-slate-600 bg-amber-50/30 whitespace-nowrap">
                      {record.dayRunningHours}h
                    </td>
                    <td className="py-2.5 px-2 text-amber-700 font-medium bg-amber-50/30 whitespace-nowrap">
                      {record.dayWastageKg}
                    </td>
                    <td className="py-2.5 px-2 text-[11px] text-slate-500 bg-amber-50/30 max-w-[120px] truncate border-r border-slate-200" title={record.dayShutdownReason}>
                      {record.dayShutdownReason || '-'}
                    </td>

                    {/* Night Shift */}
                    <td className="py-2.5 px-2 font-mono font-bold text-slate-900 bg-indigo-50/30 whitespace-nowrap">
                      {record.nightActualMT.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-2 text-slate-600 bg-indigo-50/30 whitespace-nowrap">
                      {record.nightRunningHours}h
                    </td>
                    <td className="py-2.5 px-2 text-amber-700 font-medium bg-indigo-50/30 whitespace-nowrap">
                      {record.nightWastageKg}
                    </td>
                    <td className="py-2.5 px-2 text-[11px] text-slate-500 bg-indigo-50/30 max-w-[120px] truncate border-r border-slate-200" title={record.nightShutdownReason}>
                      {record.nightShutdownReason || '-'}
                    </td>

                    {/* Totals */}
                    <td className="py-2.5 px-2 font-mono font-black text-slate-900 bg-blue-50/30 whitespace-nowrap">
                      {record.totalActualMT.toFixed(2)} MT
                    </td>
                    <td className="py-2.5 px-2 text-slate-600 bg-blue-50/30 whitespace-nowrap">
                      {record.totalTargetMT.toFixed(2)} MT
                    </td>
                    <td className="py-2.5 px-2 font-bold bg-blue-50/30 whitespace-nowrap">
                      <span className={record.achievementPercent >= 90 ? 'text-emerald-700' : 'text-amber-700'}>
                        {record.achievementPercent}%
                      </span>
                    </td>
                    <td className="py-2.5 px-2 font-mono text-[11px] bg-blue-50/30 border-r border-slate-200 whitespace-nowrap">
                      <span className={record.sapVarianceMT === 0 ? 'text-slate-500' : 'text-amber-700 font-bold'}>
                        {record.sapVarianceMT === 0 ? '0.00' : `${record.sapVarianceMT > 0 ? '+' : ''}${record.sapVarianceMT}`}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      {getStatusBadge(record.status)}
                    </td>

                    {/* Actions & HOD Verification */}
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-1">
                        <button
                          onClick={() => setViewingRecord(record)}
                          className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded"
                          title="View Full Shift Breakdown & Audit Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {/* HOD Approval Actions */}
                        {isHODOrAdmin && record.status === 'Submitted' && (
                          <>
                            <button
                              onClick={() => approveProductionRecord(record.id, currentUser.name)}
                              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold shadow-2xs"
                              title="Approve shift quantities"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => setRejectModalRecordId(record.id)}
                              className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-bold"
                              title="Reject with note"
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {/* SAP Sync Action */}
                        {record.status === 'HOD_Approved' && (
                          <button
                            onClick={() => syncRecordWithSAP(record.id)}
                            className="px-2 py-1 bg-blue-700 hover:bg-blue-800 text-white rounded text-[10px] font-bold"
                            title="Push actual production directly to SAP S/4HANA"
                          >
                            Sync SAP
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary Row */}
        {filteredRecords.length > 0 && (
          <div className="bg-slate-900 text-white p-3.5 flex flex-wrap items-center justify-between text-xs font-semibold gap-3">
            <div className="flex items-center space-x-4">
              <span>Rows: {filteredRecords.length} Machines Logged</span>
              <span className="text-slate-400">|</span>
              <span>Total Actual: <strong className="text-emerald-400">{filteredRecords.reduce((a, b) => a + b.totalActualMT, 0).toFixed(2)} MT</strong></span>
              <span className="text-slate-400">|</span>
              <span>Total Target: <strong>{filteredRecords.reduce((a, b) => a + b.totalTargetMT, 0).toFixed(2)} MT</strong></span>
            </div>
            <div className="flex items-center space-x-4">
              <span>Total Scrap: <strong className="text-amber-300">{filteredRecords.reduce((a, b) => a + b.totalWastageKg, 0).toFixed(1)} Kg</strong></span>
              <span className="text-slate-400">|</span>
              <span>Total Run Time: <strong>{filteredRecords.reduce((a, b) => a + b.totalRunningHours, 0).toFixed(1)} hrs</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: STEP ENTRY FORM FOR PRODUCTION LOGSHEET */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-8">
            {/* Modal Header */}
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">New Daily Production Log Entry</h3>
                <p className="text-xs text-slate-400 mt-0.5">Captures Day & Night Shift telemetry with automatic validation</p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white rounded-lg p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProductionRecord} className="p-6 space-y-5">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2 text-xs text-red-700 font-semibold">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Top Row: Date, Machine, SKU */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Production Date</label>
                  <input
                    type="date"
                    value={formState.date}
                    onChange={(e) => setFormState({ ...formState, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Machine</label>
                  <select
                    value={formState.machineId}
                    onChange={(e) => {
                      const mach = machines.find((m) => m.id === e.target.value);
                      setFormState({
                        ...formState,
                        machineId: e.target.value,
                        dayTargetMT: mach?.capacityMTPerShift || 5.0,
                        nightTargetMT: mach?.capacityMTPerShift || 5.0,
                      });
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-medium cursor-pointer"
                    required
                  >
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code} - {m.name} ({m.group})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Active SKU / Product</label>
                  <select
                    value={formState.skuId}
                    onChange={(e) => setFormState({ ...formState, skuId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-medium cursor-pointer"
                    required
                  >
                    {skus.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} - {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Two Column Layout: DAY SHIFT vs NIGHT SHIFT */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Day Shift Box */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                    <span className="text-xs font-bold text-amber-900 flex items-center gap-1">
                      ☀️ Day Shift (08:00 - 20:00)
                    </span>
                    <span className="text-[10px] text-amber-700 font-semibold">12h Cycle</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Day Supervisor</label>
                      <input
                        type="text"
                        value={formState.daySupervisor}
                        onChange={(e) => setFormState({ ...formState, daySupervisor: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Day Operator</label>
                      <input
                        type="text"
                        value={formState.dayOperator}
                        onChange={(e) => setFormState({ ...formState, dayOperator: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Actual (MT)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formState.dayActualMT}
                        onChange={(e) => setFormState({ ...formState, dayActualMT: Number(e.target.value), daySapQtyMT: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Target (MT)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formState.dayTargetMT}
                        onChange={(e) => setFormState({ ...formState, dayTargetMT: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Labour Count</label>
                      <input
                        type="number"
                        value={formState.dayLabourCount}
                        onChange={(e) => setFormState({ ...formState, dayLabourCount: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Run Hours</label>
                      <input
                        type="number"
                        step="0.1"
                        max="12"
                        value={formState.dayRunningHours}
                        onChange={(e) => setFormState({ ...formState, dayRunningHours: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Shutdown Hr</label>
                      <input
                        type="number"
                        step="0.1"
                        max="12"
                        value={formState.dayShutdownHours}
                        onChange={(e) => setFormState({ ...formState, dayShutdownHours: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Wastage (Kg)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formState.dayWastageKg}
                        onChange={(e) => setFormState({ ...formState, dayWastageKg: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs font-mono text-amber-800"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Shutdown Reason</label>
                    <select
                      value={formState.dayShutdownReason}
                      onChange={(e) => setFormState({ ...formState, dayShutdownReason: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                    >
                      {SHUTDOWN_REASONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Night Shift Box */}
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-indigo-200 pb-2">
                    <span className="text-xs font-bold text-indigo-900 flex items-center gap-1">
                      🌙 Night Shift (20:00 - 08:00)
                    </span>
                    <span className="text-[10px] text-indigo-700 font-semibold">12h Cycle</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Night Supervisor</label>
                      <input
                        type="text"
                        value={formState.nightSupervisor}
                        onChange={(e) => setFormState({ ...formState, nightSupervisor: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Night Operator</label>
                      <input
                        type="text"
                        value={formState.nightOperator}
                        onChange={(e) => setFormState({ ...formState, nightOperator: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Actual (MT)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formState.nightActualMT}
                        onChange={(e) => setFormState({ ...formState, nightActualMT: Number(e.target.value), nightSapQtyMT: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Target (MT)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formState.nightTargetMT}
                        onChange={(e) => setFormState({ ...formState, nightTargetMT: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Labour Count</label>
                      <input
                        type="number"
                        value={formState.nightLabourCount}
                        onChange={(e) => setFormState({ ...formState, nightLabourCount: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Run Hours</label>
                      <input
                        type="number"
                        step="0.1"
                        max="12"
                        value={formState.nightRunningHours}
                        onChange={(e) => setFormState({ ...formState, nightRunningHours: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Shutdown Hr</label>
                      <input
                        type="number"
                        step="0.1"
                        max="12"
                        value={formState.nightShutdownHours}
                        onChange={(e) => setFormState({ ...formState, nightShutdownHours: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Wastage (Kg)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formState.nightWastageKg}
                        onChange={(e) => setFormState({ ...formState, nightWastageKg: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs font-mono text-amber-800"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Shutdown Reason</label>
                    <select
                      value={formState.nightShutdownReason}
                      onChange={(e) => setFormState({ ...formState, nightShutdownReason: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                    >
                      {SHUTDOWN_REASONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Real-time Dynamic Computation Preview Bar */}
              <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-wrap items-center justify-between text-xs gap-3">
                <div>
                  <span className="text-slate-400">Total Actual:</span>{' '}
                  <strong className="text-base text-emerald-400 font-mono">{totalActualMT} MT</strong>
                </div>
                <div>
                  <span className="text-slate-400">Target:</span>{' '}
                  <strong className="font-mono">{totalTargetMT} MT</strong>
                </div>
                <div>
                  <span className="text-slate-400">Achievement:</span>{' '}
                  <strong className={achievementPercent >= 90 ? 'text-emerald-400' : 'text-amber-400'}>
                    {achievementPercent}%
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">Total Runtime:</span>{' '}
                  <strong>{totalRunningHours} hrs</strong>
                </div>
                <div>
                  <span className="text-slate-400">Scrap Rate:</span>{' '}
                  <strong className="text-amber-300">{wastagePercent}% ({totalWastageKg} Kg)</strong>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-800 hover:bg-blue-900 rounded-lg shadow-xs"
                >
                  Save & Submit Production Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: VIEW DETAILS */}
      {viewingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">
                Shift Logsheet Details: {viewingRecord.machineCode}
              </h3>
              <button
                onClick={() => setViewingRecord(null)}
                className="text-slate-400 hover:text-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div>
                  <span className="text-slate-500 font-medium">SKU:</span>{' '}
                  <p className="font-bold text-slate-800">{viewingRecord.skuName}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Date:</span>{' '}
                  <p className="font-bold text-slate-800">{viewingRecord.date}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 space-y-1">
                  <p className="font-bold text-amber-900">☀️ Day Shift Details</p>
                  <p className="text-slate-600">Supervisor: <span className="font-semibold text-slate-800">{viewingRecord.daySupervisor}</span></p>
                  <p className="text-slate-600">Operator: <span className="font-semibold text-slate-800">{viewingRecord.dayOperator}</span></p>
                  <p className="text-slate-600">Actual Output: <span className="font-bold text-slate-900">{viewingRecord.dayActualMT} MT</span></p>
                  <p className="text-slate-600">Run Time: <span>{viewingRecord.dayRunningHours} hrs</span></p>
                  <p className="text-slate-600">Shutdown: <span>{viewingRecord.dayShutdownHours} hrs ({viewingRecord.dayShutdownReason})</span></p>
                </div>

                <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-200 space-y-1">
                  <p className="font-bold text-indigo-900">🌙 Night Shift Details</p>
                  <p className="text-slate-600">Supervisor: <span className="font-semibold text-slate-800">{viewingRecord.nightSupervisor}</span></p>
                  <p className="text-slate-600">Operator: <span className="font-semibold text-slate-800">{viewingRecord.nightOperator}</span></p>
                  <p className="text-slate-600">Actual Output: <span className="font-bold text-slate-900">{viewingRecord.nightActualMT} MT</span></p>
                  <p className="text-slate-600">Run Time: <span>{viewingRecord.nightRunningHours} hrs</span></p>
                  <p className="text-slate-600">Shutdown: <span>{viewingRecord.nightShutdownHours} hrs ({viewingRecord.nightShutdownReason})</span></p>
                </div>
              </div>

              <div className="p-3 bg-slate-900 text-white rounded-lg space-y-1">
                <div className="flex justify-between">
                  <span>Total 24h Output:</span>
                  <span className="font-bold text-emerald-400">{viewingRecord.totalActualMT} MT</span>
                </div>
                <div className="flex justify-between">
                  <span>Target Achievement:</span>
                  <span className="font-bold">{viewingRecord.achievementPercent}%</span>
                </div>
                <div className="flex justify-between">
                  <span>SAP Feed Variance:</span>
                  <span className="font-bold text-amber-300">{viewingRecord.sapVarianceMT} MT</span>
                </div>
                <div className="flex justify-between">
                  <span>Audit Trail Status:</span>
                  <span className="font-semibold text-blue-300">{viewingRecord.status} (by {viewingRecord.submittedBy})</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setViewingRecord(null)}
                className="px-4 py-2 text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECTION REASON MODAL */}
      {rejectModalRecordId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-red-600">Reject Production Logsheet</h3>
            <p className="mt-1 text-xs text-slate-600">
              Provide feedback for the supervisor to correct the logged hours or quantities.
            </p>
            <textarea
              value={rejectionComment}
              onChange={(e) => setRejectionComment(e.target.value)}
              placeholder="e.g. Runtime does not match machine telemetry log or scrap exceeds tolerance..."
              className="mt-3 w-full h-24 p-2.5 text-xs bg-slate-50 border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-red-600"
              required
            />
            <div className="mt-4 flex justify-end space-x-2">
              <button
                onClick={() => setRejectModalRecordId(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (rejectModalRecordId) {
                    rejectProductionRecord(rejectModalRecordId, rejectionComment || 'Revision requested', currentUser.name);
                    setRejectModalRecordId(null);
                    setRejectionComment('');
                  }
                }}
                className="px-3 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-md"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
