
import React, { useState, useEffect } from 'react';
import { Clock as ClockIcon, Save, Archive, Library, FileText, Plus, Download, Trash2, AlertCircle, CheckCircle2, PlayCircle, XCircle, Send, Eye, Globe, FileStack, AlignCenter, AlignLeft, AlignRight, Type, Languages, Eraser, Columns, MessageSquare, Sparkles, Search, Upload, Filter, Bell, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ArchiveItem, Project, DailyAchievement, ReportLine, LibraryFile, AppNotification, Department } from '../types';
import FileViewer from './FileViewer.tsx';
import DepartmentAssistant from './DepartmentAssistant.tsx';

interface Props {
  library: LibraryFile[];
  onUpdateLibrary: (files: LibraryFile[]) => void;
  notifications: AppNotification[];
  onUpdateNotifications: (notifs: AppNotification[]) => void;
  archive: ArchiveItem[];
  onUpdateArchive: (items: ArchiveItem[]) => void;
}

export default function AdmissionPortal({ library, onUpdateLibrary, notifications, onUpdateNotifications, archive, onUpdateArchive }: Props) {
  const [time, setTime] = useState(new Date());
  const [activeTab, setActiveTab] = useState<'library' | 'writer' | 'archive' | 'notifications'>('library');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<Department | 'ALL'>('ALL');
  
  // Report State
  const [reportLines, setReportLines] = useState<ReportLine[]>([
    { id: '1', text: '', fontSize: 18, align: 'left', dir: 'ltr' }
  ]);
  const [activeLineId, setActiveLineId] = useState<string>('1');
  const [showAssistant, setShowAssistant] = useState(true);
  const [viewingFile, setViewingFile] = useState<{ name: string, url: string, type: string, content?: string } | null>(null);
  const [saveStatus, setSaveStatus] = useState<'IDLE' | 'SAVING' | 'SUCCESS'>('IDLE');

  useEffect(() => {
    if (saveStatus === 'SUCCESS') {
      const timer = setTimeout(() => setSaveStatus('IDLE'), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveStatus]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const generateNXTCode = () => `NXT-${Math.floor(Math.random() * 9000 + 1000)}`;

  const handleSaveReport = (toLibrary: boolean = false) => {
    setSaveStatus('SAVING');
    const fullText = reportLines.map(l => l.text).join('\n');
    const id = Math.random().toString(36).substr(2, 9);
    const code = generateNXTCode();
    
    setTimeout(() => {
      if (toLibrary) {
        const newFile: LibraryFile = {
          id,
          code,
          title: `Admission Report ${new Date().toLocaleDateString()}`,
          department: 'MANAGEMENT',
          type: 'text/plain',
          content: fullText,
          date: new Date().toISOString()
        };
        onUpdateLibrary([newFile, ...library]);
      } else {
        const newItem: ArchiveItem = {
          id,
          code,
          title: `Admission Report ${new Date().toLocaleDateString()}`,
          content: fullText,
          date: new Date().toISOString()
        };
        onUpdateArchive([newItem, ...archive]);
      }
      setReportLines([{ id: '1', text: '', fontSize: 18, align: 'left', dir: 'ltr' }]);
      setActiveLineId('1');
      setSaveStatus('SUCCESS');
    }, 500);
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

  const handleApproval = (notifId: string, status: 'APPROVED' | 'REJECTED') => {
    onUpdateNotifications(notifications.map(n => n.id === notifId ? { ...n, status } : n));
    const notif = notifications.find(n => n.id === notifId);
    if (status === 'APPROVED' && notif?.type === 'APPROVAL_REQUEST') {
      const newFile: LibraryFile = {
        id: Math.random().toString(36).substr(2, 9),
        code: generateNXTCode(),
        title: notif.title,
        department: notif.department || 'MANAGEMENT',
        type: 'text/plain',
        content: notif.content,
        date: new Date().toISOString()
      };
      onUpdateLibrary([newFile, ...library]);
    }
  };

  const exportLibrary = () => {
    const formats = ['CSV', 'JSON', 'TXT'];
    formats.forEach(format => {
      let content = "";
      let type = "text/plain";
      if (format === 'JSON') {
        content = JSON.stringify(library, null, 2);
        type = "application/json";
      } else if (format === 'CSV') {
        content = "Code,Title,Department,Type,Date\n" + library.map(f => `${f.code},${f.title},${f.department},${f.type},${f.date}`).join("\n");
        type = "text/csv";
      } else {
        content = library.map(f => `[${f.code}] ${f.title} (${f.department}) - ${f.date}`).join("\n");
      }
      
      const blob = new Blob([content], { type });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nxt_corporate_library.${format.toLowerCase()}`;
      a.click();
    });
  };

  const handleDeleteFile = (id: string) => {
    if (confirm('Are you sure you want to delete this file from the corporate library?')) {
      onUpdateLibrary(library.filter(f => f.id !== id));
    }
  };

  const handleDeleteArchive = (id: string) => {
    if (confirm('Are you sure you want to delete this item from your archive?')) {
      onUpdateArchive(archive.filter(a => a.id !== id));
    }
  };

  const filteredLibrary = library.filter(file => {
    const matchesSearch = 
      file.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      file.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.code.replace('NXT-', '').includes(searchQuery);
    const matchesDept = selectedDept === 'ALL' || file.department === selectedDept;
    return matchesSearch && matchesDept;
  });
  const depts: { id: Department | 'ALL', label: string }[] = [
    { id: 'ALL', label: 'All Files' },
    { id: 'PLANNING', label: 'Planning' },
    { id: 'SUPPLY_CHAIN', label: 'Supply Chain' },
    { id: 'ACCOUNTING', label: 'Accounting' },
    { id: 'HR', label: 'HR' },
    { id: 'ENGLISH', label: 'English' },
    { id: 'MANAGEMENT', label: 'Management' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-8 font-sans">
      {/* Header */}
      <div className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
            <Library className="text-white" size={32} />
          </div>
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Admission Portal</h1>
            <p className="text-slate-500 font-medium flex items-center gap-2">
              <Globe size={14} className="text-blue-500" />
              NXT Training Corporate Library
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="bg-white px-6 py-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <ClockIcon className="text-blue-600" size={20} />
            <div className="text-right">
              <p className="text-xl font-black text-slate-800 leading-none">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mt-1">{time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Sidebar Nav */}
        <div className="col-span-3 space-y-4">
          <div className="bg-white rounded-[2rem] p-4 border border-slate-200 shadow-sm">
            <button 
              onClick={() => setActiveTab('library')}
              className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold ${activeTab === 'library' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Library size={20} /> Company Library
            </button>
            <button 
              onClick={() => setActiveTab('writer')}
              className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold ${activeTab === 'writer' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <FileText size={20} /> Admission Writer
            </button>
            <button 
              onClick={() => setActiveTab('archive')}
              className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold ${activeTab === 'archive' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Archive size={20} /> Personal Archive
            </button>
            <button 
              onClick={() => setActiveTab('notifications')}
              className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold relative ${activeTab === 'notifications' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Bell size={20} /> Notifications
              {notifications.filter(n => n.status === 'PENDING').length > 0 && (
                <span className="absolute top-4 right-6 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              )}
            </button>
          </div>

          {/* Stats Card */}
          <div className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-xl">
            <h3 className="font-black text-lg mb-6 flex items-center gap-2">
              <FileStack size={20} className="text-blue-400" />
              Library Stats
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-xs font-bold">Total Files</span>
                <span className="text-blue-400 font-black">{library.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-xs font-bold">Pending Approvals</span>
                <span className="text-orange-400 font-black">{notifications.filter(n => n.status === 'PENDING').length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-span-9">
          <AnimatePresence mode="wait">
            {activeTab === 'library' && (
              <motion.div 
                key="library"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Search & Filter */}
                <div className="bg-white rounded-[2rem] p-6 border border-slate-200 shadow-sm flex flex-wrap gap-4 items-center">
                  <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      placeholder="Search by name or NXT-code..."
                      className="w-full bg-slate-50 border-none rounded-2xl pl-12 pr-4 py-3 text-sm font-medium outline-none focus:ring-2 ring-blue-100 transition-all"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
                    {depts.map(dept => (
                      <button 
                        key={dept.id}
                        onClick={() => setSelectedDept(dept.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${selectedDept === dept.id ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                      >
                        {dept.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={exportLibrary}
                      className="bg-blue-50 text-blue-600 px-6 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 hover:bg-blue-100 transition-all"
                    >
                      <FileStack size={16} /> Export Library
                    </button>
                    <label className="bg-slate-900 text-white px-6 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 hover:bg-slate-800 transition-all cursor-pointer">
                      <Upload size={16} /> Upload File
                      <input 
                        type="file" 
                        accept=".pdf,.mp4,.webm,.png,.jpg,.jpeg" 
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const newFile: LibraryFile = {
                              id: Math.random().toString(36).substr(2, 9),
                              code: generateNXTCode(),
                              title: file.name,
                              department: selectedDept === 'ALL' ? 'MANAGEMENT' : selectedDept,
                              type: file.type,
                              url: URL.createObjectURL(file),
                              date: new Date().toISOString()
                            };
                            onUpdateLibrary([newFile, ...library]);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* Library Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredLibrary.map(file => (
                    <div key={file.id} className="bg-white rounded-[2.5rem] overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all group flex flex-col">
                      {/* Preview Area */}
                      <div className="h-48 bg-slate-100 relative overflow-hidden flex items-center justify-center">
                        {file.type.startsWith('image/') ? (
                          <img src={file.url} alt={file.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                        ) : file.type.startsWith('video/') ? (
                          <div className="relative w-full h-full">
                            <video src={file.url} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                              <PlayCircle className="text-white drop-shadow-lg" size={48} />
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-slate-400">
                            <FileText size={48} />
                            <span className="text-[10px] font-black uppercase tracking-widest">{file.type.split('/')[1]}</span>
                          </div>
                        )}
                        
                        <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-[10px] font-black shadow-lg">
                          {file.code}
                        </div>
                      </div>

                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-4">
                          <h4 className="text-lg font-black text-slate-800 line-clamp-2 leading-tight flex-1">{file.title}</h4>
                          <div className="flex gap-1 ml-2">
                            <button 
                              onClick={() => handleDeleteFile(file.id)}
                              className="p-2 hover:bg-red-50 rounded-xl text-slate-400 hover:text-red-600 transition-all"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>

                        <div className="mt-auto space-y-4">
                          <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <span className="flex items-center gap-1">
                              <Filter size={12} className="text-blue-500" /> {file.department}
                            </span>
                            <span>{new Date(file.date).toLocaleDateString()}</span>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button 
                              onClick={() => setViewingFile({ name: file.title, url: file.url || '', type: file.type, content: file.content })}
                              className="bg-blue-600 text-white py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all"
                            >
                              <Eye size={16} /> View
                            </button>
                            <a 
                              href={file.url}
                              download={file.title}
                              className="bg-slate-100 text-slate-600 py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition-all"
                            >
                              <Download size={16} /> Get
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'writer' && (
              <motion.div 
                key="writer"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden"
              >
                <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-wrap gap-4 justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 font-bold text-slate-700 mr-4">
                      <FileText size={18} className="text-blue-600" />
                      Admission Report
                    </div>
                    
                    <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 gap-1">
                      <button 
                        onClick={() => {
                          const line = reportLines.find(l => l.id === activeLineId);
                          if (line) updateLine(activeLineId, { fontSize: Math.min(line.fontSize + 2, 40) });
                        }}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600"
                      >
                        <Type size={14} className="scale-110" />
                      </button>
                      <button 
                        onClick={() => {
                          const line = reportLines.find(l => l.id === activeLineId);
                          if (line) updateLine(activeLineId, { fontSize: Math.max(line.fontSize - 2, 12) });
                        }}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600"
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
                      onClick={() => handleSaveReport(false)}
                      disabled={saveStatus === 'SAVING'}
                      className="bg-slate-100 text-slate-600 px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-200 transition-all disabled:opacity-50"
                    >
                      <Archive size={14} /> {saveStatus === 'SAVING' ? 'Saving...' : 'To Archive'}
                    </button>
                    <button 
                      onClick={() => handleSaveReport(true)}
                      disabled={saveStatus === 'SAVING'}
                      className="bg-blue-600 text-white px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-blue-700 transition-all disabled:opacity-50"
                    >
                      <Library size={14} /> {saveStatus === 'SAVING' ? 'Saving...' : 'To Library'}
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {saveStatus === 'SUCCESS' && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-emerald-50 border-b border-emerald-100 p-2 text-center text-emerald-600 text-[10px] font-black uppercase tracking-widest"
                    >
                      Report Saved Successfully
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <div className="w-full h-[500px] p-8 overflow-y-auto bg-slate-50/30 space-y-1">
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
              </motion.div>
            )}

            {activeTab === 'archive' && (
              <motion.div 
                key="archive"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden"
              >
                <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                  <h3 className="font-black text-slate-800 flex items-center gap-2">
                    <Archive size={20} className="text-blue-600" />
                    Personal Archive
                  </h3>
                </div>
                <div className="p-6 space-y-4">
                  {archive.length === 0 ? (
                    <div className="text-center py-12">
                      <Archive size={48} className="mx-auto text-slate-200 mb-4" />
                      <p className="text-slate-400 font-bold">Your archive is empty</p>
                    </div>
                  ) : (
                    archive.map(item => (
                      <div key={item.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-blue-200 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 font-black text-xs shadow-sm">
                            {item.code.split('-')[1]}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800">{item.title}</h4>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(item.date).toLocaleDateString()}</p>
                          </div>
                        </div>
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => setViewingFile({ name: item.title, url: '', type: 'text/plain', content: item.content })}
                              className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-blue-600 transition-all shadow-sm"
                            >
                              <Eye size={16} />
                            </button>
                            <button 
                              onClick={() => handleDeleteArchive(item.id)}
                              className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-red-600 transition-all shadow-sm"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'notifications' && (
              <motion.div 
                key="notifications"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden"
              >
                <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                  <h3 className="font-black text-slate-800 flex items-center gap-2">
                    <Bell size={20} className="text-blue-600" />
                    Notifications & Approvals
                  </h3>
                </div>
                <div className="p-6 space-y-4">
                  {notifications.length === 0 ? (
                    <div className="text-center py-12">
                      <Bell size={48} className="mx-auto text-slate-200 mb-4" />
                      <p className="text-slate-400 font-bold">No notifications yet</p>
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div key={notif.id} className={`p-6 rounded-2xl border transition-all ${notif.status === 'PENDING' ? 'bg-blue-50/50 border-blue-100 shadow-sm' : 'bg-slate-50 border-slate-100'}`}>
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${notif.status === 'PENDING' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-400'}`}>
                              <AlertCircle size={24} />
                            </div>
                            <div>
                              <h4 className="font-black text-slate-800">{notif.title}</h4>
                              <p className="text-xs text-slate-500 font-bold">From: {notif.from} • {new Date(notif.date).toLocaleString()}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => setViewingFile({ name: notif.title, url: '', type: 'text/plain', content: notif.content })}
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-xl transition-all"
                            >
                              <Eye size={18} />
                            </button>
                            <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${notif.status === 'PENDING' ? 'bg-orange-100 text-orange-600' : notif.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                              {notif.status}
                            </div>
                          </div>
                        </div>
                        
                        {notif.status === 'PENDING' && (
                          <div className="flex gap-3 mt-4">
                            <button 
                              onClick={() => handleApproval(notif.id, 'APPROVED')}
                              className="flex-1 bg-emerald-600 text-white py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all"
                            >
                              <Check size={16} /> Approve & Add to Library
                            </button>
                            <button 
                              onClick={() => handleApproval(notif.id, 'REJECTED')}
                              className="flex-1 bg-white text-red-600 border border-red-100 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-red-50 transition-all"
                            >
                              <X size={16} /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <FileViewer 
        file={viewingFile} 
        onClose={() => setViewingFile(null)} 
      />

      {/* Floating AI Assistant */}
      <button 
        onClick={() => setShowAssistant(!showAssistant)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-red-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-red-700 transition-all z-50 group"
      >
        {showAssistant ? <XCircle size={24} /> : <MessageSquare size={24} />}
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
              department="Admission" 
              context="Company file management, library organization, and administrative approvals for NXT Training."
              placeholder="How can I help with the library today?"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
