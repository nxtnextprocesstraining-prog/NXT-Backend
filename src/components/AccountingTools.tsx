
import React, { useState, useRef, useEffect } from 'react';
import { 
  Calculator as CalculatorIcon, 
  FileSpreadsheet, 
  Receipt, 
  TrendingUp, 
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Trash2,
  Eye,
  Download,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Upload,
  FileText,
  Printer,
  Archive,
  Library,
  MessageSquare,
  DollarSign,
  XCircle,
  Clock,
  X,
  Minus,
  Hash,
  Percent,
  Divide,
  Equal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import FileViewer from './FileViewer.tsx';
import DepartmentAssistant from './DepartmentAssistant.tsx';
import { LibraryFile, ArchiveItem, Department } from '../types';

interface Transaction {
  id: string;
  desc: string;
  date: string;
  amount: number;
  type: 'income' | 'expense';
  category: 'DEBT' | 'EXPENSE' | 'REVENUE' | 'SERVICE';
}

interface Service {
  id: string;
  name: string;
  price: number;
}

interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

interface Invoice {
  id: string;
  customerName: string;
  date: string;
  items: InvoiceItem[];
  total: number;
  status: 'PAID' | 'PENDING';
}

interface Props {
  library: LibraryFile[];
  onUpdateLibrary: (files: LibraryFile[]) => void;
  archive: ArchiveItem[];
  onUpdateArchive: (items: ArchiveItem[]) => void;
}

// Simple Calculator Component
const ScientificCalculator = () => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');

  const handleNumber = (num: string) => {
    setDisplay(prev => prev === '0' ? num : prev + num);
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const calculate = () => {
    try {
      // Basic eval for demo purposes
      const result = eval(equation + display);
      setDisplay(result.toString());
      setEquation('');
    } catch (e) {
      setDisplay('Error');
    }
  };

  const clear = () => {
    setDisplay('0');
    setEquation('');
  };

  return (
    <div className="bg-slate-900 p-6 rounded-[2rem] text-white shadow-2xl">
      <div className="mb-4 text-right">
        <p className="text-[10px] text-slate-500 font-bold h-4">{equation}</p>
        <p className="text-3xl font-black truncate">{display}</p>
      </div>
      <div className="grid grid-cols-4 gap-2">
        <button onClick={clear} className="p-3 bg-slate-800 rounded-xl font-bold text-rose-400 hover:bg-slate-700 transition-all">C</button>
        <button onClick={() => handleOperator('/')} className="p-3 bg-slate-800 rounded-xl font-bold text-blue-400 hover:bg-slate-700 transition-all">/</button>
        <button onClick={() => handleOperator('*')} className="p-3 bg-slate-800 rounded-xl font-bold text-blue-400 hover:bg-slate-700 transition-all">*</button>
        <button onClick={() => handleOperator('-')} className="p-3 bg-slate-800 rounded-xl font-bold text-blue-400 hover:bg-slate-700 transition-all">-</button>
        
        {[7, 8, 9].map(n => <button key={n} onClick={() => handleNumber(n.toString())} className="p-3 bg-slate-800/50 rounded-xl font-bold hover:bg-slate-700 transition-all">{n}</button>)}
        <button onClick={() => handleOperator('+')} className="p-3 bg-slate-800 rounded-xl font-bold text-blue-400 hover:bg-slate-700 transition-all">+</button>
        
        {[4, 5, 6].map(n => <button key={n} onClick={() => handleNumber(n.toString())} className="p-3 bg-slate-800/50 rounded-xl font-bold hover:bg-slate-700 transition-all">{n}</button>)}
        <button onClick={calculate} className="row-span-2 p-3 bg-blue-600 rounded-xl font-bold hover:bg-blue-700 transition-all">=</button>
        
        {[1, 2, 3].map(n => <button key={n} onClick={() => handleNumber(n.toString())} className="p-3 bg-slate-800/50 rounded-xl font-bold hover:bg-slate-700 transition-all">{n}</button>)}
        
        <button onClick={() => handleNumber('0')} className="col-span-2 p-3 bg-slate-800/50 rounded-xl font-bold hover:bg-slate-700 transition-all">0</button>
        <button onClick={() => handleNumber('.')} className="p-3 bg-slate-800/50 rounded-xl font-bold hover:bg-slate-700 transition-all">.</button>
      </div>
    </div>
  );
};

export default function AccountingTools({ library, onUpdateLibrary, archive, onUpdateArchive }: Props) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'services' | 'invoices' | 'archive' | 'salaries'>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: '1', desc: 'Tuition Fee - Student #1029', date: '2024-03-05', amount: 1200, type: 'income', category: 'REVENUE' },
    { id: '2', desc: 'Office Supplies - Amazon', date: '2024-03-04', amount: 150, type: 'expense', category: 'EXPENSE' },
    { id: '3', desc: 'Vendor Debt - ABC Logistics', date: '2024-03-01', amount: 3000, type: 'expense', category: 'DEBT' },
  ]);
  const [services, setServices] = useState<Service[]>([
    { id: '1', name: 'General English Course', price: 500 },
    { id: '2', name: 'Supply Chain Certification', price: 1200 },
  ]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [employeeSalaries, setEmployeeSalaries] = useState<{ code: string, salary: number, date: string }[]>([]);
  const [newSalary, setNewSalary] = useState({ code: '', salary: 0 });
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [viewingFile, setViewingFile] = useState<{ name: string, url: string, type: string, content?: string } | null>(null);
  const [showAssistant, setShowAssistant] = useState(true);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [showAddInvoice, setShowAddInvoice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New Transaction Form State
  const [newT, setNewT] = useState({
    desc: '',
    amount: 0,
    type: 'income' as 'income' | 'expense',
    category: 'REVENUE' as any
  });

  // New Invoice Form State
  const [newInv, setNewInv] = useState({
    customerName: '',
    items: [] as InvoiceItem[]
  });

  // Stats
  const totalRevenue = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense' && t.category !== 'DEBT').reduce((acc, t) => acc + t.amount, 0);
  const totalDebts = transactions.filter(t => t.category === 'DEBT').reduce((acc, t) => acc + t.amount, 0);
  const netProfit = totalRevenue - totalExpenses;

  const generateNXTCode = () => `ACC-${Math.floor(Math.random() * 9000 + 1000)}`;

  const handleAddTransaction = () => {
    if (!newT.desc || newT.amount <= 0) return;
    const t: Transaction = {
      ...newT,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split('T')[0]
    };
    setTransactions([t, ...transactions]);
    setShowAddTransaction(false);
    setNewT({ desc: '', amount: 0, type: 'income', category: 'REVENUE' });
  };

  const handleAddInvoice = () => {
    if (!newInv.customerName || newInv.items.length === 0) return;
    const total = newInv.items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const inv: Invoice = {
      id: `INV-${Math.floor(Math.random() * 9000 + 1000)}`,
      customerName: newInv.customerName,
      date: new Date().toISOString().split('T')[0],
      items: newInv.items,
      total,
      status: 'PENDING'
    };
    setInvoices([inv, ...invoices]);
    
    // Also add to transactions as revenue
    const t: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      desc: `Invoice ${inv.id} - ${inv.customerName}`,
      date: inv.date,
      amount: total,
      type: 'income',
      category: 'REVENUE'
    };
    setTransactions([t, ...transactions]);
    
    setShowAddInvoice(false);
    setNewInv({ customerName: '', items: [] });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    alert(`Processing ${file.name}... Transactions imported.`);
    const mockT: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      desc: `Imported from ${file.name}`,
      date: new Date().toISOString().split('T')[0],
      amount: 5000,
      type: 'income',
      category: 'REVENUE'
    };
    setTransactions([mockT, ...transactions]);
  };

  const handleSaveToLibrary = () => {
    const id = Math.random().toString(36).substr(2, 9);
    const code = generateNXTCode();
    const content = JSON.stringify({ transactions, invoices, services }, null, 2);
    const newFile: LibraryFile = {
      id,
      code,
      title: `Full Financial Report ${new Date().getFullYear()}`,
      department: 'ACCOUNTING',
      type: 'application/json',
      content,
      date: new Date().toISOString()
    };
    onUpdateLibrary([newFile, ...library]);
    alert('Financial report saved to library.');
  };

  const handleSaveToArchive = () => {
    const id = Math.random().toString(36).substr(2, 9);
    const code = generateNXTCode();
    const content = JSON.stringify({ transactions, invoices }, null, 2);
    const newItem: ArchiveItem = {
      id,
      code,
      title: `Accounting Record ${new Date().toLocaleDateString()}`,
      content,
      date: new Date().toISOString()
    };
    onUpdateArchive([newItem, ...archive]);
    alert('Record saved to archive.');
  };

  const handleAddSalary = () => {
    if (!newSalary.code || newSalary.salary <= 0) return;
    setEmployeeSalaries([...employeeSalaries, { ...newSalary, date: new Date().toISOString() }]);
    setNewSalary({ code: '', salary: 0 });
  };

  const handleExportSalaries = () => {
    if (employeeSalaries.length === 0) return;
    const headers = ['Employee Code', 'Salary', 'Date'];
    const rows = employeeSalaries.map(s => [s.code, s.salary.toString(), new Date(s.date).toLocaleDateString()]);
    const csvContent = [headers, ...rows].map(e => e.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `payroll_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calendar Logic
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Accounting Portal</h2>
          <p className="text-slate-500 font-medium">Financial management, invoicing, and reporting</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-50 transition-all"
          >
            <Upload size={16} /> Import Excel
          </button>
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".csv, .xlsx, .xls" />
          <button 
            onClick={handleSaveToLibrary}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
          >
            <Library size={16} /> Save to Library
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
          { id: 'transactions', label: 'Transactions', icon: Receipt },
          { id: 'invoices', label: 'Invoices', icon: Printer },
          { id: 'salaries', label: 'Salaries', icon: DollarSign },
          { id: 'services', label: 'Services', icon: Wallet },
          { id: 'archive', label: 'Archive', icon: Archive },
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
        {activeTab === 'dashboard' && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { label: 'Total Expenses', value: `$${totalExpenses.toLocaleString()}`, color: 'text-rose-600', bg: 'bg-rose-50' },
                { label: 'Total Debts', value: `$${totalDebts.toLocaleString()}`, color: 'text-orange-600', bg: 'bg-orange-50' },
                { label: 'Net Profit', value: `$${netProfit.toLocaleString()}`, color: 'text-blue-600', bg: 'bg-blue-50' },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{stat.label}</p>
                  <h3 className={`text-3xl font-black ${stat.color}`}>{stat.value}</h3>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Calendar */}
              <div className="lg:col-span-8 bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                      <CalendarIcon size={20} />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900">Financial Calendar</h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{format(currentMonth, 'MMMM yyyy')}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors">
                      <ChevronLeft size={20} />
                    </button>
                    <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors">
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-7 mb-4">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                      <div key={d} className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">{d}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-2">
                    {calendarDays.map((day, i) => {
                      const dayTransactions = transactions.filter(t => isSameDay(new Date(t.date), day));
                      return (
                        <div 
                          key={i} 
                          className={`min-h-[80px] p-2 rounded-2xl border transition-all ${
                            !isSameMonth(day, monthStart) ? 'bg-slate-50/50 border-transparent opacity-30' : 
                            isSameDay(day, new Date()) ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-100' : 
                            'bg-white border-slate-100 hover:border-blue-100'
                          }`}
                        >
                          <span className={`text-xs font-black ${isSameDay(day, new Date()) ? 'text-blue-600' : 'text-slate-400'}`}>
                            {format(day, 'd')}
                          </span>
                          <div className="mt-1 space-y-1">
                            {dayTransactions.map(t => (
                              <div key={t.id} className={`text-[8px] font-bold px-1.5 py-0.5 rounded-md truncate ${t.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                {t.type === 'income' ? '+' : '-'}${t.amount}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Calculator */}
              <div className="lg:col-span-4 space-y-8">
                <ScientificCalculator />
                <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                  <h3 className="font-black text-slate-900 mb-4 flex items-center gap-2">
                    <TrendingUp size={18} className="text-blue-600" />
                    Quick Summary
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-400 uppercase">Total Debt</span>
                      <span className="font-black text-orange-600">${totalDebts.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-400 uppercase">Pending Invoices</span>
                      <span className="font-black text-blue-600">{invoices.filter(i => i.status === 'PENDING').length}</span>
                    </div>
                    <div className="pt-4 border-t border-slate-100">
                      <button 
                        onClick={() => setActiveTab('invoices')}
                        className="w-full py-2 bg-slate-50 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
                      >
                        View All Invoices
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'transactions' && (
          <motion.div 
            key="transactions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-black text-slate-900">Transaction History</h3>
              <button 
                onClick={() => setShowAddTransaction(true)}
                className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2"
              >
                <Plus size={14} /> Add Transaction
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <th className="px-6 py-4">Description</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">{t.desc}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{t.date}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${
                          t.category === 'DEBT' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600'
                        }`}>{t.category}</span>
                      </td>
                      <td className={`px-6 py-4 font-black ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setTransactions(transactions.filter(x => x.id !== t.id))}
                            className="p-1.5 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'invoices' && (
          <motion.div 
            key="invoices"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-900">Invoices</h3>
              <button 
                onClick={() => setShowAddInvoice(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2"
              >
                <Plus size={14} /> Create Invoice
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {invoices.map(inv => (
                <div key={inv.id} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                      <FileText size={20} />
                    </div>
                    <span className={`px-2 py-1 rounded text-[8px] font-black uppercase ${inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                      {inv.status}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900">{inv.customerName}</h4>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{inv.id} • {inv.date}</p>
                  </div>
                  <div className="space-y-1">
                    {inv.items.map(item => (
                      <div key={item.id} className="flex justify-between text-[10px] font-bold text-slate-500">
                        <span>{item.name} x{item.quantity}</span>
                        <span>${(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                    <p className="text-lg font-black text-slate-900">${inv.total.toLocaleString()}</p>
                    <div className="flex gap-2">
                      <button className="p-2 text-slate-400 hover:text-blue-600"><Printer size={16} /></button>
                      <button 
                        onClick={() => setInvoices(invoices.filter(x => x.id !== inv.id))}
                        className="p-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {invoices.length === 0 && (
                <div className="col-span-full p-12 text-center text-slate-400 italic bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                  No invoices created yet
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'salaries' && (
          <motion.div 
            key="salaries"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <h3 className="font-black text-slate-900">Employee Payroll & Salaries</h3>
                <button 
                  onClick={handleExportSalaries}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
                >
                  <Download size={14} /> Export Payroll (CSV)
                </button>
              </div>
              
              <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Add Salary Form */}
                <div className="space-y-6">
                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                    <h4 className="font-black text-slate-900 mb-4 flex items-center gap-2">
                      <Plus size={18} className="text-emerald-600" />
                      Add Employee Salary
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Employee Code</label>
                        <input 
                          type="text" 
                          placeholder="e.g. EMP-001"
                          value={newSalary.code}
                          onChange={e => setNewSalary({...newSalary, code: e.target.value})}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-emerald-100" 
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Salary Amount ($)</label>
                        <input 
                          type="number" 
                          placeholder="0.00"
                          value={newSalary.salary || ''}
                          onChange={e => setNewSalary({...newSalary, salary: parseFloat(e.target.value) || 0})}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-emerald-100" 
                        />
                      </div>
                      <button 
                        onClick={handleAddSalary}
                        className="w-full py-3 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-lg"
                      >
                        Add to Payroll List
                      </button>
                    </div>
                  </div>

                  <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                        <DollarSign size={20} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Total Payroll</p>
                        <p className="text-2xl font-black text-slate-900">
                          ${employeeSalaries.reduce((acc, s) => acc + s.salary, 0).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-[10px] text-blue-600/60 font-bold">Total for {employeeSalaries.length} employees</p>
                  </div>
                </div>

                {/* Salary List */}
                <div className="lg:col-span-2">
                  <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          <th className="px-6 py-4">Employee Code</th>
                          <th className="px-6 py-4">Salary</th>
                          <th className="px-6 py-4">Entry Date</th>
                          <th className="px-6 py-4">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {employeeSalaries.map((s, i) => (
                          <tr key={i} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                              <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded font-mono text-xs font-bold">{s.code}</span>
                            </td>
                            <td className="px-6 py-4 font-black text-emerald-600">${s.salary.toLocaleString()}</td>
                            <td className="px-6 py-4 text-xs text-slate-500">{new Date(s.date).toLocaleDateString()}</td>
                            <td className="px-6 py-4">
                              <button 
                                onClick={() => setEmployeeSalaries(employeeSalaries.filter((_, idx) => idx !== i))}
                                className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition-colors"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {employeeSalaries.length === 0 && (
                          <tr>
                            <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">
                              No salary entries added yet. Use the form to start building the payroll.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
        {activeTab === 'services' && (
          <motion.div 
            key="services"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm border-dashed flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                <Plus size={32} />
              </div>
              <div>
                <h4 className="font-black text-slate-900">Add New Service</h4>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Define pricing and details</p>
              </div>
              <button 
                onClick={() => {
                  const name = prompt('Service Name:');
                  const price = parseInt(prompt('Price:') || '0');
                  if(name && price) setServices([...services, { id: Math.random().toString(36).substr(2, 9), name, price }]);
                }}
                className="bg-slate-900 text-white px-6 py-2 rounded-xl text-xs font-bold"
              >
                Create Service
              </button>
            </div>
            {services.map(s => (
              <div key={s.id} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:border-blue-200 transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                    <Wallet size={24} />
                  </div>
                  <button 
                    onClick={() => setServices(services.filter(x => x.id !== s.id))}
                    className="text-rose-500 hover:bg-rose-50 p-2 rounded-xl transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <h4 className="font-black text-slate-900 text-lg">{s.name}</h4>
                <p className="text-3xl font-black text-blue-600 mt-2">${s.price.toLocaleString()}</p>
                <div className="mt-6 pt-6 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Service</span>
                  <button className="text-xs font-bold text-blue-600 hover:underline">Edit Details</button>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {activeTab === 'archive' && (
          <motion.div 
            key="archive"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-2 font-black text-slate-900">
                <Archive size={20} className="text-orange-500" />
                Accounting Archive
              </div>
              <button onClick={handleSaveToArchive} className="bg-orange-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
                <Plus size={14} /> Archive Current State
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {archive.length === 0 && <div className="p-12 text-center text-slate-400 text-sm italic">Archive is empty</div>}
              {archive.map(item => (
                <div key={item.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-all">
                  <div className="flex items-center gap-4">
                    <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-lg font-mono text-xs font-bold">{item.code}</span>
                    <div>
                      <p className="font-bold text-slate-900">{item.title}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(item.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setViewingFile({ name: item.title, url: '', type: 'text/plain', content: item.content })} className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Eye size={18} /></button>
                    <button 
                      onClick={() => {
                        if (confirm('Delete this item?')) onUpdateArchive(archive.filter(a => a.id !== item.id));
                      }} 
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {showAddTransaction && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAddTransaction(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-8">
              <h3 className="text-xl font-black text-slate-900 mb-6">Add Transaction</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Description</label>
                  <input type="text" value={newT.desc} onChange={e => setNewT({...newT, desc: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Amount ($)</label>
                    <input type="number" value={newT.amount} onChange={e => setNewT({...newT, amount: parseInt(e.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Type</label>
                    <select value={newT.type} onChange={e => setNewT({...newT, type: e.target.value as any})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100">
                      <option value="income">Income</option>
                      <option value="expense">Expense</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Category</label>
                  <select value={newT.category} onChange={e => setNewT({...newT, category: e.target.value as any})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100">
                    <option value="REVENUE">Revenue</option>
                    <option value="EXPENSE">Expense</option>
                    <option value="DEBT">Debt / Credit</option>
                    <option value="SERVICE">Service</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-4">
                  <button onClick={() => setShowAddTransaction(false)} className="flex-1 py-3 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 transition-all">Cancel</button>
                  <button onClick={handleAddTransaction} className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all">Save Transaction</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Invoice Modal */}
      <AnimatePresence>
        {showAddInvoice && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAddInvoice(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl p-8">
              <h3 className="text-xl font-black text-slate-900 mb-6">Create New Invoice</h3>
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Customer Name</label>
                  <input type="text" value={newInv.customerName} onChange={e => setNewInv({...newInv, customerName: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-blue-100" />
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Items</label>
                    <button 
                      onClick={() => {
                        const s = services[0];
                        setNewInv({...newInv, items: [...newInv.items, { id: Math.random().toString(36).substr(2, 9), name: s.name, quantity: 1, price: s.price }]});
                      }}
                      className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline"
                    >
                      <Plus size={14} /> Add Item
                    </button>
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {newInv.items.map((item, idx) => (
                      <div key={item.id} className="flex gap-2 items-center">
                        <select 
                          value={item.name} 
                          onChange={e => {
                            const s = services.find(x => x.name === e.target.value);
                            if(s) {
                              const updated = [...newInv.items];
                              updated[idx] = {...item, name: s.name, price: s.price};
                              setNewInv({...newInv, items: updated});
                            }
                          }}
                          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
                        >
                          {services.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                        </select>
                        <input type="number" value={item.quantity} onChange={e => {
                          const updated = [...newInv.items];
                          updated[idx].quantity = parseInt(e.target.value) || 1;
                          setNewInv({...newInv, items: updated});
                        }} className="w-16 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none" />
                        <button onClick={() => setNewInv({...newInv, items: newInv.items.filter((_, i) => i !== idx)})} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"><Trash2 size={14} /></button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                  <div className="text-sm font-black text-slate-900">
                    Total: ${newInv.items.reduce((acc, i) => acc + (i.price * i.quantity), 0).toLocaleString()}
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setShowAddInvoice(false)} className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 transition-all">Cancel</button>
                    <button onClick={handleAddInvoice} className="px-8 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">Generate Invoice</button>
                  </div>
                </div>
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
          Accounting AI Assistant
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
              department="Accounting" 
              context="Financial reporting, tax calculations, budgeting, and accounting principles."
              placeholder="How do I calculate the depreciation of assets?"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <FileViewer 
        file={viewingFile} 
        onClose={() => setViewingFile(null)} 
      />
    </div>
  );
}
