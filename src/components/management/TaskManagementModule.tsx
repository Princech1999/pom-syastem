import React, { useState } from 'react';
import {
  ClipboardList,
  Plus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  UserCheck,
  Building,
  Filter,
  Check,
  Search,
  MessageSquare,
} from 'lucide-react';
import { usePOMS } from '../../context/POMSContext';
import { Task, DepartmentType } from '../../types/poms';

export const TaskManagementModule: React.FC = () => {
  const { tasks, createTask, updateTaskStatus, currentUser } = usePOMS();

  const [viewMode, setViewMode] = useState<'LIST' | 'KANBAN'>('LIST');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // New task form state
  const [formState, setFormState] = useState({
    title: '',
    description: '',
    department: 'Maintenance' as DepartmentType,
    assignedToName: 'Anil Verma (HOD Maintenance)',
    assignedToEmail: 'anil.v@plantops.internal',
    priority: 'High' as Task['priority'],
    category: 'Maintenance' as Task['category'],
    startDate: new Date().toISOString().slice(0, 10),
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
  });

  const departments: DepartmentType[] = [
    'Production',
    'Maintenance',
    'Quality',
    'Stores',
    'Logistics',
    'HR',
    'Security',
    'Dispatch',
    'MIS',
  ];

  const filteredTasks = tasks.filter((t) => {
    const matchesDept = departmentFilter === 'ALL' || t.department === departmentFilter;
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.assignedToName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesStatus && matchesSearch;
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim()) return;

    createTask({
      title: formState.title,
      description: formState.description,
      department: formState.department,
      assignedToName: formState.assignedToName,
      assignedToEmail: formState.assignedToEmail,
      createdBy: currentUser.name,
      priority: formState.priority,
      startDate: formState.startDate,
      dueDate: formState.dueDate,
      status: 'Pending',
      category: formState.category,
    });

    setFormState({
      title: '',
      description: '',
      department: 'Maintenance',
      assignedToName: 'Anil Verma (HOD Maintenance)',
      assignedToEmail: 'anil.v@plantops.internal',
      priority: 'High',
      category: 'Maintenance',
      startDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
    });

    setShowAddModal(false);
  };

  const getPriorityBadge = (priority: Task['priority']) => {
    switch (priority) {
      case 'Urgent':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-300">Urgent</span>;
      case 'High':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">High</span>;
      case 'Medium':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 text-blue-800 border border-blue-200">Medium</span>;
      case 'Low':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700">Low</span>;
    }
  };

  const getStatusBadge = (status: Task['status']) => {
    switch (status) {
      case 'Completed':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="h-3 w-3 mr-1" /> Completed
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
            <Clock className="h-3 w-3 mr-1" /> In Progress
          </span>
        );
      case 'Delayed':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800">
            <AlertTriangle className="h-3 w-3 mr-1" /> Delayed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700">
            Pending
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2.5">
            <ClipboardList className="h-6 w-6 text-blue-800" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Plant Head & HOD Task Delegation & Action Tracker
            </h2>
            <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-800 border border-blue-200">
              Action Hub
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Assign corrective actions, downtime follow-ups, ISO compliance tasks, and maintenance orders across department heads.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 rounded-lg bg-blue-800 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-900 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Create Task Order</span>
          </button>
        </div>
      </div>

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Total Active Tasks</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{tasks.length}</p>
          <span className="text-xs text-slate-500">Across Plant Departments</span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">In Progress</span>
          <p className="text-2xl font-black text-blue-800 mt-1">
            {tasks.filter((t) => t.status === 'In Progress').length}
          </p>
          <span className="text-xs text-blue-600 font-medium">Under active execution</span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Delayed / Escalated</span>
          <p className="text-2xl font-black text-red-600 mt-1">
            {tasks.filter((t) => t.status === 'Delayed').length}
          </p>
          <span className="text-xs text-red-600 font-medium">Requires Plant Head Review</span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase">Completed</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {tasks.filter((t) => t.status === 'Completed').length}
          </p>
          <span className="text-xs text-emerald-600 font-medium">100% Closure Verification</span>
        </div>
      </div>

      {/* FILTER TOOLBAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search task title, assigned HOD, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 outline-none"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 outline-none"
          >
            <option value="ALL">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Delayed">Delayed</option>
            <option value="Completed">Completed</option>
          </select>

          <div className="flex rounded-lg border border-slate-200 overflow-hidden">
            <button
              onClick={() => setViewMode('LIST')}
              className={`px-3 py-1 font-semibold ${viewMode === 'LIST' ? 'bg-blue-800 text-white' : 'bg-slate-50 text-slate-600'}`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('KANBAN')}
              className={`px-3 py-1 font-semibold ${viewMode === 'KANBAN' ? 'bg-blue-800 text-white' : 'bg-slate-50 text-slate-600'}`}
            >
              Kanban
            </button>
          </div>
        </div>
      </div>

      {/* LIST VIEW */}
      {viewMode === 'LIST' ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-800 text-white font-bold border-b border-slate-700">
                  <th className="py-2.5 px-3">Task Title & Details</th>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3">Assignee (HOD)</th>
                  <th className="py-2.5 px-3">Priority</th>
                  <th className="py-2.5 px-3">Due Date</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No tasks found matching current filters.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-900">{task.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{task.description}</p>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700 whitespace-nowrap">
                        {task.department}
                      </td>
                      <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                        <p className="font-semibold text-slate-800">{task.assignedToName}</p>
                        <p className="text-[10px] text-slate-400">By: {task.createdBy}</p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {getPriorityBadge(task.priority)}
                      </td>
                      <td className="py-3 px-3 font-mono font-medium text-slate-700 whitespace-nowrap">
                        {task.dueDate}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {getStatusBadge(task.status)}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end space-x-1">
                          {task.status !== 'Completed' ? (
                            <>
                              {task.status === 'Pending' && (
                                <button
                                  onClick={() => updateTaskStatus(task.id, 'In Progress')}
                                  className="px-2 py-1 bg-blue-50 text-blue-800 hover:bg-blue-100 rounded text-[10px] font-bold border border-blue-200"
                                >
                                  Start Task
                                </button>
                              )}
                              <button
                                onClick={() => updateTaskStatus(task.id, 'Completed')}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold shadow-2xs"
                              >
                                Mark Done
                              </button>
                            </>
                          ) : (
                            <span className="text-[10px] font-bold text-emerald-700">Closed</span>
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
      ) : (
        /* KANBAN VIEW */
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {(['Pending', 'In Progress', 'Delayed', 'Completed'] as Task['status'][]).map((colStatus) => {
            const colTasks = filteredTasks.filter((t) => t.status === colStatus);
            return (
              <div key={colStatus} className="bg-slate-100/70 p-3 rounded-xl border border-slate-200 flex flex-col">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-3">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">{colStatus}</span>
                  <span className="bg-slate-200 text-slate-700 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {colTasks.map((t) => (
                    <div key={t.id} className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs space-y-2">
                      <div className="flex items-start justify-between">
                        <span className="text-[10px] font-bold text-blue-700">{t.department}</span>
                        {getPriorityBadge(t.priority)}
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 leading-tight">{t.title}</h4>
                      <p className="text-[10px] text-slate-500 line-clamp-2">{t.description}</p>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                        <span>Due: {t.dueDate}</span>
                        {t.status !== 'Completed' && (
                          <button
                            onClick={() => updateTaskStatus(t.id, 'Completed')}
                            className="text-emerald-700 font-bold hover:underline"
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE TASK MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">Assign New Plant Task / Action Item</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateTask} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Task Title / Order</label>
                <input
                  type="text"
                  placeholder="e.g. Calibrate thermocouple sensors on Extruder line 1..."
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Detailed Description & Action Plan</label>
                <textarea
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  placeholder="Explain root cause or target deliverables..."
                  className="w-full h-20 bg-slate-50 border border-slate-300 rounded-lg p-2"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assign to Department</label>
                  <select
                    value={formState.department}
                    onChange={(e) => setFormState({ ...formState, department: e.target.value as DepartmentType })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                  >
                    {departments.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assignee Person (HOD/Lead)</label>
                  <input
                    type="text"
                    value={formState.assignedToName}
                    onChange={(e) => setFormState({ ...formState, assignedToName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Priority Level</label>
                  <select
                    value={formState.priority}
                    onChange={(e) => setFormState({ ...formState, priority: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                  >
                    <option value="Urgent">Urgent (Immediate Line Stop)</option>
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low / General</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Due Date</label>
                  <input
                    type="date"
                    value={formState.dueDate}
                    onChange={(e) => setFormState({ ...formState, dueDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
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
                  Delegate Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
