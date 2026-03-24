
import React, { useState, useEffect } from 'react';
import { Clock as ClockIcon, Save, Archive, Library, FileText, Table, Plus, Download, Trash2, AlertCircle, CheckCircle2, PlayCircle, XCircle, Send, Eye, Globe, FileStack, AlignCenter, AlignLeft, AlignRight, Type, Languages, Eraser, Columns, MessageSquare, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ArchiveItem, Project, DailyAchievement, ReportLine, AppNotification, LibraryFile } from '../types';
import FileViewer from './FileViewer.tsx';
import DepartmentAssistant from './DepartmentAssistant.tsx';

interface Props {
  companyLibrary: LibraryFile[];
  onUpdateLibrary: (files: LibraryFile[]) => void;
  notifications: AppNotification[];
  onSendNotification: (notif: AppNotification) => void;
  archive: ArchiveItem[];
  onUpdateArchive: (items: ArchiveItem[]) => void;
}

export default function PlanningPortal({ companyLibrary, onUpdateLibrary, notifications, onSendNotification, archive, onUpdateArchive }: Props) {
  const [time, setTime] = useState(new Date());
  const [notes, setNotes] = useState('');
  
  // Report State (Line by Line)
  const [reportLines, setReportLines] = useState<ReportLine[]>([
    { id: '1', text: '', fontSize: 18, align: 'left', dir: 'ltr' }
  ]);
  const [activeLineId, setActiveLineId] = useState<string>('1');
  
  const [excelContent, setExcelContent] = useState<string[][]>([['', '', '', ''], ['', '', '', ''], ['', '', '', '']]);
  
  const [deptLibrary, setDeptLibrary] = useState<Project[]>([]);
  const [achievements, setAchievements] = useState<DailyAchievement[]>([]);
  
  const [viewingFile, setViewingFile] = useState<{ name: string, url: string, type: string, content?: string } | null>(null);
  const [showSaveModal, setShowSaveModal] = useState<{ type: 'word' | 'excel', content: any } | null>(null);
  const [showAssistant, setShowAssistant] = useState(true);
  
  // Project Execution State
  const [execCode, setExecCode] = useState('');
  const [execEmployee, setExecEmployee] = useState('');
  const [execHours, setExecHours] = useState(0);
  const [execBudget, setExecBudget] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const generateNXTCode = () => `NXT-${Math.floor(Math.random() * 9000 + 1000)}`;

  const handleSaveReport = (destination: 'archive' | 'library' | 'company') => {
    const fullText = reportLines.map(l => l.text).join('\n');
    const title = `Planning Report ${new Date().toLocaleDateString()}`;
    
    if (destination === 'archive') {
      const newItem: ArchiveItem = {
        id: Math.random().toString(36).substr(2, 9),
        code: generateNXTCode(),
        title,
        content: fullText,
        date: new Date().toISOString()
      };
      onUpdateArchive([newItem, ...archive]);
    } else if (destination === 'library') {
      const newProj: Project = {
        id: Math.random().toString(36).substr(2, 9),
        code: generateNXTCode(),
        title,
        priority: 'NORMAL',
        status: 'PENDING',
        date: new Date().toISOString()
      };
      setDeptLibrary([newProj, ...deptLibrary]);
    } else if (destination === 'company') {
      const newNotif: AppNotification = {
        id: Math.random().toString(36).substr(2, 9),
        from: 'Planning Manager',
        to: 'Admission Officer',
        department: 'PLANNING',
        type: 'APPROVAL_REQUEST',
        status: 'PENDING',
        title,
        content: fullText,
        date: new Date().toISOString()
      };
      onSendNotification(newNotif);
    }
    setReportLines([{ id: '1', text: '', fontSize: 18, align: 'left', dir: 'ltr' }]);
    setActiveLineId('1');
    setShowSaveModal(null);
  };

  const updateLine = (id: string, updates: Partial<ReportLine>) => {
    setReportLines(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
  };

  const addLine = (afterId: string) => {
    const index = reportLines.findIndex(l => l.id === afterId);
    const newLine: ReportLine = {
      id: Math.random().toString(36).substr(2, 9),
      text: '',
      fontSize: 18,
      align: 'left',
      dir: 'ltr'
    };
    const newLines = [...reportLines];
    newLines.splice(index + 1, 0, newLine);
    setReportLines(newLines);
    setActiveLineId(newLine.id);
  };

  const removeLine = (id: string) => {
    if (reportLines.length === 1) return;
    const index = reportLines.findIndex(l => l.id === id);
    setReportLines(prev => prev.filter(l => l.id !== id));
    if (activeLineId === id) {
      setActiveLineId(reportLines[index === 0 ? 1 : index - 1].id);
    }
  };

  const addToAchievements = () => {
    const proj = deptLibrary.find(p => p.code === execCode);
    const newAchievement: DailyAchievement = {
      id: Math.random().toString(36).substr(2, 9),
      projectCode: execCode,
      employeeName: execEmployee,
      hours: execHours,
      budget: execBudget,
      priority: proj?.priority || 'NORMAL',
      date: new Date().toISOString()
    };
    setAchievements([newAchievement, ...achievements]);
    setExecCode('');
    setExecEmployee('');
    setExecHours(0);
    setExecBudget(0);
  };

  const downloadExcel = () => {
    const headers = "Code,Title,Priority,Status,Date\n";
    const rows = deptLibrary.map(p => `${p.code},${p.title},${p.priority},${p.status},${p.date}`).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nxt_library_stats.csv';
    a.click();
  };

  const exportAllFormats = () => {
    // Simulate exporting in multiple formats
    const formats = ['CSV', 'JSON', 'TXT'];
    formats.forEach(format => {
      let content = "";
      let type = "text/plain";
      if (format === 'JSON') {
        content = JSON.stringify(deptLibrary, null, 2);
        type = "application/json";
      } else if (format === 'CSV') {
        content = "Code,Title,Priority,Status,Date\n" + deptLibrary.map(p => `${p.code},${p.title},${p.priority},${p.status},${p.date}`).join("\n");
        type = "text/csv";
      } else {
        content = deptLibrary.map(p => `[${p.code}] ${p.title} - ${p.status}`).join("\n");
      }
      
      const blob = new Blob([content], { type });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nxt_library_export.${format.toLowerCase()}`;
      a.click();
    });
  };

  const stats = {
    total: deptLibrary.length,
    pending: deptLibrary.filter(p => p.status === 'PENDING').length,
    cancelled: deptLibrary.filter(p => p.status === 'CANCELLED').length,
    inProgress: deptLibrary.filter(p => p.status === 'IN_PROGRESS').length
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Header with Clock */}
      <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Planning Dashboard</h2>
          <p className="text-slate-500 font-medium">Strategic Command Center</p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-2 text-blue-600 font-black text-2xl">
            <ClockIcon size={28} />
            {time.toLocaleTimeString()}
          </div>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">{time.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Notepad & Editor */}
        <div className="lg:col-span-2 space-y-8">
          {/* Word Editor */}
          <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-wrap gap-4 justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 font-bold text-slate-700 mr-4">
                  <FileText size={18} className="text-blue-600" />
                  Report Writer
                </div>
                
                {/* Formatting Toolbar (Applies to Active Line) */}
                <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 gap-1">
                  <button 
                    onClick={() => {
                      const line = reportLines.find(l => l.id === activeLineId);
                      if (line) updateLine(activeLineId, { fontSize: Math.min(line.fontSize + 2, 40) });
                    }}
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600" title="Increase Font"
                  >
                    <Type size={14} className="scale-110" />
                  </button>
                  <button 
                    onClick={() => {
                      const line = reportLines.find(l => l.id === activeLineId);
                      if (line) updateLine(activeLineId, { fontSize: Math.max(line.fontSize - 2, 12) });
                    }}
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600" title="Decrease Font"
                  >
                    <Type size={14} className="scale-90" />
                  </button>
                  <div className="w-px h-4 bg-slate-200 mx-1" />
                  <button 
                    onClick={() => updateLine(activeLineId, { align: 'left' })}
                    className={`p-1.5 rounded-lg ${reportLines.find(l => l.id === activeLineId)?.align === 'left' ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-100 text-slate-600'}`}
                  >
                    <AlignLeft size={14} />
                  </button>
                  <button 
                    onClick={() => updateLine(activeLineId, { align: 'center' })}
                    className={`p-1.5 rounded-lg ${reportLines.find(l => l.id === activeLineId)?.align === 'center' ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-100 text-slate-600'}`}
                  >
                    <AlignCenter size={14} />
                  </button>
                  <button 
                    onClick={() => updateLine(activeLineId, { align: 'right' })}
                    className={`p-1.5 rounded-lg ${reportLines.find(l => l.id === activeLineId)?.align === 'right' ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-100 text-slate-600'}`}
                  >
                    <AlignRight size={14} />
                  </button>
                  <div className="w-px h-4 bg-slate-200 mx-1" />
                  <button 
                    onClick={() => {
                      const line = reportLines.find(l => l.id === activeLineId);
                      if (line) updateLine(activeLineId, { dir: line.dir === 'ltr' ? 'rtl' : 'ltr' });
                    }}
                    className={`p-1.5 rounded-lg flex items-center gap-1 text-[10px] font-bold ${reportLines.find(l => l.id === activeLineId)?.dir === 'rtl' ? 'bg-orange-50 text-orange-600' : 'hover:bg-slate-100 text-slate-600'}`}
                  >
                    <Languages size={14} />
                    {reportLines.find(l => l.id === activeLineId)?.dir === 'rtl' ? 'AR' : 'EN'}
                  </button>
                </div>
              </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      const fullText = reportLines.map(l => l.text).join('\n');
                      setViewingFile({ name: 'Report Preview', url: '', type: 'text/plain', content: fullText });
                    }}
                    className="bg-slate-100 text-slate-600 px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-200 transition-all"
                  >
                    <Eye size={14} /> Preview
                  </button>
                  <button 
                    onClick={() => handleSaveReport('company')}
                    className="bg-emerald-600 text-white px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-emerald-700 transition-all"
                  >
                    <Send size={14} /> Send for Approval
                  </button>
                  <button 
                    onClick={() => setShowSaveModal({ type: 'word', content: reportLines })}
                    className="bg-blue-600 text-white px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-blue-700 transition-all"
                  >
                    <Save size={14} /> Save Report
                  </button>
                </div>
            </div>
            
            {/* Line-by-Line Editor */}
            <div className="w-full h-80 p-8 overflow-y-auto bg-slate-50/30 space-y-1">
              {reportLines.map((line) => (
                <div key={line.id} className="group relative flex items-center gap-2">
                  <input 
                    className={`flex-1 p-2 outline-none bg-transparent transition-all border-b border-transparent focus:border-blue-200 focus:bg-white rounded-lg`}
                    style={{ 
                      fontSize: `${line.fontSize}px`, 
                      textAlign: line.align,
                      direction: line.dir,
                      fontWeight: activeLineId === line.id ? '500' : '400'
                    }}
                    value={line.text}
                    onFocus={() => setActiveLineId(line.id)}
                    onChange={(e) => updateLine(line.id, { text: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addLine(line.id);
                      } else if (e.key === 'Backspace' && line.text === '' && reportLines.length > 1) {
                        e.preventDefault();
                        removeLine(line.id);
                      }
                    }}
                    placeholder={line.dir === 'rtl' ? "اكتب هنا..." : "Type here..."}
                  />
                  <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                    <button onClick={() => addLine(line.id)} className="p-1 text-slate-400 hover:text-blue-500"><Plus size={14} /></button>
                    <button onClick={() => removeLine(line.id)} className="p-1 text-slate-400 hover:text-red-500"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Excel Space */}
          <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-wrap gap-4 justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 font-bold text-slate-700 mr-4">
                  <Table size={18} className="text-emerald-600" />
                  Planning Sheet
                </div>
                
                {/* Excel Controls */}
                <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 gap-1">
                  <button 
                    onClick={() => setExcelContent([...excelContent, Array(excelContent[0].length).fill('')])}
                    className="p-1.5 hover:bg-emerald-50 text-emerald-600 rounded-lg flex items-center gap-1 text-[10px] font-bold"
                  >
                    <Plus size={14} /> Row
                  </button>
                  <button 
                    onClick={() => setExcelContent(excelContent.map(row => [...row, '']))}
                    className="p-1.5 hover:bg-emerald-50 text-emerald-600 rounded-lg flex items-center gap-1 text-[10px] font-bold"
                  >
                    <Columns size={14} /> Col
                  </button>
                  <div className="w-px h-4 bg-slate-200 mx-1" />
                  <button 
                    onClick={() => setExcelContent([['', '', '', ''], ['', '', '', '']])}
                    className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg flex items-center gap-1 text-[10px] font-bold"
                  >
                    <Eraser size={14} /> Clear
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => setShowSaveModal({ type: 'excel', content: excelContent })}
                  className="bg-emerald-600 text-white px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-emerald-700 transition-all"
                >
                  <Save size={14} /> Save Sheet
                </button>
              </div>
            </div>
            <div className="p-4 overflow-x-auto">
              <table className="w-full border-collapse border border-slate-200">
                <tbody>
                  {excelContent.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="border border-slate-200 p-0 min-w-[120px]">
                          <input 
                            className="w-full p-2 outline-none focus:bg-emerald-50 text-sm transition-colors"
                            value={cell}
                            onChange={(e) => {
                              const newGrid = [...excelContent];
                              newGrid[ri][ci] = e.target.value;
                              setExcelContent(newGrid);
                            }}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Notepad & Stats */}
        <div className="space-y-8">
          {/* Notepad */}
          <div className="bg-amber-50 rounded-[2rem] border border-amber-200 shadow-sm p-6">
            <h3 className="font-black text-amber-900 mb-4 flex items-center gap-2 uppercase tracking-tighter">
              <Plus size={18} /> Instant Ideas & Tasks
            </h3>
            <textarea 
              className="w-full h-48 bg-transparent border-none outline-none text-amber-900 font-medium placeholder:text-amber-300"
              placeholder="Write your quick thoughts here..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Encouraging Stats */}
          <div className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 blur-3xl rounded-full"></div>
            <h3 className="font-black text-lg mb-6 flex items-center gap-2">
              <TrendingUp size={20} className="text-blue-400" />
              Project Pulse
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                <p className="text-3xl font-black text-blue-400">{stats.total}</p>
                <p className="text-[10px] uppercase font-bold text-slate-400">Total Projects</p>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                <p className="text-3xl font-black text-orange-400">{stats.pending}</p>
                <p className="text-[10px] uppercase font-bold text-slate-400">Waiting</p>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                <p className="text-3xl font-black text-red-400">{stats.cancelled}</p>
                <p className="text-[10px] uppercase font-bold text-slate-400">Cancelled</p>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                <p className="text-3xl font-black text-emerald-400">{stats.inProgress}</p>
                <p className="text-[10px] uppercase font-bold text-slate-400">In Progress</p>
              </div>
            </div>
          </div>

          {/* Integrated AI Assistant Card */}
          <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[450px]">
            <div className="p-4 border-b border-slate-100 bg-blue-50 flex justify-between items-center">
              <div className="flex items-center gap-2 font-black text-blue-900">
                <Sparkles size={18} className="text-blue-600" />
                Planning AI Expert
              </div>
              <div className="bg-blue-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase">Online</div>
            </div>
            <div className="flex-1 overflow-hidden">
              <DepartmentAssistant 
                department="Planning" 
                context="Strategic planning, project management, resource allocation, and daily achievements for NXT Training. The assistant supports all languages including Arabic, English, and others, and automatically detects the user's language."
                placeholder="Ask me to help with your report or plan..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Project Execution Area */}
      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8">
        <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
          <PlayCircle className="text-blue-600" />
          Project Execution & Assignment
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase">File Code</label>
            <input 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="nxt-0000"
              value={execCode}
              onChange={(e) => setExecCode(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase">Employee Name</label>
            <input 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Name"
              value={execEmployee}
              onChange={(e) => setExecEmployee(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase">Hours Needed</label>
            <input 
              type="number"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              value={execHours}
              onChange={(e) => setExecHours(Number(e.target.value))}
            />
          </div>
          <button 
            onClick={addToAchievements}
            className="bg-slate-900 text-white py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
          >
            <Plus size={18} /> Add to Achievement
          </button>
        </div>
      </div>

      {/* Daily Achievement List */}
      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-black text-slate-900">Daily Achievement Log</h3>
          <button className="text-blue-600 text-xs font-bold flex items-center gap-1">
            <Download size={14} /> Download Log
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-black">
              <tr>
                <th className="px-6 py-4">Project Code</th>
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Hours</th>
                <th className="px-6 py-4">Budget</th>
                <th className="px-6 py-4">Priority</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {achievements.map(a => (
                <tr key={a.id}>
                  <td className="px-6 py-4 font-mono font-bold text-blue-600">{a.projectCode}</td>
                  <td className="px-6 py-4 font-bold">{a.employeeName}</td>
                  <td className="px-6 py-4">{a.hours}h</td>
                  <td className="px-6 py-4 font-bold text-emerald-600">${a.budget}</td>
                  <td className="px-6 py-4">
                    <span className="bg-slate-100 px-2 py-1 rounded text-[10px] font-bold">{a.priority}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-400">{new Date(a.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Archive & Library Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Archive */}
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <div className="flex items-center gap-2 font-black text-slate-900">
              <Archive size={20} className="text-orange-500" />
              Ideas Archive
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {archive.length === 0 && <div className="p-8 text-center text-slate-400 text-xs italic">Archive is empty</div>}
            {archive.map(item => (
              <div key={item.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded font-mono text-xs font-bold">{item.code}</span>
                  <span className="font-bold text-sm">{item.title}</span>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setViewingFile({ name: item.title, url: '', type: 'text/plain', content: item.content })}
                    className="p-1.5 text-slate-400 hover:text-blue-500"
                  >
                    <Eye size={14} />
                  </button>
                  <button 
                    onClick={() => {
                      const newProj: Project = {
                        id: Math.random().toString(36).substr(2, 9),
                        code: generateNXTCode(),
                        title: item.title,
                        priority: 'NORMAL',
                        status: 'PENDING',
                        date: new Date().toISOString()
                      };
                      setDeptLibrary([newProj, ...deptLibrary]);
                      onUpdateArchive(archive.filter(a => a.id !== item.id));
                    }}
                    className="text-blue-600 text-xs font-bold hover:underline"
                  >
                    Move to Library
                  </button>
                  <button 
                    onClick={() => {
                      if (confirm('Delete this idea?')) {
                        onUpdateArchive(archive.filter(a => a.id !== item.id));
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dept Library */}
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <div className="flex items-center gap-2 font-black text-slate-900">
              <Library size={20} className="text-blue-500" />
              Dept Library
            </div>
            <div className="flex gap-2">
              <button onClick={exportAllFormats} className="text-[10px] font-black bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100 transition-colors flex items-center gap-1">
                <FileStack size={12} /> Export All
              </button>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {deptLibrary.length === 0 && <div className="p-8 text-center text-slate-400 text-xs italic">Library is empty</div>}
            {deptLibrary.map(proj => (
              <div key={proj.id} className="p-4 space-y-3 hover:bg-slate-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded font-mono text-xs font-bold">{proj.code}</span>
                    <span className="font-bold text-sm">{proj.title}</span>
                  </div>
                  <div className="flex gap-1">
                    <button 
                      onClick={() => setViewingFile({ name: proj.title, url: '#', type: 'text/plain' })}
                      className="p-1.5 text-slate-400 hover:text-blue-500"
                    >
                      <Eye size={14} />
                    </button>
                    <button className="p-1.5 text-slate-400 hover:text-red-500" onClick={() => setDeptLibrary(deptLibrary.filter(p => p.id !== proj.id))}><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {['NORMAL', 'IMPORTANT', 'URGENT'].map(p => (
                      <button 
                        key={p}
                        onClick={() => {
                          setDeptLibrary(deptLibrary.map(item => item.id === proj.id ? { ...item, priority: p as any } : item));
                        }}
                        className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase transition-all ${proj.priority === p ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400'}`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <button 
                    onClick={() => {
                      const newNotif: AppNotification = {
                        id: Math.random().toString(36).substr(2, 9),
                        from: 'Planning Manager',
                        to: 'Admission Officer',
                        department: 'PLANNING',
                        type: 'APPROVAL_REQUEST',
                        status: 'PENDING',
                        title: proj.title,
                        content: `Project Code: ${proj.code}\nPriority: ${proj.priority}`,
                        date: new Date().toISOString()
                      };
                      onSendNotification(newNotif);
                    }}
                    className="text-[9px] font-black text-blue-600 flex items-center gap-1 hover:underline"
                  >
                    <Send size={10} /> To Company
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

            {/* Company Shared Files */}
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div className="flex items-center gap-2 font-black text-slate-900">
                  <Globe size={20} className="text-emerald-500" />
                  Company Shared
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {companyLibrary.length === 0 && <div className="p-8 text-center text-slate-400 text-xs italic">No shared files yet</div>}
                {companyLibrary.map(file => (
                  <div key={file.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                        <FileText size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{file.title}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Shared by {file.department}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => setViewingFile({ name: file.title, url: file.url || '', type: file.type, content: file.content })}
                        className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                      >
                        <Eye size={16} />
                      </button>
                      {file.url && (
                        <a 
                          href={file.url} 
                          download={file.title}
                          className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
                        >
                          <Download size={16} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
      </div>

      <FileViewer 
        file={viewingFile} 
        onClose={() => setViewingFile(null)} 
      />

      {/* Floating AI Assistant Toggle */}
      <button 
        onClick={() => setShowAssistant(!showAssistant)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-red-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-red-700 transition-all z-50 group"
      >
        {showAssistant ? <XCircle size={24} /> : <MessageSquare size={24} />}
        <span className="absolute right-full mr-4 bg-slate-900 text-white px-3 py-1 rounded-lg text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          Planning AI Assistant
        </span>
      </button>

      {/* AI Assistant Sidebar */}
      <AnimatePresence>
        {showAssistant && (
          <motion.div 
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            className="fixed top-10 right-8 bottom-10 w-[450px] z-40"
          >
            <DepartmentAssistant 
              department="Planning" 
              context="Strategic planning, project management, resource allocation, and daily achievements for NXT Training. The assistant supports all languages including Arabic, English, and others, and automatically detects the user's language."
              placeholder="How can I help with your plan today?"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save Modal */}
      <AnimatePresence>
        {showSaveModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-[2.5rem] p-8 max-w-md w-full text-center"
            >
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Save size={32} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2">Save Destination</h3>
              <p className="text-slate-500 mb-8">Where would you like to store this {showSaveModal.type} file?</p>
              <div className="grid grid-cols-3 gap-4">
                <button 
                  onClick={() => handleSaveReport('archive')}
                  className="flex flex-col items-center gap-3 p-4 rounded-3xl border-2 border-slate-100 hover:border-orange-500 hover:bg-orange-50 transition-all group"
                >
                  <Archive className="text-slate-300 group-hover:text-orange-500" size={24} />
                  <span className="font-bold text-slate-700 text-xs">Archive</span>
                </button>
                <button 
                  onClick={() => handleSaveReport('library')}
                  className="flex flex-col items-center gap-3 p-4 rounded-3xl border-2 border-slate-100 hover:border-blue-500 hover:bg-blue-50 transition-all group"
                >
                  <Library className="text-slate-300 group-hover:text-blue-500" size={24} />
                  <span className="font-bold text-slate-700 text-xs">Dept Library</span>
                </button>
                <button 
                  onClick={() => handleSaveReport('company')}
                  className="flex flex-col items-center gap-3 p-4 rounded-3xl border-2 border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all group"
                >
                  <Globe className="text-slate-300 group-hover:text-emerald-500" size={24} />
                  <span className="font-bold text-slate-700 text-xs">Send for Approval</span>
                </button>
              </div>
              <button 
                onClick={() => setShowSaveModal(null)}
                className="mt-8 text-slate-400 font-bold text-sm hover:text-slate-600"
              >
                Cancel
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TrendingUp(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  )
}
