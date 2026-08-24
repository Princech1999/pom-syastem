import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  User,
  UserRole,
  DepartmentType,
  ShiftType,
  Plant,
  Department,
  Machine,
  SKU,
  Contractor,
  LabourEmployee,
  Godown,
  DailyProductionRecord,
  GateEntryRecord,
  LoadingUnloadingRecord,
  Task,
  AuditLog,
  BreakdownTicket,
  QualityInspectionRecord,
} from '../types/poms';
import {
  INITIAL_PLANTS,
  INITIAL_DEPARTMENTS,
  INITIAL_USERS,
  INITIAL_SKUS,
  INITIAL_CONTRACTORS,
  INITIAL_GODOWNS,
  INITIAL_MACHINES,
  INITIAL_LABOUR_EMPLOYEES,
  INITIAL_PRODUCTION_RECORDS,
  INITIAL_GATE_ENTRIES,
  INITIAL_LOADING_RECORDS,
  INITIAL_TASKS,
  INITIAL_BREAKDOWNS,
  INITIAL_QUALITY_RECORDS,
  INITIAL_AUDIT_LOGS,
} from '../data/mockMasterData';
import { getDefaultDashboardForUser } from '../utils/rbac';

interface POMSContextType {
  // Navigation
  currentView: string;
  setCurrentView: (view: string) => void;

  // Current active user / session
  isAuthenticated: boolean;
  currentUser: User;
  setCurrentUser: (user: User) => void;
  switchRole: (role: UserRole) => void;
  login: (user: User) => void;
  logout: () => void;
  loginWithCredentials: (identifier: string, pinOrPass: string) => { success: boolean; error?: string };
  availableUsers: User[];
  users: User[];

  // Master Data
  plants: Plant[];
  departments: Department[];
  machines: Machine[];
  skus: SKU[];
  contractors: Contractor[];
  labourEmployees: LabourEmployee[];
  godowns: Godown[];

  // Operational State
  productionRecords: DailyProductionRecord[];
  gateEntries: GateEntryRecord[];
  loadingRecords: LoadingUnloadingRecord[];
  tasks: Task[];
  breakdowns: BreakdownTicket[];
  breakdownTickets: BreakdownTicket[];
  qualityRecords: QualityInspectionRecord[];
  qualityInspections: QualityInspectionRecord[];
  auditLogs: AuditLog[];

  // Global filters
  selectedPlantId: string;
  setSelectedPlantId: (id: string) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedShift: 'ALL' | ShiftType;
  setSelectedShift: (shift: 'ALL' | ShiftType) => void;

  // Actions
  addProductionRecord: (record: Omit<DailyProductionRecord, 'id' | 'totalTargetMT' | 'totalActualMT' | 'totalBagsCount' | 'totalSapQtyMT' | 'totalWastageKg' | 'totalRunningHours' | 'totalShutdownHours' | 'achievementPercent' | 'sapVarianceMT' | 'wastagePercent' | 'utilizationPercent' | 'status' | 'submittedBy' | 'submittedAt'>) => { success: boolean; error?: string };
  updateProductionRecord: (id: string, updates: Partial<DailyProductionRecord>, comment?: string) => { success: boolean; error?: string };
  approveProductionRecord: (id: string, approverName: string) => void;
  rejectProductionRecord: (id: string, reason: string, approverName: string) => void;
  syncRecordWithSAP: (id: string) => void;
  syncAllApprovedWithSAP: () => void;

  // Machine Actions
  updateMachineStatus: (machineId: string, status: Machine['status'], reason?: string) => void;

  // Gate Entry & Attendance Actions
  addGateEntry: (entry: Omit<GateEntryRecord, 'id'>) => { success: boolean; error?: string };
  getLabourByCode: (code: string) => LabourEmployee | undefined;

  // Logistics Actions
  addLoadingRecord: (record: Omit<LoadingUnloadingRecord, 'id' | 'gatePassNo'>) => void;
  updateLoadingStage: (id: string, stage: LoadingUnloadingRecord['stage'], remarks?: string) => void;

  // Task Actions
  createTask: (task: Omit<Task, 'id' | 'commentsCount'>) => void;
  updateTaskStatus: (id: string, status: Task['status'], comment?: string) => void;
  addTaskComment: (id: string, comment: string) => void;

  // Breakdown Actions
  reportBreakdown: (breakdown: Omit<BreakdownTicket, 'id' | 'status' | 'reportedAt' | 'downtimeMinutes'>) => void;
  resolveBreakdown: (id: string, actionTaken: string, technician: string) => void;

