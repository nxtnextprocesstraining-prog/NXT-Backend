
import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  UserCircle, 
  Clock, 
  Calendar, 
  TrendingUp, 
  CreditCard, 
  Bell, 
  AlertTriangle,
  Plus,
  Search,
  Filter,
  MoreVertical,
  CheckCircle2,
  XCircle,
  MapPin,
  FileText,
  Upload,
  Download,
  Eye,
  Trash2,
  Briefcase,
  DollarSign,
  ShieldAlert,
  Cake,
  FileSignature,
  Camera,
  Library,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, addMonths, isBefore, isSameDay } from 'date-fns';
import { LibraryFile, Department } from '../types';
import DepartmentAssistant from './DepartmentAssistant.tsx';
import { MessageSquare } from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  photo: string;
  nationalId: string;
  address: string;
  hireDate: string;
  department: Department;
  position: string;
  salary: number;
  commission: number;
  contractExpiry: string;
  birthday: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';
}

interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  punchIn: string;
  punchOut?: string;
  location?: string;
  status: 'PRESENT' | 'LATE' | 'ABSENT';
}

interface LeaveRequest {
  id: string;
  employeeId: string;
  type: 'ANNUAL' | 'SICK' | 'CASUAL';
  startDate: string;
  endDate: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reason: string;
}

interface DisciplinaryAction {
  id: string;
  employeeId: string;
  type: 'WARNING' | 'DEDUCTION';
  reason: string;
  date: string;
  amount?: number;
  documentUrl?: string;
}

interface Props {
  library: LibraryFile[];
  onUpdateLibrary: (files: LibraryFile[]) => void;
}

