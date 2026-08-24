import React, { useState } from 'react';
import {
  Truck,
  Plus,
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  Warehouse,
  FileText,
  Weight,
  UserCheck,
  Search,
  Filter,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { LoadingUnloadingRecord } from '../../types/poms';
import { exportToExcel } from '../../utils/exportUtils';

export const LoadingUnloadingModule: React.FC = () => {
  const {
    loadingRecords,
    addLoadingRecord,
    updateLoadingStage,
    godowns,
    skus,
    contractors,
    selectedDate,
    currentUser,
  } = usePOMS();

  const [showAddModal, setShowAddModal] = useState(false);
  const [activeGatePassModal, setActiveGatePassModal] = useState<LoadingUnloadingRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  // Form State
  const [formState, setFormState] = useState({
    date: selectedDate,
    type: 'Loading (Dispatch)' as LoadingUnloadingRecord['type'],
    vehicleNo: 'GJ-01-BX-9944',
    driverName: 'Harpreet Singh',
    driverPhone: '+91 94280 11990',
    godownId: godowns[0]?.id || '',
    skuId: skus[0]?.id || '',
    materialDescription: '',
    bagsCount: 40000,
    weightMT: 16.5,
    contractorId: contractors[0]?.id || '',
    labourCount: 6,
    gateNo: 'Gate 3 (Logistics Yard)',
    stage: 'In Bay (Active)' as LoadingUnloadingRecord['stage'],
    inTime: '08:30',
    remarks: 'Dispatched to Wholesale Depot',
  });

  const filteredRecords = loadingRecords.filter((rec) => {
    const matchesSearch =
      rec.vehicleNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.driverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.godownName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.gatePassNo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'ALL' || rec.type.includes(typeFilter);
    return matchesSearch && matchesType;
  });

  const handleCreateShipment = (e: React.FormEvent) => {
    e.preventDefault();
    const targetGodown = godowns.find((g) => g.id === formState.godownId) || godowns[0];
    const targetSku = skus.find((s) => s.id === formState.skuId);
    const targetContractor = contractors.find((c) => c.id === formState.contractorId) || contractors[0];

    addLoadingRecord({
      date: formState.date,
      type: formState.type,
      vehicleNo: formState.vehicleNo.toUpperCase(),
      driverName: formState.driverName,
      driverPhone: formState.driverPhone,
      godownId: targetGodown.id,
      godownName: targetGodown.name,
      skuId: targetSku?.id,
      skuName: targetSku?.name,
      materialDescription: formState.type.includes('Unloading') ? formState.materialDescription || 'PP Granules' : undefined,
      bagsCount: Number(formState.bagsCount),
      weightMT: Number(formState.weightMT),
      contractorId: targetContractor.id,
      contractorName: targetContractor.name,
      labourCount: Number(formState.labourCount),
      gateNo: formState.gateNo,
      stage: formState.stage,
      inTime: formState.inTime,
      remarks: formState.remarks,
    });

    setShowAddModal(false);
  };

  const handleNextStage = (record: LoadingUnloadingRecord) => {
    const stages: LoadingUnloadingRecord['stage'][] = [
      'Gate In',
      'Tare Weighbridge',
      'In Bay (Active)',
      'Gross Weighbridge',
      'Completed',
      'Gate Out',
    ];
    const currentIndex = stages.indexOf(record.stage);
    if (currentIndex < stages.length - 1) {
      const nextStage = stages[currentIndex + 1];
      updateLoadingStage(record.id, nextStage);
    }
  };

  const handleExportExcel = () => {
    const data = filteredRecords.map((r) => ({
      'Gate Pass No': r.gatePassNo,
      'Date': r.date,
      'Operation Type': r.type,
      'Vehicle No': r.vehicleNo,
      'Driver Name': r.driverName,
      'Driver Phone': r.driverPhone,
      'Godown': r.godownName,
      'Item / SKU': r.skuName || r.materialDescription || '',
      'Bags': r.bagsCount,
      'Weight (MT)': r.weightMT,
      'Loading Contractor': r.contractorName,
      'Crew Size': r.labourCount,
      'Current Stage': r.stage,
      'Gate IN': r.inTime,
      'Gate OUT': r.outTime || 'In Plant',
      'Remarks': r.remarks || '',
    }));
    exportToExcel(`POMS_Loading_Dispatch_${selectedDate}`, { Dispatch_Logistics: data });
  };

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2.5">
            <Truck className="h-6 w-6 text-blue-800" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Logistics: Loading, Unloading & Godowns
            </h2>
            <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-800 border border-blue-200">
              Godown 4 & 7 Hub
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Track vehicle weighbridge ingress, warehouse bay allocations (Godown 4 / 7), loading crews, and electronic gate passes.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 rounded-lg bg-blue-800 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-900 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Vehicle Entry (Gate In)</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            <span>Export Logistics Log</span>
          </button>
        </div>
      </div>

      {/* GODOWN STOCK CAPACITY PREVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {godowns.slice(0, 4).map((g) => {
          const occupancy = Number(((g.currentStockMT / g.capacityMT) * 100).toFixed(1));
          return (
            <div key={g.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {g.code}
                </span>
                <span className="text-xs font-bold text-slate-700">{occupancy}% Full</span>
              </div>
              <h4 className="text-xs font-bold text-slate-900 mt-2 line-clamp-1">{g.name}</h4>
              <div className="mt-2 flex items-baseline space-x-1">
                <span className="text-xl font-black text-slate-900">{g.currentStockMT}</span>
                <span className="text-xs text-slate-500">/ {g.capacityMT} MT</span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${occupancy > 80 ? 'bg-amber-500' : 'bg-blue-600'}`}
                  style={{ width: `${occupancy}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* FILTER & SEARCH */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search vehicle no, driver, pass no..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="text-slate-500 font-medium">Type:</span>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 outline-none"
          >
            <option value="ALL">All Operations</option>
            <option value="Loading">Loading (Dispatch)</option>
            <option value="Unloading">Unloading (Raw Material)</option>
          </select>
        </div>
      </div>

      {/* ACTIVE VEHICLE MOVEMENTS TABLE */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-800 text-white font-bold border-b border-slate-700">
                <th className="py-2.5 px-3">Gate Pass #</th>
                <th className="py-2.5 px-3">Operation</th>
                <th className="py-2.5 px-3">Vehicle No</th>
                <th className="py-2.5 px-3">Driver & Contact</th>
                <th className="py-2.5 px-3">Godown Location</th>
                <th className="py-2.5 px-3">SKU / Material</th>
                <th className="py-2.5 px-3">Qty & Weight</th>
                <th className="py-2.5 px-3">Contractor Crew</th>
                <th className="py-2.5 px-3 text-center">Lifecycle Stage</th>
                <th className="py-2.5 px-3 text-right">Stage Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-slate-400">
                    No vehicle logistics movements found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-blue-700 whitespace-nowrap">
                      {record.gatePassNo}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          record.type.includes('Loading')
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {record.type}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {record.vehicleNo}
                    </td>
                    <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                      <p className="font-semibold">{record.driverName}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{record.driverPhone}</p>
                    </td>
                    <td className="py-3 px-3 text-slate-800 font-medium whitespace-nowrap">
                      {record.godownName.split(' - ')[0]}
                    </td>
                    <td className="py-3 px-3 text-slate-700 max-w-[160px] truncate" title={record.skuName || record.materialDescription}>
                      {record.skuName || record.materialDescription}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <p className="font-bold text-slate-900 font-mono">{record.weightMT} MT</p>
                      <p className="text-[10px] text-slate-500">{record.bagsCount.toLocaleString()} bags</p>
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      <p className="font-medium text-slate-800">{record.contractorName.split(' ')[0]}</p>
                      <p className="text-[10px] text-slate-400">{record.labourCount} Workers</p>
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          record.stage === 'Completed' || record.stage === 'Gate Out'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : record.stage === 'In Bay (Active)'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse'
                            : 'bg-blue-50 text-blue-800 border border-blue-200'
                        }`}
                      >
                        {record.stage}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => setActiveGatePassModal(record)}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[10px] font-bold"
                          title="Print Gate Pass Slip"
                        >
                          Pass Slip
                        </button>
                        {record.stage !== 'Gate Out' && (
                          <button
                            onClick={() => handleNextStage(record)}
                            className="px-2.5 py-1 bg-blue-700 hover:bg-blue-800 text-white rounded text-[10px] font-bold flex items-center gap-1 shadow-2xs"
                          >
                            <span>Next Stage</span>
                            <ArrowRight className="h-3 w-3" />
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
      </div>

      {/* MODAL: NEW VEHICLE ENTRY */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-6">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">New Logistics Vehicle Gate Entry</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateShipment} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Operation Type</label>
                  <select
                    value={formState.type}
                    onChange={(e) => setFormState({ ...formState, type: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                  >
                    <option value="Loading (Dispatch)">Loading (Finished Goods Dispatch)</option>
                    <option value="Unloading (Raw Material)">Unloading (Raw Materials & Inks)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vehicle Registration Number</label>
                  <input
                    type="text"
                    placeholder="e.g. GJ-01-BX-8821"
                    value={formState.vehicleNo}
                    onChange={(e) => setFormState({ ...formState, vehicleNo: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono uppercase font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Driver Name</label>
                  <input
                    type="text"
                    value={formState.driverName}
                    onChange={(e) => setFormState({ ...formState, driverName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Driver Phone Number</label>
                  <input
                    type="text"
                    value={formState.driverPhone}
                    onChange={(e) => setFormState({ ...formState, driverPhone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Godown / Warehouse Bay</label>
                  <select
                    value={formState.godownId}
                    onChange={(e) => setFormState({ ...formState, godownId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                  >
                    {godowns.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.code} - {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">SKU / Material Item</label>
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
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Net Weight (MT)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formState.weightMT}
                    onChange={(e) => setFormState({ ...formState, weightMT: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Number of Bags / Packs</label>
                  <input
                    type="number"
                    value={formState.bagsCount}
                    onChange={(e) => setFormState({ ...formState, bagsCount: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assigned Labour Crew</label>
                  <input
                    type="number"
                    value={formState.labourCount}
                    onChange={(e) => setFormState({ ...formState, labourCount: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Loading Contractor Agency</label>
                <select
                  value={formState.contractorId}
                  onChange={(e) => setFormState({ ...formState, contractorId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                >
                  {contractors.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.contactPerson})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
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
                  Generate Gate Pass & Ingress
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GATE PASS SLIP PREVIEW MODAL */}
      {activeGatePassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="text-center border-b border-slate-200 pb-3">
              <h3 className="text-base font-black tracking-wider text-slate-900">
                ELECTRONIC GATE PASS & WEIGHBRIDGE SLIP
              </h3>
              <p className="text-xs text-slate-500">Plant Operations Management System (POMS) Logistics Hub</p>
              <span className="inline-block mt-2 font-mono font-black text-sm bg-blue-50 text-blue-900 px-3 py-1 rounded border border-blue-200">
                {activeGatePassModal.gatePassNo}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Vehicle No:</span>
                  <p className="font-mono font-bold text-slate-900 text-sm">{activeGatePassModal.vehicleNo}</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Operation:</span>
                  <p className="font-bold text-blue-800">{activeGatePassModal.type}</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Driver:</span>
                  <p className="font-semibold text-slate-800">{activeGatePassModal.driverName}</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Contact:</span>
                  <p className="font-mono text-slate-800">{activeGatePassModal.driverPhone}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                <div>
                  <span className="text-emerald-900 font-semibold">Net Weight:</span>
                  <p className="font-mono font-black text-emerald-950 text-base">{activeGatePassModal.weightMT} MT</p>
                </div>
                <div>
                  <span className="text-emerald-900 font-semibold">Quantity / Bags:</span>
                  <p className="font-mono font-bold text-slate-900">{activeGatePassModal.bagsCount.toLocaleString()} Bags</p>
                </div>
              </div>

              <div className="p-3 bg-slate-900 text-white rounded-lg text-[11px] space-y-1">
                <div className="flex justify-between">
                  <span>Godown Bay:</span>
                  <span className="font-bold text-blue-300">{activeGatePassModal.godownName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Contractor:</span>
                  <span className="font-bold">{activeGatePassModal.contractorName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Security IN Timestamp:</span>
                  <span className="font-mono text-slate-300">{activeGatePassModal.date} {activeGatePassModal.inTime}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3">
              <button
                onClick={() => setActiveGatePassModal(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold"
              >
                Close Pass
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