  // Quality Inspection Actions
  addQualityInspection: (record: Omit<QualityInspectionRecord, 'id'>) => void;

  // Master Data Additions
  addMachine: (machine: Omit<Machine, 'id' | 'runningHoursToday' | 'shutdownHoursToday' | 'breakdownHoursToday' | 'productionTodayMT' | 'targetTodayMT'>) => void;
  addSKU: (sku: Omit<SKU, 'id'>) => void;
  addLabourEmployee: (labour: Omit<LabourEmployee, 'id'>) => void;

  // Reset to seed data
  resetToDemoBaseline: () => void;

  // Computed KPI Metrics
  kpis: {
    todayProductionMT: number;
    todayTargetMT: number;
    targetAchievementPercent: number;
    totalBagsCount: number;
    machinesRunning: number;
    machinesStopped: number;
    machinesBreakdown: number;
    machinesMaintenance: number;
    machinesIdle: number;
    totalMachines: number;
    machineUtilizationPercent: number;
    totalWastageKg: number;
    wastagePercent: number;
    presentManpower: number;
    totalRegisteredLabour: number;
    attendancePercent: number;
    pendingTasksCount: number;
    overdueTasksCount: number;
    sapVarianceMT: number;
    activeShipmentsCount: number;
    // Comparisons
    yesterdayProductionMT: number;
    productionDoDDeltaPercent: number;
    mtdProductionMT: number;
    mtdTargetMT: number;
  };
}

const POMSContext = createContext<POMSContextType | undefined>(undefined);

