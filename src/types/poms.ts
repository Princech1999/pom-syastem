export type UserRole =
  | 'super_admin'
  | 'plant_head'
  | 'hod'
  | 'supervisor'
  | 'mis_analyst'
  | 'operator'
  | 'security_officer';

export type DepartmentType =
  | 'Production'
  | 'Maintenance'
  | 'Quality'
  | 'Stores'
  | 'Logistics'
  | 'HR'
  | 'Security'
  | 'Dispatch'
  | 'MIS';

export type ShiftType = 'DAY' | 'NIGHT';

export type MachineStatus = 'Running' | 'Stopped' | 'Breakdown' | 'Maintenance' | 'Idle';

export type Permission =
  | 'VIEW_EXECUTIVE_DASHBOARD'
  | 'VIEW_HOD_DASHBOARD'
  | 'VIEW_SUPERVISOR_DASHBOARD'
  | 'VIEW_MIS_DASHBOARD'
  | 'VIEW_OPERATOR_DASHBOARD'
  | 'VIEW_SECURITY_DASHBOARD'
  | 'VIEW_ADMIN_DASHBOARD'
  | 'CREATE_PRODUCTION_LOG'
  | 'EDIT_PRODUCTION_LOG'
  | 'APPROVE_PRODUCTION_LOG'
  | 'REJECT_PRODUCTION_LOG'
  | 'LOG_MACHINE_DOWNTIME'
  | 'RESOLVE_MAINTENANCE_TICKET'
  | 'PERFORM_QC_TEST'
  | 'APPROVE_QC_RELEASE'
  | 'GATE_ENTRY_RECORD'
  | 'DISPATCH_GATEPASS_ISSUE'
  | 'MANAGE_TASKS'
  | 'GENERATE_MIS_REPORTS'
  | 'TRIGGER_SAP_SYNC'
  | 'EDIT_MASTER_DATA'
  | 'VIEW_AUDIT_LOGS'
  | 'MANAGE_USER_PERMISSIONS';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: DepartmentType;
  plantId: string;
  employeeCode?: string;
  designation?: string;
  pin?: string;
  avatar?: string;
  phone?: string;
  permissions?: Permission[];
}

export interface Plant {
  id: string;
  name: string;
  code: string;
  location: string;
  headName: string;
  capacityMTPerDay: number;
}

export interface Department {
  id: string;
  name: DepartmentType;
  hodName: string;
  hodEmail: string;
  headcount: number;
  openTasksCount: number;
}

export interface Machine {
  id: string;
  code: string;
  name: string;
  group: 'Extrusion' | 'Weaving Loom' | 'Lamination' | 'Printing Press' | 'Slitting & Cutting' | 'Bag Conversion';
  location: string;
  ratedSpeedPerHour: number;
  capacityMTPerShift: number;
  status: MachineStatus;
  currentOperator?: string;
  currentSupervisor?: string;
  activeSkuId?: string;
  runningHoursToday: number;
  shutdownHoursToday: number;
  breakdownHoursToday: number;
  productionTodayMT: number;
  targetTodayMT: number;
  lastMaintenanceDate: string;
  nextScheduledPM: string;
  currentDowntimeReason?: string;
}

export interface SKU {
  id: string;
  code: string;
  name: string;
  category: 'HDPE Woven' | 'BOPP Laminated' | 'PP Film' | 'Tarpaulin' | 'Leno Bag' | 'Jumbo FIBC';
  unitWeightGrams: number;
  standardBagsPerPack: number;
  standardProductionRateBagsHr: number;
  color: string;
}

export interface Contractor {
  id: string;
  name: string;
  code: string;
  contactPerson: string;
  phone: string;
  activeWorkersCount: number;
  rating: number;
}

export interface LabourEmployee {
  id: string;
  labourCode: string;
  name: string;
  type: 'Employee' | 'Contractor Labour' | 'Operator' | 'Supervisor';
  contractorId?: string;
  contractorName?: string;
  department: DepartmentType;
  designation: string;
  skillLevel: 'Skilled' | 'Semi-Skilled' | 'Unskilled';
  phone: string;
  status: 'Active' | 'Inactive';
  assignedMachineId?: string;
}

export interface Godown {
  id: string;
  name: string;
  code: string;
  type: 'Finished Goods' | 'Raw Materials' | 'Scrap Yard' | 'Chemical & Ink Bay';
  capacityMT: number;
  currentStockMT: number;
  supervisorName: string;
}

export interface DailyProductionRecord {
  id: string;
  date: string; // YYYY-MM-DD
  machineId: string;
  machineCode: string;
  skuId: string;
  skuCode: string;
  skuName: string;
  
  // Day Shift Data
  daySupervisor: string;
  dayOperator: string;
  dayLabourCount: number;
  dayTargetMT: number;
  dayActualMT: number;
  dayBagsCount: number;
  daySapQtyMT: number;
  dayWastageKg: number;
  dayRunningHours: number;
  dayShutdownHours: number;
  dayShutdownReason?: string;
  dayWastageReason?: string;