export default function HRTools({ library, onUpdateLibrary }: Props) {
  const [activeTab, setActiveTab] = useState<'employees' | 'attendance' | 'performance' | 'payroll' | 'notifications' | 'disciplinary'>('employees');
  const [employees, setEmployees] = useState<Employee[]>([
    { 
      id: 'EMP-1024', 
      name: 'Ahmed Ali', 
      photo: 'https://picsum.photos/seed/emp1/200', 
      nationalId: '29001010101234', 
      address: '123 Cairo St, Egypt',
      hireDate: '2022-01-15',
      department: 'ADMISSION',
      position: 'Senior Officer',
      salary: 8000,
      commission: 500,
      contractExpiry: '2024-04-15',
      birthday: '1990-05-20',
      status: 'ACTIVE'
    },
    { 
      id: 'EMP-2056', 
      name: 'Sara Mohamed', 
      photo: 'https://picsum.photos/seed/emp2/200', 
      nationalId: '29505050505678', 
      address: '45 Giza St, Egypt',
      hireDate: '2023-06-01',
      department: 'ENGLISH',
      position: 'Instructor',
      salary: 6500,
      commission: 200,
      contractExpiry: '2024-06-01',
      birthday: '1995-10-12',
      status: 'ACTIVE'
    }
  ]);

  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([
    { id: '1', employeeId: 'EMP-1024', type: 'ANNUAL', startDate: '2024-03-20', endDate: '2024-03-25', status: 'PENDING', reason: 'Family vacation' }
  ]);
  const [disciplinaryActions, setDisciplinaryActions] = useState<DisciplinaryAction[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAssistant, setShowAssistant] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Employee | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [manualLog, setManualLog] = useState({
    code: '',
    name: '',
    reason: '',
    type: 'IN' as 'IN' | 'OUT'
  });

  // New Employee Form State
  const [newEmp, setNewEmp] = useState({
    name: '',
    nationalId: '',
    address: '',
    position: '',
    department: 'ADMISSION' as Department,
    salary: 0,
    birthday: '',
    contractExpiry: '',
    photo: ''
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Notifications logic
  const notifications = [
    ...employees.filter(e => {
      const expiry = new Date(e.contractExpiry);
      const oneMonthFromNow = addMonths(new Date(), 1);
      return isBefore(expiry, oneMonthFromNow);
    }).map(e => ({ type: 'CONTRACT', message: `Contract for ${e.name} expires on ${e.contractExpiry}`, date: e.contractExpiry })),
    ...employees.filter(e => {
      const bday = new Date(e.birthday);
      return bday.getMonth() === new Date().getMonth() && bday.getDate() === new Date().getDate();
    }).map(e => ({ type: 'BIRTHDAY', message: `Today is ${e.name}'s birthday!`, date: new Date().toISOString() }))
  ];

  const handlePunchIn = () => {
    const newRecord: AttendanceRecord = {
      id: Math.random().toString(36).substr(2, 9),
      employeeId: 'EMP-1024', 
      date: new Date().toISOString().split('T')[0],
      punchIn: new Date().toLocaleTimeString(),
      location: 'Main Office',
      status: 'PRESENT'
    };
    setAttendance([newRecord, ...attendance]);
    alert('Punched in successfully!');
  };

  const calculateNetSalary = (emp: Employee) => {
    const insurance = emp.salary * 0.11;
    const deductions = disciplinaryActions.filter(a => a.employeeId === emp.id && a.type === 'DEDUCTION').reduce((acc, a) => acc + (a.amount || 0), 0);
    return emp.salary + emp.commission - deductions - insurance;
  };

  const handleAddEmployee = () => {
    if (!newEmp.name || !newEmp.nationalId) {
      alert('Please fill in required fields');
      return;
    }

    const id = `EMP-${1000 + employees.length + 1}`;
    const employee: Employee = {
      ...newEmp,
      id,
      hireDate: new Date().toISOString().split('T')[0],
      status: 'ACTIVE',
      commission: 0,
      photo: newEmp.photo || `https://picsum.photos/seed/${id}/200`
    };

    const updatedEmployees = [employee, ...employees];
    setEmployees(updatedEmployees);
    
    // Register in company archive (Library)
    const libraryFile: LibraryFile = {
      id: Math.random().toString(36).substr(2, 9),
      code: id,
      title: `Employee Profile: ${employee.name}`,
      department: 'HR',
      type: 'application/json',
      content: JSON.stringify(employee, null, 2),
      date: new Date().toISOString()
    };
    onUpdateLibrary([libraryFile, ...library]);

    setShowAddModal(false);
    setNewEmp({
      name: '',
      nationalId: '',
      address: '',
      position: '',
      department: 'ADMISSION',
      salary: 0,
      birthday: '',
      contractExpiry: '',
      photo: ''
    });
    alert(`Employee ${employee.name} registered with ID: ${id}`);
  };

  const downloadEmployeeSheet = () => {
    const headers = ['ID', 'Name', 'Position', 'Department', 'Salary', 'Hire Date'];
    const rows = employees.map(e => [e.id, e.name, e.position, e.department, e.salary, e.hireDate]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `employees_sheet_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadFullLibrary = () => {
    const hrLibrary = library.filter(f => f.department === 'HR');
    const content = JSON.stringify(hrLibrary, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `hr_library_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    e.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Human Resources</h2>
          <p className="text-slate-500 font-medium">Employee management, payroll, and performance</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={downloadFullLibrary}
            className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-50 transition-all"
          >
            <Library size={16} className="text-blue-600" /> Download Library
          </button>
          <button 
            onClick={downloadEmployeeSheet}
            className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-50 transition-all"
          >
            <Download size={16} /> Download Sheet
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
          >
            <Plus size={16} /> Add Employee
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
        {[
          { id: 'employees', label: 'Employees', icon: UserCircle },
          { id: 'attendance', label: 'Attendance', icon: Clock },
          { id: 'performance', label: 'Performance', icon: TrendingUp },
          { id: 'payroll', label: 'Payroll', icon: CreditCard },
          { id: 'notifications', label: 'Alerts', icon: Bell },
          { id: 'disciplinary', label: 'Disciplinary', icon: ShieldAlert },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === tab.id ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'employees' && (
          <motion.div 
            key="employees"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Employee List */}
            <div className="lg:col-span-4 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Search employees..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100" 
                />
              </div>
              <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                <div className="divide-y divide-slate-100">
                  {filteredEmployees.map(emp => (
                    <button 
                      key={emp.id} 
                      onClick={() => setSelectedEmployeeId(emp.id)}
                      className={`w-full p-4 flex items-center gap-4 hover:bg-slate-50 transition-all ${selectedEmployeeId === emp.id ? 'bg-blue-50/50' : ''}`}
                    >
                      <img src={emp.photo} alt={emp.name} className="w-12 h-12 rounded-2xl object-cover" />
                      <div className="text-left">
                        <p className="font-bold text-slate-900">{emp.name}</p>
                        <div className="flex items-center gap-2">
                          <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[8px] font-black text-slate-500">{emp.id}</span>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{emp.position}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                  {filteredEmployees.length === 0 && (
                    <div className="p-8 text-center text-slate-400 text-xs italic">No employees found</div>
                  )}
                </div>
              </div>
            </div>

            {/* Employee 360 Profile */}
            <div className="lg:col-span-8">
              {selectedEmployeeId ? (
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                  {employees.filter(e => e.id === selectedEmployeeId).map(emp => (
                    <div key={emp.id}>
                      <div className="h-32 bg-slate-900 relative">
                        <div className="absolute -bottom-12 left-8 p-1 bg-white rounded-[2rem]">
                          <img src={emp.photo} alt={emp.name} className="w-24 h-24 rounded-[1.8rem] object-cover" />
                        </div>
                      </div>
                      <div className="pt-16 px-8 pb-8 space-y-8">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-2xl font-black text-slate-900">{emp.name}</h3>
                            <p className="text-slate-500 font-bold">{emp.position} • {emp.department}</p>
                          </div>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => {
                                setIsEditing(true);
                                setEditForm(emp);
                              }}
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                            >
                              <FileSignature size={20} />
                            </button>
                            <button 
                              onClick={() => {
                                if(confirm('⚠️ PERMANENT DELETION: Are you sure you want to take this file finally and delete this employee permanently? This action cannot be undone.')) {
                                  setEmployees(employees.filter(e => e.id !== emp.id));
                                  setSelectedEmployeeId(null);
                                }
                              }}
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {isEditing && editForm ? (
                            <div className="col-span-full bg-slate-50 p-6 rounded-3xl border border-slate-200 space-y-4">
                              <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Edit Personal Information</h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <label className="text-[10px] font-black text-slate-400 uppercase">Full Name</label>
                                  <input 
                                    type="text" 
                                    value={editForm.name} 
                                    onChange={e => setEditForm({...editForm, name: e.target.value})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-black text-slate-400 uppercase">National ID</label>
                                  <input 
                                    type="text" 
                                    value={editForm.nationalId} 
                                    onChange={e => setEditForm({...editForm, nationalId: e.target.value})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none"
                                  />
                                </div>
                                <div className="col-span-full">
                                  <label className="text-[10px] font-black text-slate-400 uppercase">Address</label>
                                  <input 
                                    type="text" 
                                    value={editForm.address} 
                                    onChange={e => setEditForm({...editForm, address: e.target.value})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-black text-slate-400 uppercase">Position</label>
                                  <input 
                                    type="text" 
                                    value={editForm.position} 
                                    onChange={e => setEditForm({...editForm, position: e.target.value})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-black text-slate-400 uppercase">Base Salary</label>
                                  <input 
                                    type="number" 
                                    value={editForm.salary} 
                                    onChange={e => setEditForm({...editForm, salary: parseInt(e.target.value) || 0})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none"
                                  />
                                </div>
                              </div>
                              <div className="flex gap-2 pt-4">
                                <button 
                                  onClick={() => {
                                    setEmployees(employees.map(e => e.id === editForm.id ? editForm : e));
                                    setIsEditing(false);
                                    setEditForm(null);
                                  }}
                                  className="bg-blue-600 text-white px-6 py-2 rounded-xl text-xs font-bold"
                                >
                                  Save Changes
                                </button>
                                <button 
                                  onClick={() => {
                                    setIsEditing(false);
                                    setEditForm(null);
                                  }}
                                  className="bg-white border border-slate-200 text-slate-500 px-6 py-2 rounded-xl text-xs font-bold"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="space-y-6">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Basic Information</h4>
                                <div className="space-y-4">
                                  <div className="flex items-center gap-3">
                                    <ShieldAlert size={16} className="text-slate-400" />
                                    <div>
                                      <p className="text-[10px] font-black text-slate-400 uppercase">National ID</p>
                                      <p className="text-sm font-bold text-slate-700">{emp.nationalId}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <MapPin size={16} className="text-slate-400" />
                                    <div>
                                      <p className="text-[10px] font-black text-slate-400 uppercase">Address</p>
                                      <p className="text-sm font-bold text-slate-700">{emp.address}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <Cake size={16} className="text-slate-400" />
                                    <div>
                                      <p className="text-[10px] font-black text-slate-400 uppercase">Birthday</p>
                                      <p className="text-sm font-bold text-slate-700">{emp.birthday}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-6">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Job Information</h4>
                                <div className="space-y-4">
                                  <div className="flex items-center gap-3">
                                    <Briefcase size={16} className="text-slate-400" />
                                    <div>
                                      <p className="text-[10px] font-black text-slate-400 uppercase">Hire Date</p>
                                      <p className="text-sm font-bold text-slate-700">{emp.hireDate}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <DollarSign size={16} className="text-slate-400" />
                                    <div>
                                      <p className="text-[10px] font-black text-slate-400 uppercase">Base Salary</p>
                                      <p className="text-sm font-bold text-slate-700">${emp.salary.toLocaleString()}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <Calendar size={16} className="text-slate-400" />
                                    <div>
                                      <p className="text-[10px] font-black text-slate-400 uppercase">Contract Expiry</p>
                                      <p className="text-sm font-bold text-slate-700">{emp.contractExpiry}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </>
                          )}
                        </div>

                        <div className="space-y-6">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Digital Documents</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {['Contract', 'ID Copy', 'Certificates'].map(doc => (
                              <div key={doc} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center space-y-2">
                                <FileText size={24} className="text-slate-400" />
                                <p className="text-xs font-bold text-slate-700">{doc}</p>
                                <button className="text-[10px] font-black text-blue-600 uppercase hover:underline">View in Library</button>
                              </div>
                            ))}
                            <button className="p-4 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center space-y-2 hover:bg-slate-50 transition-all">
                              <Upload size={24} className="text-slate-300" />
                              <p className="text-[10px] font-black text-slate-400 uppercase">Upload New</p>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                  <UserCircle size={64} className="text-slate-200 mb-4" />
                  <h3 className="text-xl font-black text-slate-400">Select an employee to view profile</h3>
                  <p className="text-sm text-slate-300 font-medium">Full 360-degree view of employee data</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'attendance' && (
          <motion.div 
            key="attendance"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Manual Punch System */}
              <div className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-blue-400">
                    <FileSignature size={20} />
                  </div>
                  <h3 className="font-black">Manual Attendance</h3>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Employee Code</label>
                      <input 
                        type="text" 
                        value={manualLog.code}
                        onChange={e => setManualLog({...manualLog, code: e.target.value})}
                        placeholder="EMP-XXXX" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 transition-all" 
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Type</label>
                      <select 
                        value={manualLog.type}
                        onChange={e => setManualLog({...manualLog, type: e.target.value as any})}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 transition-all"
                      >
                        <option value="IN" className="bg-slate-900">Punch In</option>
                        <option value="OUT" className="bg-slate-900">Punch Out</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Employee Name</label>
                    <input 
                      type="text" 
                      value={manualLog.name}
                      onChange={e => setManualLog({...manualLog, name: e.target.value})}
                      placeholder="Full Name" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 transition-all" 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Reason / Note</label>
                    <textarea 
                      value={manualLog.reason}
                      onChange={e => setManualLog({...manualLog, reason: e.target.value})}
                      placeholder="Reason for manual entry..." 
                      rows={2}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 transition-all resize-none" 
                    />
                  </div>
                  <button 
                    onClick={() => {
                      if(!manualLog.code || !manualLog.name) return alert('Please fill in code and name');
                      const newRecord: AttendanceRecord = {
                        id: Math.random().toString(36).substr(2, 9),
                        employeeId: manualLog.code,
                        date: new Date().toISOString().split('T')[0],
                        punchIn: manualLog.type === 'IN' ? new Date().toLocaleTimeString() : '09:00 AM',
                        punchOut: manualLog.type === 'OUT' ? new Date().toLocaleTimeString() : undefined,
                        status: 'PRESENT'
                      };
                      setAttendance([newRecord, ...attendance]);
                      setManualLog({ code: '', name: '', reason: '', type: 'IN' });
                      alert('Manual log recorded successfully!');
                    }}
                    className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 mt-2"
                  >
                    Record Manual Log
                  </button>
                </div>
              </div>

              {/* Leave Management */}
              <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h3 className="font-black text-slate-900">Leave Requests</h3>
                  <button className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold">New Request</button>
                </div>
                <div className="divide-y divide-slate-100">
                  {leaveRequests.map(req => (
                    <div key={req.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                          <Calendar size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{req.type} LEAVE</p>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{req.startDate} to {req.endDate}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${
                          req.status === 'PENDING' ? 'bg-orange-100 text-orange-700' : 
                          req.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 
                          'bg-rose-100 text-rose-700'
                        }`}>
                          {req.status}
                        </span>
                        {req.status === 'PENDING' && (
                          <div className="flex gap-2">
                            <button className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"><CheckCircle2 size={18} /></button>
                            <button className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-all"><XCircle size={18} /></button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Attendance Logs */}
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <h3 className="font-black text-slate-900">Recent Logs</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <th className="px-6 py-4">Employee</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Punch In</th>
                      <th className="px-6 py-4">Punch Out</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {attendance.map(log => (
                      <tr key={log.id}>
                        <td className="px-6 py-4 font-bold text-slate-900">{log.employeeId}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{log.date}</td>
                        <td className="px-6 py-4 text-sm font-bold text-emerald-600">{log.punchIn}</td>
                        <td className="px-6 py-4 text-sm font-bold text-rose-600">{log.punchOut || '--:--'}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${
                            log.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'performance' && (
          <motion.div 
            key="performance"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {employees.map(emp => (
                <div key={emp.id} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
                  <div className="flex items-center gap-4">
                    <img src={emp.photo} alt={emp.name} className="w-16 h-16 rounded-2xl object-cover" />
                    <div>
                      <h4 className="font-black text-slate-900">{emp.name}</h4>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{emp.position}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                      <span>Performance Score</span>
                      <span className="text-blue-600">85%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 w-[85%]"></div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">
                          P{i}
                        </div>
                      ))}
                    </div>
                    <button className="text-xs font-black text-blue-600 uppercase hover:underline">View Reviews</button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'payroll' && (
          <motion.div 
            key="payroll"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-black text-slate-900">Payroll - {format(new Date(), 'MMMM yyyy')}</h3>
              <button className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
                <DollarSign size={14} /> Process All Payments
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <th className="px-6 py-4">Employee</th>
                    <th className="px-6 py-4">Base Salary</th>
                    <th className="px-6 py-4">Commission</th>
                    <th className="px-6 py-4">Insurance</th>
                    <th className="px-6 py-4">Net Salary</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.map(emp => {
                    const net = calculateNetSalary(emp);
                    return (
                      <tr key={emp.id}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img src={emp.photo} alt={emp.name} className="w-8 h-8 rounded-lg object-cover" />
                            <span className="font-bold text-slate-900">{emp.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          <input 
                            type="number" 
                            value={emp.salary}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              setEmployees(employees.map(x => x.id === emp.id ? {...x, salary: val} : x));
                            }}
                            className="w-24 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs outline-none focus:border-blue-500"
                          />
                        </td>
                        <td className="px-6 py-4 text-sm text-emerald-600">
                          <input 
                            type="number" 
                            value={emp.commission}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              setEmployees(employees.map(x => x.id === emp.id ? {...x, commission: val} : x));
                            }}
                            className="w-20 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs outline-none focus:border-blue-500"
                          />
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-400">-${(emp.salary * 0.11).toFixed(0)}</td>
                        <td className="px-6 py-4 font-black text-blue-600">${net.toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <button className="p-2 text-slate-400 hover:text-blue-600"><Download size={16} /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'notifications' && (
          <motion.div 
            key="notifications"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-2xl mx-auto space-y-4"
          >
            {notifications.map((notif, i) => (
              <div key={i} className={`p-6 rounded-[2rem] border flex items-center gap-6 ${notif.type === 'CONTRACT' ? 'bg-orange-50 border-orange-100' : 'bg-blue-50 border-blue-100'}`}>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${notif.type === 'CONTRACT' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                  {notif.type === 'CONTRACT' ? <AlertTriangle size={24} /> : <Cake size={24} />}
                </div>
                <div className="flex-1">
                  <p className={`font-bold ${notif.type === 'CONTRACT' ? 'text-orange-900' : 'text-blue-900'}`}>{notif.message}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">{notif.date}</p>
                </div>
                <button className={`px-4 py-2 rounded-xl text-xs font-bold ${notif.type === 'CONTRACT' ? 'bg-orange-600 text-white' : 'bg-blue-600 text-white'}`}>
                  Action
                </button>
              </div>
            ))}
            {notifications.length === 0 && (
              <div className="text-center py-12 text-slate-400 italic">No active notifications</div>
            )}
          </motion.div>
        )}

        {activeTab === 'disciplinary' && (
          <motion.div 
            key="disciplinary"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-black text-slate-900">Disciplinary Actions</h3>
              <button className="bg-rose-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
                <ShieldAlert size={14} /> Record Warning
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {disciplinaryActions.length === 0 && <div className="p-12 text-center text-slate-400 text-sm italic">No records found</div>}
              {disciplinaryActions.map(action => (
                <div key={action.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600">
                      <ShieldAlert size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{action.type}: {action.reason}</p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{action.date} • {action.employeeId}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2 text-slate-400 hover:text-blue-600"><Eye size={18} /></button>
                    <button className="p-2 text-slate-400 hover:text-red-600"><Trash2 size={18} /></button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Employee Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-xl font-black text-slate-900">Register New Employee</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Fill in the details to create a profile</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition-all">
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[70vh] overflow-y-auto">
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Full Name *</label>
                    <input 
                      type="text" 
                      value={newEmp.name}
                      onChange={(e) => setNewEmp({...newEmp, name: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100" 
                      placeholder="e.g. John Doe"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">National ID *</label>
                    <input 
                      type="text" 
                      value={newEmp.nationalId}
                      onChange={(e) => setNewEmp({...newEmp, nationalId: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100" 
                      placeholder="14-digit ID"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Address</label>
                    <input 
                      type="text" 
                      value={newEmp.address}
                      onChange={(e) => setNewEmp({...newEmp, address: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100" 
                      placeholder="Full address"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Position</label>
                    <input 
                      type="text" 
                      value={newEmp.position}
                      onChange={(e) => setNewEmp({...newEmp, position: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100" 
                      placeholder="Job title"
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Department</label>
                    <select 
                      value={newEmp.department}
                      onChange={(e) => setNewEmp({...newEmp, department: e.target.value as Department})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100"
                    >
                      <option value="ADMISSION">Admission</option>
                      <option value="PLANNING">Planning</option>
                      <option value="ENGLISH">English</option>
                      <option value="SUPPLY_CHAIN">Supply Chain</option>
                      <option value="ACCOUNTING">Accounting</option>
                      <option value="HR">HR</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Base Salary ($)</label>
                    <input 
                      type="number" 
                      value={newEmp.salary}
                      onChange={(e) => setNewEmp({...newEmp, salary: parseInt(e.target.value) || 0})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Birthday</label>
                      <input 
                        type="date" 
                        value={newEmp.birthday}
                        onChange={(e) => setNewEmp({...newEmp, birthday: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100" 
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Contract Expiry</label>
                      <input 
                        type="date" 
                        value={newEmp.contractExpiry}
                        onChange={(e) => setNewEmp({...newEmp, contractExpiry: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100" 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Profile Photo</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-24 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 transition-all cursor-pointer"
                    >
                      {newEmp.photo ? (
                        <img src={newEmp.photo} className="w-full h-full object-cover rounded-xl" />
                      ) : (
                        <>
                          <Camera size={24} />
                          <span className="text-[10px] font-bold uppercase mt-1">Upload Photo</span>
                        </>
                      )}
                    </div>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => setNewEmp({...newEmp, photo: reader.result as string});
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
              
              <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddEmployee}
                  className="px-8 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                >
                  Register Employee
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating AI Assistant */}
      <button 
        onClick={() => setShowAssistant(!showAssistant)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-red-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-red-700 transition-all z-50 group"
      >
        {showAssistant ? <XCircle size={24} /> : <MessageSquare size={24} />}
        <span className="absolute right-full mr-4 bg-slate-900 text-white px-3 py-1 rounded-lg text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          HR Assistant
        </span>
      </button>

      <AnimatePresence>
        {showAssistant && (
          <motion.div 
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            className="fixed top-10 right-8 bottom-10 w-[450px] z-40"
          >
            <DepartmentAssistant 
              department="Human Resources" 
              context="Employee management, payroll, labor laws, and organizational development."
              placeholder="How can I help with HR tasks?"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