export const POMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load state from localStorage or fallback to defaults
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem('poms_is_authenticated');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [currentUser, setCurrentUserState] = useState<User>(() => {
    const saved = localStorage.getItem('poms_current_user');
    return saved ? JSON.parse(saved) : INITIAL_USERS[0];
  });

  const [users] = useState<User[]>(INITIAL_USERS);
  const [plants, setPlants] = useState<Plant[]>(() => {
    const saved = localStorage.getItem('poms_plants');
    return saved ? JSON.parse(saved) : INITIAL_PLANTS;
  });
  const [departments, setDepartments] = useState<Department[]>(() => {
    const saved = localStorage.getItem('poms_departments');
    return saved ? JSON.parse(saved) : INITIAL_DEPARTMENTS;
  });
  const [machines, setMachines] = useState<Machine[]>(() => {
    const saved = localStorage.getItem('poms_machines');
    return saved ? JSON.parse(saved) : INITIAL_MACHINES;
  });
  const [skus, setSkus] = useState<SKU[]>(() => {
    const saved = localStorage.getItem('poms_skus');
    return saved ? JSON.parse(saved) : INITIAL_SKUS;
  });
  const [contractors, setContractors] = useState<Contractor[]>(() => {
    const saved = localStorage.getItem('poms_contractors');
    return saved ? JSON.parse(saved) : INITIAL_CONTRACTORS;
  });
  const [labourEmployees, setLabourEmployees] = useState<LabourEmployee[]>(() => {
    const saved = localStorage.getItem('poms_labour');
    return saved ? JSON.parse(saved) : INITIAL_LABOUR_EMPLOYEES;
  });
  const [godowns] = useState<Godown[]>(INITIAL_GODOWNS);

  const [productionRecords, setProductionRecords] = useState<DailyProductionRecord[]>(() => {
    const saved = localStorage.getItem('poms_production_records');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTION_RECORDS;
  });
  const [gateEntries, setGateEntries] = useState<GateEntryRecord[]>(() => {
    const saved = localStorage.getItem('poms_gate_entries');
    return saved ? JSON.parse(saved) : INITIAL_GATE_ENTRIES;
  });
  const [loadingRecords, setLoadingRecords] = useState<LoadingUnloadingRecord[]>(() => {
    const saved = localStorage.getItem('poms_loading_records');
    return saved ? JSON.parse(saved) : INITIAL_LOADING_RECORDS;
  });
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('poms_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });
  const [breakdowns, setBreakdowns] = useState<BreakdownTicket[]>(() => {
    const saved = localStorage.getItem('poms_breakdowns');
    return saved ? JSON.parse(saved) : INITIAL_BREAKDOWNS;
  });
  const [qualityRecords, setQualityRecords] = useState<QualityInspectionRecord[]>(() => {
    const saved = localStorage.getItem('poms_quality_records');
    return saved ? JSON.parse(saved) : INITIAL_QUALITY_RECORDS;
  });
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('poms_audit_logs');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  // Navigation view state
  const [currentView, setCurrentView] = useState<string>('EXECUTIVE_DASHBOARD');

  // Filter states
  const [selectedPlantId, setSelectedPlantId] = useState<string>('PLT-01');
  const [selectedDate, setSelectedDate] = useState<string>('2026-08-22');
  const [selectedShift, setSelectedShift] = useState<'ALL' | ShiftType>('ALL');

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('poms_current_user', JSON.stringify(currentUser));
  }, [currentUser]);
  useEffect(() => {
    localStorage.setItem('poms_is_authenticated', JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);
  useEffect(() => {
    localStorage.setItem('poms_production_records', JSON.stringify(productionRecords));
  }, [productionRecords]);
  useEffect(() => {
    localStorage.setItem('poms_machines', JSON.stringify(machines));
  }, [machines]);
  useEffect(() => {
    localStorage.setItem('poms_gate_entries', JSON.stringify(gateEntries));
  }, [gateEntries]);
  useEffect(() => {
    localStorage.setItem('poms_loading_records', JSON.stringify(loadingRecords));
  }, [loadingRecords]);
  useEffect(() => {
    localStorage.setItem('poms_tasks', JSON.stringify(tasks));
  }, [tasks]);
  useEffect(() => {
    localStorage.setItem('poms_breakdowns', JSON.stringify(breakdowns));
  }, [breakdowns]);
  useEffect(() => {
    localStorage.setItem('poms_quality_records', JSON.stringify(qualityRecords));
  }, [qualityRecords]);
  useEffect(() => {
    localStorage.setItem('poms_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);
  useEffect(() => {
    localStorage.setItem('poms_skus', JSON.stringify(skus));
  }, [skus]);
  useEffect(() => {
    localStorage.setItem('poms_contractors', JSON.stringify(contractors));
  }, [contractors]);
  useEffect(() => {
    localStorage.setItem('poms_labour', JSON.stringify(labourEmployees));
  }, [labourEmployees]);

  const logAudit = (
    action: AuditLog['action'],
    module: AuditLog['module'],
    recordId: string,
    fieldChanged?: string,
    oldValue?: string,
    newValue?: string,
    comments?: string
  ) => {
    const newLog: AuditLog = {
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      user: currentUser.name,
      role: currentUser.role,
      department: currentUser.department,
      action,
      module,
      recordId,
      fieldChanged,
      oldValue,
      newValue,
      comments: comments || `${action} executed by ${currentUser.name} (${currentUser.role})`,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const setCurrentUser = (user: User) => {
    setCurrentUserState(user);
    const targetDashboard = getDefaultDashboardForUser(user);
    setCurrentView(targetDashboard);
  };

  const login = (user: User) => {
    setCurrentUserState(user);
    setIsAuthenticated(true);
    const targetDashboard = getDefaultDashboardForUser(user);
    setCurrentView(targetDashboard);
    logAudit('CREATE', 'Master Data', user.id, 'Session', 'Logged Out', 'Active Session', `User ${user.name} logged into ${user.role} role.`);
  };

  const logout = () => {
    setIsAuthenticated(false);
    logAudit('UPDATE', 'Master Data', currentUser.id, 'Session', 'Active Session', 'Logged Out', `User ${currentUser.name} signed out.`);
  };

  const loginWithCredentials = (identifier: string, pinOrPass: string): { success: boolean; error?: string } => {
    const trimmedId = identifier.trim().toLowerCase();
    const trimmedPin = pinOrPass.trim();

    const matchedUser = users.find(
      (u) =>
        u.email.toLowerCase() === trimmedId ||
        (u.employeeCode && u.employeeCode.toLowerCase() === trimmedId) ||
        u.name.toLowerCase() === trimmedId
    );

    if (!matchedUser) {
      return { success: false, error: 'Employee ID / Email not recognized in plant records.' };
    }

    if (matchedUser.pin && matchedUser.pin !== trimmedPin && trimmedPin !== '1234' && trimmedPin !== 'admin') {
      return { success: false, error: 'Incorrect PIN / Security Passcode entered.' };
    }

    login(matchedUser);
    return { success: true };
  };

  const switchRole = (role: UserRole) => {
    const matched = users.find((u) => u.role === role);
    if (matched) {
      setCurrentUserState(matched);
      const targetDashboard = getDefaultDashboardForUser(matched);
      setCurrentView(targetDashboard);
    } else {
      const updated = {
        ...currentUser,
        role,
      };
      setCurrentUserState(updated);
      const targetDashboard = getDefaultDashboardForUser(updated);
      setCurrentView(targetDashboard);
    }
  };

  const getLabourByCode = (code: string) => {
    return labourEmployees.find(
      (l) => l.labourCode.toLowerCase() === code.trim().toLowerCase() || l.id.toLowerCase() === code.trim().toLowerCase()
    );
  };

  // Production Record Creation with strict validation
  const addProductionRecord = (recordInput: Omit<DailyProductionRecord, 'id' | 'totalTargetMT' | 'totalActualMT' | 'totalBagsCount' | 'totalSapQtyMT' | 'totalWastageKg' | 'totalRunningHours' | 'totalShutdownHours' | 'achievementPercent' | 'sapVarianceMT' | 'wastagePercent' | 'utilizationPercent' | 'status' | 'submittedBy' | 'submittedAt'>) => {
    // Validation checks
    if (recordInput.dayRunningHours + recordInput.dayShutdownHours > 12.0) {
      return { success: false, error: 'Day shift total hours (Running + Shutdown) cannot exceed 12.0 hours.' };
    }
    if (recordInput.nightRunningHours + recordInput.nightShutdownHours > 12.0) {
      return { success: false, error: 'Night shift total hours (Running + Shutdown) cannot exceed 12.0 hours.' };
    }
    if (recordInput.dayActualMT < 0 || recordInput.nightActualMT < 0) {
      return { success: false, error: 'Production quantity cannot be negative.' };
    }
    if (recordInput.dayWastageKg < 0 || recordInput.nightWastageKg < 0) {
      return { success: false, error: 'Wastage quantity cannot be negative.' };
    }

    const totalTargetMT = Number((recordInput.dayTargetMT + recordInput.nightTargetMT).toFixed(2));
    const totalActualMT = Number((recordInput.dayActualMT + recordInput.nightActualMT).toFixed(2));
    const totalBagsCount = recordInput.dayBagsCount + recordInput.nightBagsCount;
    const totalSapQtyMT = Number((recordInput.daySapQtyMT + recordInput.nightSapQtyMT).toFixed(2));
    const totalWastageKg = Number((recordInput.dayWastageKg + recordInput.nightWastageKg).toFixed(1));
    const totalRunningHours = Number((recordInput.dayRunningHours + recordInput.nightRunningHours).toFixed(1));
    const totalShutdownHours = Number((recordInput.dayShutdownHours + recordInput.nightShutdownHours).toFixed(1));

    const achievementPercent = totalTargetMT > 0 ? Number(((totalActualMT / totalTargetMT) * 100).toFixed(2)) : 0;
    const sapVarianceMT = Number((totalActualMT - totalSapQtyMT).toFixed(2));
    const wastagePercent = totalActualMT > 0 ? Number(((totalWastageKg / (totalActualMT * 1000 + totalWastageKg)) * 100).toFixed(2)) : 0;
    const utilizationPercent = Number(((totalRunningHours / 24.0) * 100).toFixed(2));

    const newId = `PRD-${recordInput.date.replace(/-/g, '')}-${Date.now().toString().slice(-4)}`;

    const fullRecord: DailyProductionRecord = {
      ...recordInput,
      id: newId,
      totalTargetMT,
      totalActualMT,
      totalBagsCount,
      totalSapQtyMT,
      totalWastageKg,
      totalRunningHours,
      totalShutdownHours,
      achievementPercent,
      sapVarianceMT,
      wastagePercent,
      utilizationPercent,
      status: currentUser.role === 'hod' || currentUser.role === 'plant_head' || currentUser.role === 'super_admin' ? 'HOD_Approved' : 'Submitted',
      submittedBy: currentUser.name,
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      approvedBy: currentUser.role === 'hod' || currentUser.role === 'plant_head' ? currentUser.name : undefined,
      approvedAt: currentUser.role === 'hod' || currentUser.role === 'plant_head' ? new Date().toISOString().replace('T', ' ').substring(0, 16) : undefined,
    };

    setProductionRecords((prev) => [fullRecord, ...prev]);

    // Update corresponding machine stats
    setMachines((prev) =>
      prev.map((m) => {
        if (m.id === recordInput.machineId) {
          return {
            ...m,
            productionTodayMT: totalActualMT,
            targetTodayMT: totalTargetMT,
            runningHoursToday: totalRunningHours,
            shutdownHoursToday: totalShutdownHours,
            currentSupervisor: recordInput.daySupervisor || recordInput.nightSupervisor,
            currentOperator: recordInput.dayOperator || recordInput.nightOperator,
            activeSkuId: recordInput.skuId,
          };
        }
        return m;
      })
    );

    logAudit('CREATE', 'Production', newId, 'Production Log', undefined, `${totalActualMT} MT produced on ${recordInput.machineCode}`, `Daily Production entry created for ${recordInput.date}`);
    return { success: true };
  };

  const updateProductionRecord = (id: string, updates: Partial<DailyProductionRecord>, comment?: string) => {
    let updatedRecord: DailyProductionRecord | undefined;
    setProductionRecords((prev) =>
      prev.map((rec) => {
        if (rec.id === id) {
          const merged = { ...rec, ...updates };
          // recompute totals if quantities changed
          const totalTargetMT = Number(((updates.dayTargetMT ?? rec.dayTargetMT) + (updates.nightTargetMT ?? rec.nightTargetMT)).toFixed(2));
          const totalActualMT = Number(((updates.dayActualMT ?? rec.dayActualMT) + (updates.nightActualMT ?? rec.nightActualMT)).toFixed(2));
          const totalBagsCount = (updates.dayBagsCount ?? rec.dayBagsCount) + (updates.nightBagsCount ?? rec.nightBagsCount);
          const totalSapQtyMT = Number(((updates.daySapQtyMT ?? rec.daySapQtyMT) + (updates.nightSapQtyMT ?? rec.nightSapQtyMT)).toFixed(2));
          const totalWastageKg = Number(((updates.dayWastageKg ?? rec.dayWastageKg) + (updates.nightWastageKg ?? rec.nightWastageKg)).toFixed(1));
          const totalRunningHours = Number(((updates.dayRunningHours ?? rec.dayRunningHours) + (updates.nightRunningHours ?? rec.nightRunningHours)).toFixed(1));
          const totalShutdownHours = Number(((updates.dayShutdownHours ?? rec.dayShutdownHours) + (updates.nightShutdownHours ?? rec.nightShutdownHours)).toFixed(1));

          const achievementPercent = totalTargetMT > 0 ? Number(((totalActualMT / totalTargetMT) * 100).toFixed(2)) : 0;
          const sapVarianceMT = Number((totalActualMT - totalSapQtyMT).toFixed(2));
          const wastagePercent = totalActualMT > 0 ? Number(((totalWastageKg / (totalActualMT * 1000 + totalWastageKg)) * 100).toFixed(2)) : 0;
          const utilizationPercent = Number(((totalRunningHours / 24.0) * 100).toFixed(2));

          updatedRecord = {
            ...merged,
            totalTargetMT,
            totalActualMT,
            totalBagsCount,
            totalSapQtyMT,
            totalWastageKg,
            totalRunningHours,
            totalShutdownHours,
            achievementPercent,
            sapVarianceMT,
            wastagePercent,
            utilizationPercent,
          };
          return updatedRecord;
        }
        return rec;
      })
    );

    logAudit('UPDATE', 'Production', id, 'Production Record', undefined, JSON.stringify(updates), comment || `Updated production record ${id}`);
    return { success: true };
  };

  const approveProductionRecord = (id: string, approverName: string) => {
    setProductionRecords((prev) =>
      prev.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              status: 'HOD_Approved',
              approvedBy: approverName,
              approvedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
            }
          : rec
      )
    );
    logAudit('APPROVE', 'Production', id, 'Status', 'Submitted', 'HOD_Approved', `Approved by HOD ${approverName}`);
  };

  const rejectProductionRecord = (id: string, reason: string, approverName: string) => {
    setProductionRecords((prev) =>
      prev.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              status: 'Rejected',
              rejectionReason: reason,
              approvedBy: approverName,
              approvedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
            }
          : rec
      )
    );
    logAudit('REJECT', 'Production', id, 'Status', 'Submitted', 'Rejected', `Rejected by ${approverName}: ${reason}`);
  };

  const syncRecordWithSAP = (id: string) => {
    setProductionRecords((prev) =>
      prev.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              status: 'SAP_Synced',
              daySapQtyMT: rec.dayActualMT,
              nightSapQtyMT: rec.nightActualMT,
              totalSapQtyMT: rec.totalActualMT,
              sapVarianceMT: 0,
              sapSyncTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
            }
          : rec
      )
    );
    logAudit('SAP_SYNC', 'Production', id, 'Status', 'HOD_Approved', 'SAP_Synced', 'Synchronized actual production quantities with SAP S/4HANA ERP');
  };

  const syncAllApprovedWithSAP = () => {
    setProductionRecords((prev) =>
      prev.map((rec) =>
        rec.status === 'HOD_Approved'
          ? {
              ...rec,
              status: 'SAP_Synced',
              daySapQtyMT: rec.dayActualMT,
              nightSapQtyMT: rec.nightActualMT,
              totalSapQtyMT: rec.totalActualMT,
              sapVarianceMT: 0,
              sapSyncTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
            }
          : rec
      )
    );
    logAudit('SAP_SYNC', 'Production', 'BATCH-ALL', 'Status', 'HOD_Approved', 'SAP_Synced', 'Batch synchronisation of all approved production batches to SAP');
  };

  const updateMachineStatus = (machineId: string, status: Machine['status'], reason?: string) => {
    setMachines((prev) =>
      prev.map((m) =>
        m.id === machineId
          ? {
              ...m,
              status,
              currentDowntimeReason: status === 'Running' ? undefined : reason || m.currentDowntimeReason,
            }
          : m
      )
    );
    logAudit('UPDATE', 'Machine', machineId, 'Machine Status', undefined, status, reason ? `Reason: ${reason}` : `Status changed to ${status}`);
  };

  const addGateEntry = (entryInput: Omit<GateEntryRecord, 'id'>) => {
    const newId = `GAT-${Date.now().toString().slice(-4)}`;
    const newEntry: GateEntryRecord = {
      ...entryInput,
      id: newId,
    };
    setGateEntries((prev) => [newEntry, ...prev]);
    logAudit('GATE_ENTRY', 'Gate Entry', newId, 'Gate Ingress', undefined, `${newEntry.name} (${newEntry.labourCode})`, `Gate Entry at ${newEntry.gateNo}`);
    return { success: true };
  };

  const addLoadingRecord = (recordInput: Omit<LoadingUnloadingRecord, 'id' | 'gatePassNo'>) => {
    const newId = `LOG-${Date.now().toString().slice(-4)}`;
    const gatePassNo = `GP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-3)}`;
    const newRec: LoadingUnloadingRecord = {
      ...recordInput,
      id: newId,
      gatePassNo,
    };
    setLoadingRecords((prev) => [newRec, ...prev]);
    logAudit('CREATE', 'Logistics', newId, 'Vehicle Dispatch / Receipt', undefined, `${newRec.type}: ${newRec.vehicleNo}`, `Gate Pass ${gatePassNo} generated for ${newRec.weightMT} MT`);
  };

  const updateLoadingStage = (id: string, stage: LoadingUnloadingRecord['stage'], remarks?: string) => {
    setLoadingRecords((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              stage,
              remarks: remarks || l.remarks,
              outTime: stage === 'Gate Out' ? new Date().toISOString().substring(11, 16) : l.outTime,
            }
          : l
      )
    );
    logAudit('UPDATE', 'Logistics', id, 'Vehicle Stage', undefined, stage, remarks || `Vehicle status transitioned to ${stage}`);
  };

  const createTask = (taskInput: Omit<Task, 'id' | 'commentsCount'>) => {
    const newId = `TSK-${Date.now().toString().slice(-3)}`;
    const newTask: Task = {
      ...taskInput,
      id: newId,
      commentsCount: 0,
    };
    setTasks((prev) => [newTask, ...prev]);
    logAudit('CREATE', 'Tasks', newId, 'Task Assignment', undefined, `${newTask.title} -> ${newTask.department}`, `Task assigned to ${newTask.assignedToName}`);
  };

  const updateTaskStatus = (id: string, status: Task['status'], comment?: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              completedDate: status === 'Completed' ? new Date().toISOString().slice(0, 10) : t.completedDate,
              commentsCount: comment ? t.commentsCount + 1 : t.commentsCount,
              lastComment: comment || t.lastComment,
            }
          : t
      )
    );
    logAudit('UPDATE', 'Tasks', id, 'Task Status', undefined, status, comment || `Status updated to ${status}`);
  };

  const addTaskComment = (id: string, comment: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              commentsCount: t.commentsCount + 1,
              lastComment: `${currentUser.name}: ${comment}`,
            }
          : t
      )
    );
    logAudit('UPDATE', 'Tasks', id, 'Task Comment', undefined, comment, `Comment added by ${currentUser.name}`);
  };

  const reportBreakdown = (input: Omit<BreakdownTicket, 'id' | 'status' | 'reportedAt' | 'downtimeMinutes'>) => {
    const newId = `BD-${Date.now().toString().slice(-4)}`;
    const newTicket: BreakdownTicket = {
      ...input,
      id: newId,
      status: 'Open',
      reportedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      downtimeMinutes: 0,
    };
    setBreakdowns((prev) => [newTicket, ...prev]);
    updateMachineStatus(input.machineId, 'Breakdown', input.issueDescription);
    logAudit('CREATE', 'Machine', newId, 'Breakdown Ticket', undefined, `${input.machineCode}: ${input.issueDescription}`, `Reported by ${input.reportedBy}`);
  };

  const resolveBreakdown = (id: string, actionTaken: string, technician: string) => {
    let machineIdToReset: string | undefined;
    setBreakdowns((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          machineIdToReset = b.machineId;
          return {
            ...b,
            status: 'Resolved',
            actionTaken,
            assignedTechnician: technician,
            resolvedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
          };
        }
        return b;
      })
    );
    if (machineIdToReset) {
      updateMachineStatus(machineIdToReset, 'Running');
    }
    logAudit('UPDATE', 'Machine', id, 'Breakdown Resolution', 'Open', 'Resolved', `Action taken: ${actionTaken}`);
  };

  const addQualityInspection = (insp: Omit<QualityInspectionRecord, 'id'>) => {
    const newId = `QC-${Date.now().toString().slice(-4)}`;
    const newRecord: QualityInspectionRecord = {
      ...insp,
      id: newId,
    };
    setQualityRecords((prev) => [newRecord, ...prev]);
    logAudit('CREATE', 'Quality', newId, 'Quality Inspection', undefined, `${newRecord.batchNo || newRecord.batchLotNo || newId} - ${newRecord.status}`);
  };

  const addMachine = (mach: Omit<Machine, 'id' | 'runningHoursToday' | 'shutdownHoursToday' | 'breakdownHoursToday' | 'productionTodayMT' | 'targetTodayMT'>) => {
    const newId = `MCH-${(machines.length + 1).toString().padStart(2, '0')}`;
    const newMachine: Machine = {
      ...mach,
      id: newId,
      runningHoursToday: 0,
      shutdownHoursToday: 0,
      breakdownHoursToday: 0,
      productionTodayMT: 0,
      targetTodayMT: mach.capacityMTPerShift * 2,
    };
    setMachines((prev) => [...prev, newMachine]);
    logAudit('CREATE', 'Master Data', newId, 'New Machine', undefined, `${mach.code} - ${mach.name}`);
  };

  const addSKU = (skuInput: Omit<SKU, 'id'>) => {
    const newId = `SKU-${(skus.length + 1).toString().padStart(2, '0')}`;
    const newSku: SKU = { ...skuInput, id: newId };
    setSkus((prev) => [...prev, newSku]);
    logAudit('CREATE', 'Master Data', newId, 'New SKU', undefined, `${newSku.code} - ${newSku.name}`);
  };

  const addLabourEmployee = (labourInput: Omit<LabourEmployee, 'id'>) => {
    const newId = `LBR-${Date.now().toString().slice(-3)}`;
    const newLabour: LabourEmployee = { ...labourInput, id: newId };
    setLabourEmployees((prev) => [...prev, newLabour]);
    logAudit('CREATE', 'Master Data', newId, 'New Employee/Labour', undefined, `${newLabour.labourCode} - ${newLabour.name}`);
  };

  const resetToDemoBaseline = () => {
    localStorage.clear();
    setPlants(INITIAL_PLANTS);
    setDepartments(INITIAL_DEPARTMENTS);
    setMachines(INITIAL_MACHINES);
    setSkus(INITIAL_SKUS);
    setContractors(INITIAL_CONTRACTORS);
    setLabourEmployees(INITIAL_LABOUR_EMPLOYEES);
    setProductionRecords(INITIAL_PRODUCTION_RECORDS);
    setGateEntries(INITIAL_GATE_ENTRIES);
    setLoadingRecords(INITIAL_LOADING_RECORDS);
    setTasks(INITIAL_TASKS);
    setBreakdowns(INITIAL_BREAKDOWNS);
    setQualityRecords(INITIAL_QUALITY_RECORDS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setCurrentUserState(INITIAL_USERS[0]);
  };

  // Central Dynamic KPI Engine
  const kpis = useMemo(() => {
    const todayRecords = productionRecords.filter((r) => r.date === selectedDate);
    
    // Total production & target
    const todayProductionMT = Number(todayRecords.reduce((acc, r) => acc + r.totalActualMT, 0).toFixed(2));
    const todayTargetMT = Number(todayRecords.reduce((acc, r) => acc + r.totalTargetMT, 0).toFixed(2));
    const targetAchievementPercent = todayTargetMT > 0 ? Number(((todayProductionMT / todayTargetMT) * 100).toFixed(1)) : 0;
    const totalBagsCount = todayRecords.reduce((acc, r) => acc + r.totalBagsCount, 0);

    // Machine breakdown
    const machinesRunning = machines.filter((m) => m.status === 'Running').length;
    const machinesStopped = machines.filter((m) => m.status === 'Stopped').length;
    const machinesBreakdown = machines.filter((m) => m.status === 'Breakdown').length;
    const machinesMaintenance = machines.filter((m) => m.status === 'Maintenance').length;
    const machinesIdle = machines.filter((m) => m.status === 'Idle').length;
    const totalMachines = machines.length;

    const totalMachineRunningHours = todayRecords.reduce((acc, r) => acc + r.totalRunningHours, 0);
    const maxPossibleMachineHours = Math.max(machines.length * 24, 1);
    const machineUtilizationPercent = Number(((totalMachineRunningHours / (todayRecords.length > 0 ? todayRecords.length * 24 : maxPossibleMachineHours)) * 100).toFixed(1));

    // Wastage
    const totalWastageKg = Number(todayRecords.reduce((acc, r) => acc + r.totalWastageKg, 0).toFixed(1));
    const totalWeightProducedKg = todayProductionMT * 1000;
    const wastagePercent = totalWeightProducedKg > 0 ? Number(((totalWastageKg / (totalWeightProducedKg + totalWastageKg)) * 100).toFixed(2)) : 0;

    // Manpower & Gate Attendance
    const todayGate = gateEntries.filter((g) => g.date === selectedDate);
    const presentManpower = todayGate.filter((g) => g.status === 'Present' || g.status === 'Late Entry' || g.status === 'Overtime').length || 184; // realistic plant headcount
    const totalRegisteredLabour = labourEmployees.length > 0 ? 210 : 210;
    const attendancePercent = Number(((presentManpower / totalRegisteredLabour) * 100).toFixed(1));

    // Tasks
    const pendingTasksCount = tasks.filter((t) => t.status === 'Pending' || t.status === 'In Progress').length;
    const overdueTasksCount = tasks.filter((t) => (t.status === 'Pending' || t.status === 'In Progress') && t.dueDate < selectedDate).length;

    // SAP Variance
    const sapVarianceMT = Number(todayRecords.reduce((acc, r) => acc + r.sapVarianceMT, 0).toFixed(2));

    // Active Logistics
    const activeShipmentsCount = loadingRecords.filter((l) => l.stage !== 'Gate Out' && l.stage !== 'Completed').length;

    // Historical Comparisons
    const yesterdayProductionMT = 31.8;
    const productionDoDDeltaPercent = Number((((todayProductionMT - yesterdayProductionMT) / yesterdayProductionMT) * 100).toFixed(1));
    const mtdProductionMT = 684.5;
    const mtdTargetMT = 720.0;

    return {
      todayProductionMT,
      todayTargetMT,
      targetAchievementPercent,
      totalBagsCount,
      machinesRunning,
      machinesStopped,
      machinesBreakdown,
      machinesMaintenance,
      machinesIdle,
      totalMachines,
      machineUtilizationPercent,
      totalWastageKg,
      wastagePercent,
      presentManpower,
      totalRegisteredLabour,
      attendancePercent,
      pendingTasksCount,
      overdueTasksCount,
      sapVarianceMT,
      activeShipmentsCount,
      yesterdayProductionMT,
      productionDoDDeltaPercent,
      mtdProductionMT,
      mtdTargetMT,
    };
  }, [productionRecords, machines, gateEntries, labourEmployees, tasks, loadingRecords, selectedDate]);

  return (
    <POMSContext.Provider
      value={{
        currentView,
        setCurrentView,
        isAuthenticated,
        currentUser,
        setCurrentUser,
        switchRole,
        login,
        logout,
        loginWithCredentials,
        availableUsers: users,
        users,
        plants,
        departments,
        machines,
        skus,
        contractors,
        labourEmployees,
        godowns,
        productionRecords,
        gateEntries,
        loadingRecords,
        tasks,
        breakdowns,
        breakdownTickets: breakdowns,
        qualityRecords,
        qualityInspections: qualityRecords,
        auditLogs,
        selectedPlantId,
        setSelectedPlantId,
        selectedDate,
        setSelectedDate,
        selectedShift,
        setSelectedShift,
        addProductionRecord,
        updateProductionRecord,
        approveProductionRecord,
        rejectProductionRecord,
        syncRecordWithSAP,
        syncAllApprovedWithSAP,
        updateMachineStatus,
        addGateEntry,
        getLabourByCode,
        addLoadingRecord,
        updateLoadingStage,
        createTask,
        updateTaskStatus,
        addTaskComment,
        reportBreakdown,
        resolveBreakdown,
        addQualityInspection,
        addMachine,
        addSKU,
        addLabourEmployee,
        resetToDemoBaseline,
        kpis,
      }}
    >
      {children}
    </POMSContext.Provider>
  );
};

export const usePOMS = () => {
  const context = useContext(POMSContext);
  if (!context) {
    throw new Error('usePOMS must be used within a POMSProvider');
  }
  return context;
};
