import React, { useState } from 'react';
import {
  DoorOpen,
  UserCheck,
  Search,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Scan,
  Download,
  Building,
  Users,
  Shield,
  Layers,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { GateEntryRecord, ShiftType, DepartmentType } from '../../types/poms';
import { exportToExcel, exportToCSV } from '../../utils/exportUtils';

export const GateEntryModule: React.FC = () => {
  const {
    gateEntries,
    addGateEntry,
    labourEmployees,
    contractors,
    selectedDate,
    currentUser,
    kpis,
  } = usePOMS();

  const [searchLabourCode, setSearchLabourCode] = useState('');
  const [selectedLabour, setSelectedLabour] = useState<any | null>(null);
  const [shift, setShift] = useState<ShiftType>('DAY');
  const [gateNo, setGateNo] = useState('Gate 1 (Main Ingress)');
  const [inTime, setInTime] = useState(new Date().toTimeString().slice(0, 5));
  const [notes, setNotes] = useState('');
  const [formMsg, setFormMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [filterShift, setFilterShift] = useState<string>('ALL');

  // Filter gate logs for today
  const todayEntries = gateEntries.filter((g) => {
    const matchesDate = g.date === selectedDate;
    const matchesShift = filterShift === 'ALL' || g.shift === filterShift;
    return matchesDate && matchesShift;
  });

  // Handle Labour ID lookup
  const handleLookupCode = (code: string) => {
    setSearchLabourCode(code);
    const found = labourEmployees.find(
      (l) => l.labourCode.toLowerCase() === code.trim().toLowerCase() || l.id.toLowerCase() === code.trim().toLowerCase()
    );
    if (found) {
      setSelectedLabour(found);
      setFormMsg(null);
    } else {
      setSelectedLabour(null);
    }
  };

  const handleQuickSubmitGateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLabour) {
      setFormMsg({ type: 'error', text: 'Please enter a valid Labour or Employee Code first.' });
      return;
    }

    // Determine status (Late if after 08:15 for Day shift)
    const isLate = shift === 'DAY' && inTime > '08:15';
    const status = isLate ? 'Late Entry' : 'Present';

    const res = addGateEntry({
      date: selectedDate,
      labourId: selectedLabour.id,
      labourCode: selectedLabour.labourCode,
      name: selectedLabour.name,
      contractorName: selectedLabour.contractorName || 'Direct Plant Payroll',
      department: selectedLabour.department,
      shift,
      gateNo,
      inTime,
      status,
      notes: notes || undefined,
    });

    if (res.success) {
      setFormMsg({
        type: 'success',
        text: `Gate Ingress logged successfully for ${selectedLabour.name} (${selectedLabour.labourCode}). Status: ${status}`,
      });
      setSearchLabourCode('');
      setSelectedLabour(null);
      setNotes('');
    }
  };

  const handleExportGateLogs = () => {
    const data = todayEntries.map((e) => ({
      'Date': e.date,
      'Labour Code': e.labourCode,
      'Full Name': e.name,
      'Contractor / Employer': e.contractorName,
      'Department': e.department,
      'Shift': e.shift,
      'Gate No': e.gateNo,
      'IN Time': e.inTime,
      'OUT Time': e.outTime || 'On-Duty',
      'Attendance Status': e.status,
      'Notes': e.notes || '',
    }));
    exportToExcel(`POMS_Gate_Attendance_${selectedDate}`, { Gate_Muster: data });
  };

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2.5">
            <DoorOpen className="h-6 w-6 text-blue-800" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Gate Entry & Biometric Attendance Muster
            </h2>
            <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200">
              Turnstile Control
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Auto-fetch employee and contractor labour details by ID, record IN/OUT timestamps, calculate shift strength, and log late entries.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportGateLogs}
            className="flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            <span>Export Gate Muster (Excel)</span>
          </button>
        </div>
      </div>

      {/* MANPOWER STATS SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Present Today</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{kpis.presentManpower} <span className="text-xs font-normal text-slate-500">Workers</span></p>
          <span className="text-xs text-emerald-700 font-bold">{kpis.attendancePercent}% Plant Strength</span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Day Shift IN</span>
          <p className="text-2xl font-black text-amber-900 mt-1">112 <span className="text-xs font-normal text-slate-500">Day Staff</span></p>
          <span className="text-xs text-slate-500 font-medium">08:00 - 20:00 Cycle</span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Night Shift IN</span>
          <p className="text-2xl font-black text-indigo-900 mt-1">72 <span className="text-xs font-normal text-slate-500">Night Staff</span></p>
          <span className="text-xs text-slate-500 font-medium">20:00 - 08:00 Cycle</span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Contractors Active</span>
          <p className="text-2xl font-black text-blue-900 mt-1">{contractors.length} <span className="text-xs font-normal text-slate-500">Agencies</span></p>
          <span className="text-xs text-slate-500 font-medium">Apex, Shiva, Dynamic</span>
        </div>
      </div>

      {/* TWO COLUMN WORKSPACE: QUICK SCAN ENTRY + LIVE STREAM */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Quick Gate Entry / Scan Box */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
            <Scan className="h-5 w-5 text-blue-800" />
            <h3 className="text-sm font-bold text-slate-900">Quick Gate Entry / Scan Station</h3>
          </div>

          {formMsg && (
            <div
              className={`p-3 rounded-lg text-xs font-semibold flex items-center space-x-2 ${
                formMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {formMsg.type === 'success' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
              <span>{formMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleQuickSubmitGateEntry} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Enter / Scan Labour Code or Employee ID
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="e.g. EMP-1001 or LBR-APX-01"
                  value={searchLabourCode}
                  onChange={(e) => handleLookupCode(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  required
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Try: <span className="font-mono text-blue-700 cursor-pointer hover:underline" onClick={() => handleLookupCode('EMP-1001')}>EMP-1001</span>, <span className="font-mono text-blue-700 cursor-pointer hover:underline" onClick={() => handleLookupCode('LBR-APX-01')}>LBR-APX-01</span>, <span className="font-mono text-blue-700 cursor-pointer hover:underline" onClick={() => handleLookupCode('LBR-SHV-01')}>LBR-SHV-01</span>
              </p>
            </div>

            {/* Auto-populated Labour Info Card */}
            {selectedLabour ? (
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1.5 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">{selectedLabour.name}</span>
                  <span className="font-mono text-[10px] font-bold bg-blue-200 text-blue-900 px-1.5 py-0.5 rounded">
                    {selectedLabour.labourCode}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-0.5">
                  <p>Designation: <span className="font-semibold text-slate-800">{selectedLabour.designation}</span></p>
                  <p>Department: <span className="font-semibold text-slate-800">{selectedLabour.department}</span></p>
                  <p>Contractor: <span className="font-semibold text-slate-800">{selectedLabour.contractorName || 'Direct Payroll'}</span></p>
                  <p>Skill: <span className="font-semibold text-emerald-700">{selectedLabour.skillLevel}</span></p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-center text-slate-400">
                <Users className="h-6 w-6 mx-auto mb-1 opacity-50" />
                <p className="font-medium text-[11px]">Type code above to auto-populate profile details</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Shift</label>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value as ShiftType)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-1.5"
                >
                  <option value="DAY">Day Shift (08:00 - 20:00)</option>
                  <option value="NIGHT">Night Shift (20:00 - 08:00)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">IN Time</label>
                <input
                  type="time"
                  value={inTime}
                  onChange={(e) => setInTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-1.5 font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Entry Gate</label>
              <select
                value={gateNo}
                onChange={(e) => setGateNo(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-1.5"
              >
                <option value="Gate 1 (Main Ingress)">Gate 1 (Main Ingress)</option>
                <option value="Gate 2 (Labour Turnstile)">Gate 2 (Labour Turnstile)</option>
                <option value="Gate 3 (Logistics Yard)">Gate 3 (Logistics Yard)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Remarks / Note (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Overtime assigned for extruder changeover..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-1.5"
              />
            </div>

            <button
              type="submit"
              disabled={!selectedLabour}
              className="w-full py-2.5 bg-blue-800 hover:bg-blue-900 disabled:bg-slate-300 text-white rounded-lg font-bold text-xs shadow-xs transition-colors"
            >
              Punch Gate IN Record
            </button>
          </form>
        </div>

        {/* Right Column: Live Gate Attendance Stream Table */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Today's Gate Ingress Stream ({selectedDate})</h3>
                <p className="text-xs text-slate-500">Live turnstile timestamps and department distribution</p>
              </div>

              <div className="flex items-center space-x-2 text-xs">
                <span className="text-slate-500">Shift:</span>
                <select
                  value={filterShift}
                  onChange={(e) => setFilterShift(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded px-2 py-1"
                >
                  <option value="ALL">All Shifts</option>
                  <option value="DAY">Day Shift</option>
                  <option value="NIGHT">Night Shift</option>
                </select>
              </div>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <th className="py-2 px-3">Labour Code</th>
                    <th className="py-2 px-3">Full Name</th>
                    <th className="py-2 px-3">Employer / Contractor</th>
                    <th className="py-2 px-3">Department</th>
                    <th className="py-2 px-3">Shift</th>
                    <th className="py-2 px-3">IN Time</th>
                    <th className="py-2 px-3">Gate</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {todayEntries.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        No gate entries logged for this date filter.
                      </td>
                    </tr>
                  ) : (
                    todayEntries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{entry.labourCode}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{entry.name}</td>
                        <td className="py-2.5 px-3 text-slate-600 max-w-[150px] truncate">{entry.contractorName}</td>
                        <td className="py-2.5 px-3 text-slate-700">{entry.department}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${entry.shift === 'DAY' ? 'bg-amber-50 text-amber-800' : 'bg-indigo-50 text-indigo-800'}`}>
                            {entry.shift}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{entry.inTime}</td>
                        <td className="py-2.5 px-3 text-slate-500 text-[11px]">{entry.gateNo.replace(' (Main Ingress)', '').replace(' (Labour Turnstile)', '')}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              entry.status === 'Present'
                                ? 'bg-emerald-100 text-emerald-800'
                                : entry.status === 'Late Entry'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {entry.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Showing {todayEntries.length} Ingress Records</span>
            <span>Security Turnstile Controller Sync: 100% OK</span>
          </div>
        </div>
      </div>
    </div>
  );
};
