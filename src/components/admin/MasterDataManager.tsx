import React, { useState } from 'react';
import {
  Database,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Search,
  Building,
  Cpu,
  Layers,
  Users,
  Warehouse,
  Shield,
  History,
  Download,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { exportToExcel } from '../../utils/exportUtils';

export const MasterDataManager: React.FC = () => {
  const {
    machines,
    skus,
    contractors,
    labourEmployees,
    godowns,
    auditLogs,
    currentUser,
    selectedDate,
  } = usePOMS();

  const [activeTab, setActiveTab] = useState<'MACHINES' | 'SKUS' | 'CONTRACTORS' | 'LABOUR' | 'GODOWNS' | 'AUDIT'>('MACHINES');
  const [searchQuery, setSearchQuery] = useState('');

  const handleExportMaster = () => {
    exportToExcel(`POMS_Master_Data_Export_${selectedDate}`, {
      Machines: machines.map((m) => ({ Code: m.code, Name: m.name, Group: m.group, Location: m.location, CapacityMTPerShift: m.capacityMTPerShift })),
      SKUs: skus.map((s) => ({ Code: s.code, Name: s.name, Category: s.category, GSM: s.gsm, WeightGrams: s.unitWeightGrams })),
      Contractors: contractors.map((c) => ({ Name: c.name, Contact: c.contactPerson, Phone: c.phone, RatePerMT: c.ratePerMT })),
      Labour_Muster: labourEmployees.map((l) => ({ Code: l.labourCode, Name: l.name, Department: l.department, Contractor: l.contractorName, Skill: l.skillLevel })),
    });
  };

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2.5">
            <Database className="h-6 w-6 text-blue-800" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Plant Master Data & System Administration
            </h2>
            <span className="rounded-md bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-800 border border-purple-200">
              Master Tables & Audit Trail
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Maintain plant infrastructure configs, SKU specifications, contractor payroll rates, and complete tamper-evident audit trails.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportMaster}
            className="flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            <span>Export Masters (Excel)</span>
          </button>
        </div>
      </div>

      {/* MASTER DATA SELECTOR TABS */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 text-xs">
        {[
          { id: 'MACHINES', label: `1. Production Machines (${machines.length})`, icon: Cpu },
          { id: 'SKUS', label: `2. Finished SKU Master (${skus.length})`, icon: Layers },
          { id: 'CONTRACTORS', label: `3. Contractors & Agencies (${contractors.length})`, icon: Building },
          { id: 'LABOUR', label: `4. Labour & Employee Master (${labourEmployees.length})`, icon: Users },
          { id: 'GODOWNS', label: `5. Godowns & Locations (${godowns.length})`, icon: Warehouse },
          { id: 'AUDIT', label: `6. System Audit Trail (${auditLogs.length})`, icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl font-bold transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-blue-800 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: MACHINES MASTER */}
      {activeTab === 'MACHINES' && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <span className="font-bold text-xs text-slate-800">Manufacturing Production Lines Master</span>
            <span className="text-xs text-slate-500">20 Active Assets Configured</span>
          </div>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-2.5 px-3">Line Code</th>
                <th className="py-2.5 px-3">Machine Name</th>
                <th className="py-2.5 px-3">Group</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">Rated Capacity / Shift</th>
                <th className="py-2.5 px-3">Current Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {machines.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-bold text-blue-700">{m.code}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{m.name}</td>
                  <td className="py-2.5 px-3 text-slate-700">{m.group}</td>
                  <td className="py-2.5 px-3 text-slate-600">{m.location}</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{m.capacityMTPerShift} MT</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: SKUS MASTER */}
      {activeTab === 'SKUS' && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800">
            Product & SKU Master Catalogue
          </div>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-2.5 px-3">SKU Code</th>
                <th className="py-2.5 px-3">Product Name</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">GSM</th>
                <th className="py-2.5 px-3">Standard Weight</th>
                <th className="py-2.5 px-3">Target Shift Output</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {skus.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-bold text-blue-700">{s.code}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{s.name}</td>
                  <td className="py-2.5 px-3 text-slate-700">{s.category}</td>
                  <td className="py-2.5 px-3 font-mono">{s.gsm} gsm</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{s.unitWeightGrams} g</td>
                  <td className="py-2.5 px-3 font-mono text-emerald-700 font-bold">{s.targetProductionMTPerShift} MT</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: CONTRACTORS */}
      {activeTab === 'CONTRACTORS' && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800">
            Approved Labour Contractor Agencies
          </div>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-2.5 px-3">Contractor Name</th>
                <th className="py-2.5 px-3">Contact Person</th>
                <th className="py-2.5 px-3">Phone</th>
                <th className="py-2.5 px-3">Active Manpower</th>
                <th className="py-2.5 px-3">Loading Rate / MT</th>
                <th className="py-2.5 px-3">Compliance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {contractors.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-bold text-slate-900">{c.name}</td>
                  <td className="py-2.5 px-3 text-slate-700">{c.contactPerson}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600">{c.phone}</td>
                  <td className="py-2.5 px-3 font-bold text-blue-700">{c.activeLabourCount} Staff</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-900">₹{c.ratePerMT} / MT</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: LABOUR MUSTER */}
      {activeTab === 'LABOUR' && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800">
            Employee & Labour Master Directory
          </div>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-2.5 px-3">Labour Code</th>
                <th className="py-2.5 px-3">Name</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3">Designation</th>
                <th className="py-2.5 px-3">Contractor / Employer</th>
                <th className="py-2.5 px-3">Skill Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {labourEmployees.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-bold text-blue-700">{l.labourCode}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{l.name}</td>
                  <td className="py-2.5 px-3 text-slate-700">{l.department}</td>
                  <td className="py-2.5 px-3 text-slate-600">{l.designation}</td>
                  <td className="py-2.5 px-3 text-slate-800 font-medium">{l.contractorName || 'Direct Roll'}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800">
                      {l.skillLevel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 5: GODOWNS */}
      {activeTab === 'GODOWNS' && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800">
            Godowns & Storage Locations Master
          </div>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-2.5 px-3">Godown Code</th>
                <th className="py-2.5 px-3">Godown Name</th>
                <th className="py-2.5 px-3">Storage Type</th>
                <th className="py-2.5 px-3">Capacity (MT)</th>
                <th className="py-2.5 px-3">Current Stock</th>
                <th className="py-2.5 px-3">Bay Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {godowns.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-bold text-blue-700">{g.code}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{g.name}</td>
                  <td className="py-2.5 px-3 text-slate-700">{g.type}</td>
                  <td className="py-2.5 px-3 font-mono font-bold">{g.capacityMT} MT</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">{g.currentStockMT} MT</td>
                  <td className="py-2.5 px-3 text-slate-600">{g.bayCount} Bays</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 6: AUDIT TRAIL */}
      {activeTab === 'AUDIT' && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <span className="font-bold text-xs text-slate-800">Immutable System Audit Log (21 CFR Part 11 Compliant)</span>
            <span className="text-xs text-slate-500">Auto-tracks every creation, edit & approval</span>
          </div>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">User</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Entity</th>
                <th className="py-2.5 px-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {new Date(a.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{a.userName}</td>
                  <td className="py-2.5 px-3 text-slate-600 uppercase text-[10px] font-bold">{a.userRole}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        a.action === 'CREATE'
                          ? 'bg-blue-100 text-blue-800'
                          : a.action === 'APPROVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : a.action === 'REJECT'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {a.action}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-700">{a.entity}</td>
                  <td className="py-2.5 px-3 text-slate-600 max-w-sm truncate">{a.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
