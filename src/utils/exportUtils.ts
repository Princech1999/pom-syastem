import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { DailyProductionRecord, Machine, GateEntryRecord, LoadingUnloadingRecord, Task } from '../types/poms';

export function exportToCSV(filename: string, rows: object[]) {
  if (!rows || rows.length === 0) return;
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToExcel(filename: string, sheetDataMap: { [sheetName: string]: object[] }) {
  const workbook = XLSX.utils.book_new();
  for (const [sheetName, data] of Object.entries(sheetDataMap)) {
    const worksheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.substring(0, 31));
  }
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

export function exportDailyProductionPDF(
  plantName: string,
  date: string,
  records: DailyProductionRecord[],
  totalMT: number,
  targetMT: number,
  achievement: number
) {
  const doc = new jsPDF('landscape');

  // Header banner
  doc.setFillColor(30, 41, 59); // Slate-800
  doc.rect(0, 0, 297, 24, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('POMS — DAILY PRODUCTION & SHIFT MIS REPORT', 14, 15);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Plant: ${plantName} | Date: ${date} | Generated: ${new Date().toLocaleString()}`, 14, 21);

  // KPI Summary Bar
  doc.setFillColor(241, 245, 249);
  doc.rect(14, 28, 269, 14, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Total Actual: ${totalMT} MT`, 20, 37);
  doc.text(`Target: ${targetMT} MT`, 85, 37);
  doc.text(`Achievement: ${achievement}%`, 150, 37);
  doc.text(`Machines Logged: ${records.length}`, 215, 37);

  // Table
  const tableData = records.map((r, i) => [
    i + 1,
    r.machineCode,
    r.skuName.substring(0, 25),
    r.dayActualMT.toFixed(2),
    r.dayRunningHours.toFixed(1),
    r.nightActualMT.toFixed(2),
    r.nightRunningHours.toFixed(1),
    r.totalActualMT.toFixed(2),
    r.totalTargetMT.toFixed(2),
    `${r.achievementPercent}%`,
    `${r.totalWastageKg} kg`,
    r.sapVarianceMT.toFixed(2),
    r.status,
  ]);

  (doc as any).autoTable({
    startY: 46,
    head: [
      [
        '#',
        'Machine',
        'SKU',
        'Day Act (MT)',
        'Day Run (Hr)',
        'Night Act (MT)',
        'Night Run (Hr)',
        'Total (MT)',
        'Target (MT)',
        'Ach %',
        'Wastage',
        'SAP Var',
        'Status',
      ],
    ],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [51, 65, 85],
      textColor: 255,
      fontSize: 8,
      fontStyle: 'bold',
    },
    styles: {
      fontSize: 7.5,
      cellPadding: 2,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  doc.save(`POMS_Daily_Production_${date}.pdf`);
}

export function exportManagementMISPackPDF(
  plantName: string,
  date: string,
  kpis: any,
  productionRecords: DailyProductionRecord[],
  machines: Machine[],
  tasks: Task[]
) {
  const doc = new jsPDF('portrait');

  // Title page / Executive Brief
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 32, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('POMS EXECUTIVE MANAGEMENT MIS', 14, 18);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`${plantName} — Complete Operational Health Report (${date})`, 14, 26);

  // Executive KPI Grid
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Key Performance Indicators (Today & MTD)', 14, 42);

  const kpiData = [
    ['Metric Description', 'Today Actual', 'Target / Baseline', 'Variance / Health'],
    ['Total Production (MT)', `${kpis.todayProductionMT} MT`, `${kpis.todayTargetMT} MT`, `${kpis.targetAchievementPercent}% Target Met`],
    ['Machine Utilization', `${kpis.machineUtilizationPercent}%`, '85.0% Standard', kpis.machineUtilizationPercent >= 85 ? 'Normal' : 'Sub-optimal'],
    ['Machines Running Status', `${kpis.machinesRunning} / ${kpis.totalMachines} Running`, `${kpis.machinesBreakdown} Breakdown, ${kpis.machinesStopped} Stopped`, 'Monitored'],
    ['Total Process Wastage', `${kpis.totalWastageKg} Kg (${kpis.wastagePercent}%)`, '< 2.0% Threshold', kpis.wastagePercent < 2 ? 'Within Target' : 'High Scrap Alert'],
    ['Manpower Present', `${kpis.presentManpower} Workers`, `${kpis.totalRegisteredLabour} Registered`, `${kpis.attendancePercent}% Attendance`],
    ['SAP Sync Variance', `${kpis.sapVarianceMT} MT`, '0.00 MT Discrepancy', kpis.sapVarianceMT === 0 ? 'Fully Reconciled' : 'Review Required'],
  ];

  (doc as any).autoTable({
    startY: 46,
    head: [kpiData[0]],
    body: kpiData.slice(1),
    theme: 'striped',
    headStyles: { fillColor: [71, 85, 105], textColor: 255, fontSize: 9 },
    styles: { fontSize: 8.5 },
  });

  let currentY = (doc as any).lastAutoTable.finalY + 12;

  // Machine Downtime Table
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Machine Status & Downtime Summary', 14, currentY);

  const machineData = machines.map((m) => [
    m.code,
    m.name.substring(0, 24),
    m.group,
    m.status,
    `${m.runningHoursToday.toFixed(1)} hrs`,
    `${m.shutdownHoursToday.toFixed(1)} hrs`,
    m.currentDowntimeReason || 'Normal Operation',
  ]);

  (doc as any).autoTable({
    startY: currentY + 4,
    head: [['Code', 'Machine Name', 'Group', 'Status', 'Run Hrs', 'Down Hrs', 'Reason / Notes']],
    body: machineData.slice(0, 15),
    theme: 'grid',
    headStyles: { fillColor: [51, 65, 85], textColor: 255, fontSize: 8 },
    styles: { fontSize: 7.5 },
  });

  doc.save(`POMS_Management_MIS_${date}.pdf`);
}
