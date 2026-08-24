import React, { useState } from 'react';
import {
  TrendingUp,
  Cpu,
  Users,
  AlertOctagon,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Download,
  AlertTriangle,
  Play,
  Pause,
  Wrench,
  ChevronRight,
  Filter,
  CheckSquare,
  FileSpreadsheet,
  Layers,
  Flame,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import { usePOMS } from '../../context/POMSContext';
import { exportManagementMISPackPDF } from '../../utils/exportUtils';
import { Machine } from '../../types/poms';

interface DashboardProps {
  onNavigate?: (view: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const ExecutiveDashboard: React.FC<DashboardProps> = ({ onNavigate, onNavigateTab }) => {
  const {
    kpis,
    machines,
    productionRecords,
    tasks,
    selectedDate,
    plants,
    selectedPlantId,
    skus,
    setCurrentView,
  } = usePOMS();

  const handleNav = (v: string) => {
    if (onNavigate) onNavigate(v);
    if (onNavigateTab) onNavigateTab(v);
    if (setCurrentView) setCurrentView(v);
  };

  const currentPlant = plants.find((p) => p.id === selectedPlantId) || plants[0];
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);

  // Filter records for selected date
  const todayRecords = (productionRecords || []).filter((r) => r.date === selectedDate);

  // Chart Data: Machine-wise Production vs Target
  const machineChartData = (machines || []).map((m) => {
    const record = todayRecords.find((r) => r.machineId === m.id);
    return {
      name: m.code,
      fullName: m.name,
      actual: record ? record.totalActualMT : m.productionTodayMT,
      target: record ? record.totalTargetMT : m.targetTodayMT,
      runningHours: record ? record.totalRunningHours : m.runningHoursToday,
      status: m.status,
    };
  });

  // Chart Data: SKU-wise Production Distribution
  const skuMap: { [key: string]: { name: string; mt: number; color: string; bags: number } } = {};
  (todayRecords || []).forEach((r) => {
    if (!skuMap[r.skuCode]) {
      const skuObj = (skus || []).find((s) => s.code === r.skuCode);
      skuMap[r.skuCode] = {
        name: r.skuCode,
        mt: 0,
        color: skuObj?.color || '#3b82f6',
        bags: 0,
      };
    }
    skuMap[r.skuCode].mt += r.totalActualMT;
    skuMap[r.skuCode].bags += r.totalBagsCount;
  });
  const skuChartData = Object.values(skuMap);

  // 7-Day Efficiency Trend Bars
  const efficiencyDays = [
    { day: 'MON', height: '60%', pct: 78, mt: 29.5 },
    { day: 'TUE', height: '80%', pct: 88, mt: 32.1 },
    { day: 'WED', height: '40%', pct: 64, mt: 26.8 },
    { day: 'THU', height: '90%', pct: 93, mt: 34.2 },
    { day: 'FRI', height: '85%', pct: 90, mt: 33.5 },
    { day: 'SAT', height: '70%', pct: 84, mt: 31.0 },
    { day: 'SUN', height: '95%', pct: 96, mt: 35.4, isToday: true },
  ];

  // 7-Day Trend Line Data
  const trend7Days = [
    { day: '16 Aug', actual: 30.2, target: 34.0 },
    { day: '17 Aug', actual: 32.8, target: 34.0 },
    { day: '18 Aug', actual: 33.1, target: 34.0 },
    { day: '19 Aug', actual: 29.4, target: 34.0 },
    { day: '20 Aug', actual: 33.9, target: 34.0 },
    { day: '21 Aug', actual: kpis.yesterdayProductionMT, target: 34.0 },
    { day: '22 Aug', actual: kpis.todayProductionMT, target: kpis.todayTargetMT },
  ];

  // Stopped / Breakdown machines
  const stoppedMachines = machines.filter(
    (m) => m.status === 'Stopped' || m.status === 'Breakdown' || m.status === 'Maintenance' || m.status === 'Idle'
  );

  const pendingTasksList = tasks.filter((t) => t.status === 'Pending' || t.status === 'In Progress').slice(0, 3);

  const handleDownloadExecutiveMIS = () => {
    exportManagementMISPackPDF(currentPlant.name, selectedDate, kpis, todayRecords, machines, tasks);
  };

  return (
    <div className="space-y-6 p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Top Banner / Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Live Factory Floor • {currentPlant.name}
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 mt-0.5">
            Executive Manufacturing Dashboard
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => handleNav('PRODUCTION_ENTRY')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-medium shadow-2xs transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Open Daily Logsheet</span>
          </button>

          <button
            onClick={handleDownloadExecutiveMIS}
            className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-md text-xs font-medium shadow-2xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export MIS PDF</span>
          </button>
        </div>
      </div>

      {/* TOP 5 METRICS ROW - Sleek Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Metric 1: Output */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Today's Output</div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight mt-1 flex items-baseline gap-1">
              <span>{kpis.todayProductionMT}</span>
              <span className="text-xs font-semibold text-slate-500">MT</span>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-xs mt-3">
              <span className="text-slate-500">Target: {kpis.todayTargetMT} MT</span>
              <span className={`font-semibold ${kpis.targetAchievementPercent >= 90 ? 'text-emerald-600' : 'text-amber-600'}`}>
                {kpis.targetAchievementPercent}%
              </span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${kpis.targetAchievementPercent >= 90 ? 'bg-blue-600' : 'bg-amber-500'}`}
                style={{ width: `${Math.min(kpis.targetAchievementPercent, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Metric 2: Active Machines */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Running Lines</div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight mt-1 flex items-baseline gap-1">
              <span>{kpis.machinesRunning}</span>
              <span className="text-xs font-semibold text-slate-500">/ {kpis.totalMachines} Lines</span>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-xs mt-3">
              <span className="text-rose-600 font-medium">{kpis.machinesBreakdown} Down</span>
              <span className="text-amber-600 font-medium">{kpis.machinesStopped} Stopped</span>
              <span className="text-slate-400">{kpis.machinesMaintenance} PM</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden flex">
              <div className="bg-emerald-500 h-full" style={{ width: `${(kpis.machinesRunning / kpis.totalMachines) * 100}%` }}></div>
              <div className="bg-amber-500 h-full" style={{ width: `${(kpis.machinesStopped / kpis.totalMachines) * 100}%` }}></div>
              <div className="bg-rose-500 h-full" style={{ width: `${(kpis.machinesBreakdown / kpis.totalMachines) * 100}%` }}></div>
            </div>
          </div>
        </div>

        {/* Metric 3: Machine Utilization */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Plant Utilization</div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight mt-1 flex items-baseline gap-1">
              <span>{kpis.machineUtilizationPercent}%</span>
              <span className="text-xs font-semibold text-slate-500">OEE</span>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-xs mt-3">
              <span className="text-slate-500">Benchmark: 85.0%</span>
              <span className={`font-semibold ${kpis.machineUtilizationPercent >= 85 ? 'text-emerald-600' : 'text-amber-600'}`}>
                {kpis.machineUtilizationPercent >= 85 ? 'Optimal' : 'Lagging'}
              </span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${kpis.machineUtilizationPercent >= 85 ? 'bg-blue-600' : 'bg-amber-500'}`}
                style={{ width: `${Math.min(kpis.machineUtilizationPercent, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Metric 4: Wastage */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Process Wastage</div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight mt-1 flex items-baseline gap-1">
              <span>{kpis.totalWastageKg}</span>
              <span className="text-xs font-semibold text-slate-500">Kg</span>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-xs mt-3">
              <span className="text-slate-500">Scrap Rate</span>
              <span className={`font-semibold ${kpis.wastagePercent < 2.0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {kpis.wastagePercent}%
              </span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${kpis.wastagePercent < 2.0 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                style={{ width: `${Math.min(kpis.wastagePercent * 25, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Metric 5: Manpower Attendance */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Present Manpower</div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight mt-1 flex items-baseline gap-1">
              <span>{kpis.presentManpower}</span>
              <span className="text-xs font-semibold text-slate-500">/ {kpis.totalRegisteredLabour}</span>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-xs mt-3">
              <span className="text-slate-500">Floor Ratio</span>
              <span className="font-semibold text-emerald-600">{kpis.attendancePercent}% On-Duty</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
              <div className="h-full rounded-full bg-blue-600" style={{ width: `${kpis.attendancePercent}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* CORE 2-COLUMN SECTION: Live Machine Grid (8 col) + Pending Tasks & Efficiency Trend (4 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Live Machine Floor Grid (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col shadow-2xs">
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-sm text-slate-800">Live Machine Floor Status</h3>
              <p className="text-xs text-slate-500">20 Lines (Extrusion, Looms, Lamination, Slitting, Bags)</p>
            </div>

            {/* Legend Dots */}
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-slate-600 font-medium text-[11px]">Running ({kpis.machinesRunning})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                <span className="text-slate-600 font-medium text-[11px]">Breakdown ({kpis.machinesBreakdown})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span className="text-slate-600 font-medium text-[11px]">Downtime ({kpis.machinesStopped + kpis.machinesMaintenance})</span>
              </div>
            </div>
          </div>

          {/* 5x4 Machine Floor Grid (20 machines) */}
          <div className="p-4 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 flex-1">
            {machines.map((machine) => {
              const isRunning = machine.status === 'Running';
              const isBreakdown = machine.status === 'Breakdown';
              const isMaintenance = machine.status === 'Maintenance';
              const isStopped = machine.status === 'Stopped' || machine.status === 'Idle';

              let styleClasses = 'border border-slate-200 bg-slate-50 opacity-70';
              let statusTextClass = 'text-slate-600';
              let statusBadgeBg = 'bg-slate-200 text-slate-700';

              if (isRunning) {
                styleClasses = 'border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/60';
                statusTextClass = 'text-emerald-800';
                statusBadgeBg = 'bg-emerald-200/60 text-emerald-800';
              } else if (isBreakdown) {
                styleClasses = 'border border-rose-200 bg-rose-50 hover:bg-rose-100/70 ring-2 ring-rose-200 ring-offset-1';
                statusTextClass = 'text-rose-800';
                statusBadgeBg = 'bg-rose-200/80 text-rose-800';
              } else if (isMaintenance) {
                styleClasses = 'border border-amber-200 bg-amber-50 hover:bg-amber-100/70';
                statusTextClass = 'text-amber-800';
                statusBadgeBg = 'bg-amber-200/80 text-amber-800';
              } else if (isStopped) {
                styleClasses = 'border border-slate-200 bg-slate-50 hover:bg-slate-100';
                statusTextClass = 'text-slate-600';
                statusBadgeBg = 'bg-slate-200 text-slate-700';
              }

              return (
                <button
                  key={machine.id}
                  onClick={() => setSelectedMachine(machine)}
                  className={`rounded-lg p-2.5 flex flex-col justify-between items-center text-center transition-all cursor-pointer min-h-[90px] ${styleClasses}`}
                >
                  <div className="w-full flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-500 truncate">{machine.group.split(' ')[0]}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${statusBadgeBg}`}>
                      {machine.status}
                    </span>
                  </div>

                  <div className="my-1">
                    <span className={`text-xs font-bold ${statusTextClass} block leading-tight`}>
                      {machine.code}
                    </span>
                    <span className="text-[10px] text-slate-500 truncate block max-w-[90px]">
                      {machine.name}
                    </span>
                  </div>

                  <div className="w-full text-[10px] font-medium text-slate-600 border-t border-black/5 pt-1 flex justify-between">
                    <span>{machine.productionTodayMT} MT</span>
                    <span>{machine.runningHoursToday}h</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-3 bg-slate-50/70 border-t border-slate-100 text-xs text-slate-600 flex items-center justify-between rounded-b-xl px-4">
            <span className="text-[11px]">Click any machine tile to inspect speeds, downtime logs & active SKU.</span>
            <button
              onClick={() => handleNav('MACHINE_MONITORING')}
              className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <span>Detailed Machine Floor</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Right Column: Pending Tasks & Production Efficiency Trend (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Pending Tasks Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-800">Pending Department Tasks</h3>
              <span className="text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
                {kpis.pendingTasksCount} Open
              </span>
            </div>

            <div className="space-y-2.5 my-3">
              {pendingTasksList.map((task) => (
                <div key={task.id} className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 leading-tight line-clamp-1">
                      {task.title}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase shrink-0 ${
                        task.priority === 'CRITICAL'
                          ? 'bg-rose-100 text-rose-700'
                          : task.priority === 'HIGH'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>Dept: <strong className="text-slate-700">{task.assignedDepartment}</strong></span>
                    <span>Due: {task.dueDate}</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => handleNav('TASK_MANAGEMENT')}
              className="w-full text-center py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 border border-blue-100 hover:bg-blue-50/50 rounded-md transition-colors"
            >
              View All Department Tasks →
            </button>
          </div>

          {/* Production Efficiency Trend - Dark Accent Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-white shadow-md flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Plant Weekly Trend</span>
                <div className="text-lg font-bold text-white mt-0.5">Production Output</div>
              </div>
              <div className="text-right">
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-0.5 justify-end">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>+4.2% DoD</span>
                </span>
                <span className="text-[10px] text-slate-500">vs Prev Week</span>
              </div>
            </div>

            {/* Stylized Trend Bars */}
            <div className="h-28 flex items-end justify-between gap-2 pt-4 pb-1">
              {efficiencyDays.map((item, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 group cursor-pointer">
                  <div
                    className={`w-full rounded-t transition-all ${
                      item.isToday
                        ? 'bg-blue-500 hover:bg-blue-400 shadow-xs'
                        : 'bg-blue-500/20 group-hover:bg-blue-500/50'
                    }`}
                    style={{ height: item.height }}
                    title={`${item.day}: ${item.mt} MT (${item.pct}% efficiency)`}
                  ></div>
                  <span
                    className={`text-[9px] font-semibold ${
                      item.isToday ? 'text-blue-400 font-bold' : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                  >
                    {item.day}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>Avg Daily: <strong className="text-white">31.8 MT</strong></span>
              <span className="text-blue-400 font-medium">MTD: {kpis.mtdProductionMT} MT</span>
            </div>
          </div>
        </div>
      </div>

      {/* EXECUTIVE QUESTION-ANSWER MATRIX CARDS */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Executive Briefing: Today vs Target & Operational Deliberations
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            Day-over-Day: {kpis.productionDoDDeltaPercent >= 0 ? '+' : ''}{kpis.productionDoDDeltaPercent}% vs Yesterday ({kpis.yesterdayProductionMT} MT)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Card 1: Production vs Target */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100 space-y-1.5">
            <p className="font-bold text-slate-900 flex items-center justify-between">
              <span>Today's Total Output</span>
              <span className="font-mono text-blue-600 font-bold">{kpis.todayProductionMT} MT</span>
            </p>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Actual output is <strong className="text-slate-800">{kpis.todayProductionMT} MT</strong> against a scheduled daily target of <strong className="text-slate-800">{kpis.todayTargetMT} MT</strong> ({kpis.targetAchievementPercent}% achievement). Total bags produced: <strong className="text-slate-800">{kpis.totalBagsCount.toLocaleString()} units</strong>.
            </p>
            <div className="pt-1.5 text-[11px] text-slate-500 border-t border-slate-200/60 flex justify-between">
              <span>MTD Total: <strong className="text-slate-800">{kpis.mtdProductionMT} MT</strong></span>
              <span>MTD Target: <strong className="text-slate-800">{kpis.mtdTargetMT} MT</strong></span>
            </div>
          </div>

          {/* Card 2: Stopped Machines & Root Causes */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100 space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="font-bold text-slate-900">Stopped / Downtime Lines</p>
              <span className="rounded bg-rose-100 text-rose-700 font-bold px-1.5 py-0.5 text-[10px]">
                {stoppedMachines.length} Inactive
              </span>
            </div>
            <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
              {stoppedMachines.map((m) => (
                <div key={m.id} className="flex items-start justify-between text-[11px] bg-white p-1.5 rounded border border-slate-200">
                  <div>
                    <span className="font-bold text-slate-800">{m.code}:</span>{' '}
                    <span className="text-slate-600">{m.currentDowntimeReason || m.status}</span>
                  </div>
                  <span className={`font-bold ml-1 text-[10px] ${m.status === 'Breakdown' ? 'text-rose-600' : 'text-amber-600'}`}>
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 3: Department Action Items */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100 space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="font-bold text-slate-900">Department Action Items</p>
              <span className="rounded bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 text-[10px]">
                {kpis.pendingTasksCount} Pending
              </span>
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              {kpis.overdueTasksCount > 0 ? (
                <span className="text-rose-600 font-semibold">{kpis.overdueTasksCount} overdue action item(s) detected. </span>
              ) : (
                'All department action items within SLA timeline. '
              )}
              Maintenance & Production teams currently have active turnaround tickets.
            </p>
            <button
              onClick={() => handleNav('TASK_MANAGEMENT')}
              className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 pt-1"
            >
              <span>View Department Task Board</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart: Machine-wise Output vs Target */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Machine-wise Output vs Target (MT)</h3>
              <p className="text-xs text-slate-500">20-Line Plant Production Comparison</p>
            </div>
            <div className="flex items-center space-x-3 text-xs">
              <div className="flex items-center space-x-1.5">
                <span className="h-3 w-3 rounded-xs bg-blue-600"></span>
                <span className="text-slate-600 font-medium">Actual MT</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="h-3 w-3 rounded-xs bg-slate-300"></span>
                <span className="text-slate-600 font-medium">Target MT</span>
              </div>
            </div>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={machineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-35} textAnchor="end" />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="rounded-lg bg-slate-900 p-2.5 text-white shadow-xl text-xs">
                          <p className="font-bold text-blue-300">{data.fullName} ({data.name})</p>
                          <p className="text-slate-300">Status: <span className="font-semibold text-white">{data.status}</span></p>
                          <p className="text-slate-300">Actual: <span className="font-semibold text-emerald-400">{data.actual} MT</span></p>
                          <p className="text-slate-300">Target: <span className="font-semibold text-slate-300">{data.target} MT</span></p>
                          <p className="text-slate-300">Run Time: <span className="font-semibold text-indigo-300">{data.runningHours} hrs</span></p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="actual" fill="#2563eb" radius={[3, 3, 0, 0]} />
                <Bar dataKey="target" fill="#cbd5e1" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart: SKU-wise Production Share */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">SKU Output Distribution</h3>
            <p className="text-xs text-slate-500">Metric Tonnes produced by SKU Category</p>
          </div>

          <div className="h-56 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={skuChartData.length > 0 ? skuChartData : [{ name: 'Standard Woven', mt: 32, color: '#2563eb' }]}
                  dataKey="mt"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {skuChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any, name: any, props: any) => [
                    `${value} MT (${props.payload.bags?.toLocaleString() || ''} bags)`,
                    props.payload.name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-lg font-bold text-slate-900">{kpis.todayProductionMT} MT</span>
              <span className="text-[10px] text-slate-500 font-medium">Total Plant</span>
            </div>
          </div>

          <div className="space-y-1.5 max-h-32 overflow-y-auto pt-2 border-t border-slate-100 text-xs">
            {skuChartData.map((sku) => (
              <div key={sku.name} className="flex items-center justify-between text-[11px]">
                <div className="flex items-center space-x-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: sku.color }}></span>
                  <span className="font-semibold text-slate-700">{sku.name}</span>
                </div>
                <span className="font-mono text-slate-900 font-bold">{sku.mt.toFixed(1)} MT</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Machine Modal / Quick Inspector */}
      {selectedMachine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase">{selectedMachine.group}</span>
                <h3 className="text-base font-bold text-slate-900">{selectedMachine.name} ({selectedMachine.code})</h3>
              </div>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                selectedMachine.status === 'Running' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {selectedMachine.status}
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Location:</span>
                <span className="font-semibold text-slate-800">{selectedMachine.location}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Rated Speed:</span>
                <span className="font-semibold text-slate-800">{selectedMachine.ratedSpeedPerHour} units/hr</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Today Output:</span>
                <span className="font-bold text-blue-600">{selectedMachine.productionTodayMT} MT</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Running / Downtime:</span>
                <span className="font-semibold text-slate-800">{selectedMachine.runningHoursToday}h / {selectedMachine.shutdownHoursToday + selectedMachine.breakdownHoursToday}h</span>
              </div>
              {selectedMachine.currentDowntimeReason && (
                <div className="p-2.5 bg-rose-50 border border-rose-100 rounded text-rose-800 text-[11px]">
                  <strong>Downtime Reason:</strong> {selectedMachine.currentDowntimeReason}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setSelectedMachine(null)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setSelectedMachine(null);
                  handleNav('MACHINE_MONITORING');
                }}
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
              >
                Go to Machine Floor →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