  // Night Shift Data
  nightSupervisor: string;
  nightOperator: string;
  nightLabourCount: number;
  nightTargetMT: number;
  nightActualMT: number;
  nightBagsCount: number;
  nightSapQtyMT: number;
  nightWastageKg: number;
  nightRunningHours: number;
  nightShutdownHours: number;
  nightShutdownReason?: string;
  nightWastageReason?: string;

  // Computed totals & KPIs
  totalTargetMT: number;
  totalActualMT: number;
  totalBagsCount: number;
  totalSapQtyMT: number;
  totalWastageKg: number;
  totalRunningHours: number;
  totalShutdownHours: number;
  achievementPercent: number;
  sapVarianceMT: number;
  wastagePercent: number;
  utilizationPercent: number;

  status: 'Draft' | 'Submitted' | 'HOD_Approved' | 'Rejected' | 'SAP_Synced';
  submittedBy: string;
  submittedAt: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  sapSyncTimestamp?: string;
}

export interface GateEntryRecord {
  id: string;
  date: string;
  labourId: string;
  labourCode: string;
  name: string;
  contractorName: string;
  department: DepartmentType;
  shift: ShiftType;
  gateNo: string;
  inTime: string;
  outTime?: string;
  workingHours?: number;
  status: 'Present' | 'Late Entry' | 'Shift Ended' | 'Overtime' | 'Absent';
  notes?: string;
}

export interface LoadingUnloadingRecord {
  id: string;
  date: string;
  type: 'Loading (Dispatch)' | 'Unloading (Raw Material)';
  vehicleNo: string;
  driverName: string;
  driverPhone: string;
  godownId: string;
  godownName: string;
  skuId?: string;
  skuName?: string;
  materialDescription?: string;
  bagsCount: number;
  weightMT: number;
  contractorId: string;
  contractorName: string;
  labourCount: number;
  gateNo: string;
  stage: 'Gate In' | 'Tare Weighbridge' | 'In Bay (Active)' | 'Gross Weighbridge' | 'Completed' | 'Gate Out';
  inTime: string;
  outTime?: string;
  gatePassNo: string;
  remarks?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  department: DepartmentType;
  assignedToName: string;
  assignedToEmail: string;
  createdBy: string;
  priority: 'Urgent' | 'High' | 'Medium' | 'Low';
  startDate: string;
  dueDate: string;
  completedDate?: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Delayed' | 'Cancelled';
  category: 'Maintenance' | 'Safety' | 'Quality Audit' | 'Production Target' | 'Housekeeping' | 'MIS Reporting';
  commentsCount: number;
  lastComment?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: UserRole;
  department: DepartmentType;
  action: 'CREATE' | 'UPDATE' | 'APPROVE' | 'REJECT' | 'DELETE' | 'SAP_SYNC' | 'GATE_ENTRY';
  module: 'Production' | 'Machine' | 'Manpower' | 'Gate Entry' | 'Logistics' | 'Tasks' | 'Master Data' | 'Quality';
  recordId: string;
  fieldChanged?: string;
  oldValue?: string;
  newValue?: string;
  comments?: string;
}

export interface BreakdownTicket {
  id: string;
  ticketNo?: string;
  machineId: string;
  machineCode: string;
  department: DepartmentType | string;
  reportedBy: string;
  reportedAt: string;
  severity: 'Critical' | 'Major' | 'Minor';
  issueDescription: string;
  category: 'Electrical' | 'Mechanical' | 'Hydraulic' | 'Pneumatic' | 'PLC/Software' | 'Operator Error' | string;
  status: 'Open' | 'Technician Assigned' | 'Parts Pending' | 'Resolved' | 'Closed' | 'In Progress' | string;
  assignedTechnician?: string;
  resolvedAt?: string;
  downtimeMinutes?: number;
  downtimeHours?: number;
  actionTaken?: string;
  sparesReplaced?: string;
}

export interface QualityInspectionRecord {
  id: string;
  date: string;
  shift?: ShiftType;
  machineId?: string;
  machineCode: string;
  skuId?: string;
  skuName: string;
  batchNo?: string;
  batchLotNo?: string;
  sampleSize: number;
  inspector?: string;
  inspectedBy?: string;
  tests?: {
    gsm: number;
    tensileStrengthKg: number;
    elongationPercent: number;
    printClarity: string;
    stitchStrength?: string;
  };
  gsmMeasured?: number;
  gsmStandard?: number;
  tensileStrengthMpa?: number;
  burstingTestPassed?: boolean;
  printingQuality?: 'Excellent' | 'Good' | 'Defective (Bleed)' | 'Misaligned' | string;
  status: 'Passed' | 'Pass' | 'Hold' | 'Scrapped' | 'Rejected' | string;
  rejectionReason?: string;
  defectNotes?: string;
}
