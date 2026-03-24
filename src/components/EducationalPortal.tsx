import React, { useState, useEffect, useRef } from 'react';
import { 
  Clock as ClockIcon, 
  Calendar as CalendarIcon, 
  BookOpen, 
  FileText, 
  Plus, 
  Trash2, 
  MessageSquare, 
  Sparkles, 
  BarChart3, 
  Users, 
  GraduationCap, 
  CheckCircle2, 
  Upload, 
  Brain,
  ChevronLeft,
  ChevronRight,
  StickyNote,
  XCircle,
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Languages,
  Archive,
  Library,
  Eye,
  Download,
  Gamepad2,
  Book,
  LayoutDashboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { GoogleGenAI } from "@google/genai";
import DepartmentAssistant from './DepartmentAssistant.tsx';
import DepartmentLibrary from './DepartmentLibrary.tsx';
import FileViewer from './FileViewer.tsx';
import { LibraryFile, ArchiveItem, ReportLine, Department } from '../types';

interface SubSection {
  id: string;
  name: string;
  context: string;
  placeholder: string;
  specialTool?: 'QUIZ' | 'STORY_GAME';
}

interface Props {
  department: string;
  deptId: Department;
  subSections: SubSection[];
  library: LibraryFile[];
  onUpdateLibrary: (files: LibraryFile[]) => void;
  archive: ArchiveItem[];
  onUpdateArchive: (items: ArchiveItem[]) => void;
}

interface Note {
  id: string;
  text: string;
  date: string;
}

interface Session {
  id: string;
  title: string;
  date: Date;
  type: 'LECTURE' | 'QUIZ' | 'WORKSHOP';
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export default function EducationalPortal({ department, deptId, subSections, library, onUpdateLibrary, archive, onUpdateArchive }: Props) {
  const [activeSubId, setActiveSubId] = useState(subSections[0].id);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'writer' | 'archive' | 'library'>('dashboard');
  const [time, setTime] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [sessions, setSessions] = useState<Session[]>([
    { id: '1', title: 'Intro Session', date: new Date(), type: 'LECTURE' },
    { id: '2', title: 'Weekly Quiz', date: new Date(new Date().setDate(new Date().getDate() + 2)), type: 'QUIZ' },
  ]);
  const [showAssistant, setShowAssistant] = useState(true);
  
  // Writer State
  const [reportLines, setReportLines] = useState<ReportLine[]>([
    { id: '1', text: '', fontSize: 18, align: 'left', dir: 'ltr' }
  ]);
  const [activeLineId, setActiveLineId] = useState<string>('1');
  const [saveStatus, setSaveStatus] = useState<'IDLE' | 'SAVING' | 'SUCCESS'>('IDLE');
  const [viewingFile, setViewingFile] = useState<{ name: string, url: string, type: string, content?: string } | null>(null);

  // Quiz/Story Generator State
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeSub = subSections.find(s => s.id === activeSubId) || subSections[0];

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (saveStatus === 'SUCCESS') {
      const timer = setTimeout(() => setSaveStatus('IDLE'), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveStatus]);

  const generateNXTCode = () => `NXT-${Math.floor(Math.random() * 9000 + 1000)}`;

  const addNote = () => {
    if (!newNote.trim()) return;
    const note: Note = {
      id: Math.random().toString(36).substr(2, 9),
      text: newNote,
      date: new Date().toLocaleString()
    };
    setNotes([note, ...notes]);
    setNewNote('');
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
  };

  // Writer Functions
  const addLine = (afterId: string) => {
    const index = reportLines.findIndex(l => l.id === afterId);
    const newLine: ReportLine = { id: Math.random().toString(36).substr(2, 9), text: '', fontSize: 18, align: 'left', dir: 'ltr' };
    const newLines = [...reportLines];
    newLines.splice(index + 1, 0, newLine);
    setReportLines(newLines);
    setActiveLineId(newLine.id);
  };

  const removeLine = (id: string) => {
    if (reportLines.length === 1) return;
    const index = reportLines.findIndex(l => l.id === id);
    setReportLines(reportLines.filter(l => l.id !== id));
    setActiveLineId(reportLines[index - 1]?.id || reportLines[index + 1]?.id);
  };

  const updateLine = (id: string, updates: Partial<ReportLine>) => {
    setReportLines(reportLines.map(l => l.id === id ? { ...l, ...updates } : l));
  };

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
          title: `${activeSub.name} Report ${new Date().toLocaleDateString()}`,
          department: deptId,
          type: 'text/plain',
          content: fullText,
          date: new Date().toISOString()
        };
        onUpdateLibrary([newFile, ...library]);
      } else {
        const newItem: ArchiveItem = {
          id,
          code,
          title: `${activeSub.name} Report ${new Date().toLocaleDateString()}`,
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

  // AI Content Generation
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsGenerating(true);
    setUploadProgress(20);

    try {
      let fileContent = "";
      if (file.type === "text/plain") {
        fileContent = await file.text();
      } else {
        fileContent = `File name: ${file.name}. This is a ${file.type} file related to ${activeSub.name} in ${department}.`;
      }

      setUploadProgress(50);

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      if (activeSub.specialTool === 'QUIZ') {
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Generate a 5-question multiple choice quiz based on the following content for a ${activeSub.name} course. 
          Return the result as a JSON array of objects with 'question', 'options' (array of 4 strings), and 'correctAnswer' (string matching one of the options).
          
          Content: ${fileContent.substring(0, 5000)}`,
          config: { responseMimeType: "application/json" }
        });
        setGeneratedContent({ type: 'QUIZ', data: JSON.parse(response.text || "[]") });
      } else if (activeSub.specialTool === 'STORY_GAME') {
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Create an interactive story or educational game concept based on the following content for ${activeSub.name}. 
          The story should be engaging and include 3 decision points. 
          Return as JSON with 'title', 'intro', 'decisions' (array of { text, outcome }).
          
          Content: ${fileContent.substring(0, 5000)}`,
          config: { responseMimeType: "application/json" }
        });
        setGeneratedContent({ type: 'STORY', data: JSON.parse(response.text || "{}") });
      }

      setUploadProgress(90);
    } catch (error) {
      console.error("Error generating content:", error);
      alert("Failed to generate content. Please try again.");
    } finally {
      setIsGenerating(false);
      setUploadProgress(0);
    }
  };

  // Calendar Logic
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  return (
    <div className="space-y-8">
      {/* Sub-Section Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-3xl border border-slate-200 shadow-sm">
        {subSections.map(sub => (
          <button
            key={sub.id}
            onClick={() => {
              setActiveSubId(sub.id);
              setGeneratedContent(null);
            }}
            className={`px-6 py-2.5 rounded-2xl text-sm font-bold transition-all ${activeSubId === sub.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            {sub.name}
          </button>
        ))}
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex gap-4">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'writer', label: 'Writer (Word)', icon: FileText },
          { id: 'archive', label: 'Archive', icon: Archive },
          { id: 'library', label: 'Library', icon: Library },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-5 py-2 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-slate-900 text-white shadow-xl' : 'bg-white text-slate-400 border border-slate-200 hover:bg-slate-50'}`}
          >
            <tab.icon size={16} />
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
            {/* Top Section: Clock & Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="md:col-span-1 bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-4">
                  <ClockIcon size={24} />
                </div>
                <h3 className="text-3xl font-black text-slate-900 leading-none mb-1">
                  {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </h3>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">
                  {time.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
                </p>
              </div>

              <div className="md:col-span-3 bg-slate-900 p-6 rounded-[2rem] text-white shadow-xl flex items-center justify-around">
                <div className="text-center">
                  <div className="flex items-center gap-2 text-blue-400 mb-1 justify-center">
                    <Users size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Students</span>
                  </div>
                  <p className="text-2xl font-black">1,248</p>
                </div>
                <div className="w-px h-12 bg-white/10"></div>
                <div className="text-center">
                  <div className="flex items-center gap-2 text-emerald-400 mb-1 justify-center">
                    <CheckCircle2 size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Completion</span>
                  </div>
                  <p className="text-2xl font-black">84%</p>
                </div>
                <div className="w-px h-12 bg-white/10"></div>
                <div className="text-center">
                  <div className="flex items-center gap-2 text-orange-400 mb-1 justify-center">
                    <BarChart3 size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Avg. Score</span>
                  </div>
                  <p className="text-2xl font-black">78.5</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Calendar & Content Gen */}
              <div className="lg:col-span-8 space-y-8">
                {/* Calendar */}
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                        <CalendarIcon size={20} />
                      </div>
                      <div>
                        <h3 className="font-black text-slate-900">Session Calendar</h3>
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
                        const daySessions = sessions.filter(s => isSameDay(s.date, day));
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
                              {daySessions.map(s => (
                                <div key={s.id} className={`text-[8px] font-bold px-1.5 py-0.5 rounded-md truncate ${
                                  s.type === 'QUIZ' ? 'bg-orange-100 text-orange-700' : 
                                  s.type === 'WORKSHOP' ? 'bg-emerald-100 text-emerald-700' : 
                                  'bg-blue-100 text-blue-700'
                                }`}>
                                  {s.title}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* AI Content Generator */}
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
                        {activeSub.specialTool === 'QUIZ' ? <Brain size={20} /> : <Gamepad2 size={20} />}
                      </div>
                      <div>
                        <h3 className="font-black text-slate-900">AI {activeSub.specialTool === 'QUIZ' ? 'Quiz' : 'Story & Game'} Generator</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Generate specialized content for {activeSub.name}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isGenerating}
                      className="bg-slate-900 text-white px-6 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 hover:bg-slate-800 transition-all disabled:opacity-50"
                    >
                      <Upload size={16} /> {isGenerating ? 'Generating...' : 'Upload & Generate'}
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                  </div>

                  <div className="p-8">
                    {isGenerating ? (
                      <div className="text-center py-12 space-y-4">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto animate-pulse">
                          <Sparkles className="text-blue-600" size={32} />
                        </div>
                        <div>
                          <p className="text-slate-900 font-black">AI is analyzing your file...</p>
                          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Creating specialized {activeSub.specialTool === 'QUIZ' ? 'questions' : 'experience'}</p>
                        </div>
                        <div className="max-w-xs mx-auto bg-slate-100 h-2 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${uploadProgress}%` }}
                            className="h-full bg-blue-600"
                          />
                        </div>
                      </div>
                    ) : generatedContent ? (
                      <div className="space-y-6">
                        <div className="flex justify-between items-center bg-blue-50 p-4 rounded-2xl border border-blue-100">
                          <div className="flex items-center gap-3">
                            <CheckCircle2 className="text-blue-600" size={20} />
                            <span className="text-sm font-bold text-blue-900">Content Generated Successfully!</span>
                          </div>
                          <button onClick={() => setGeneratedContent(null)} className="text-xs font-black text-blue-600 hover:underline">Clear</button>
                        </div>
                        
                        {generatedContent.type === 'QUIZ' ? (
                          <div className="space-y-4">
                            {generatedContent.data.map((q: any, i: number) => (
                              <div key={i} className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                                <p className="font-bold text-slate-900 mb-4">Q{i+1}: {q.question}</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {q.options.map((opt: string, oi: number) => (
                                    <div key={oi} className={`p-3 rounded-xl border text-xs font-medium ${opt === q.correctAnswer ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600'}`}>
                                      {opt}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                            <h4 className="text-xl font-black text-slate-900">{generatedContent.data.title}</h4>
                            <p className="text-slate-600 leading-relaxed">{generatedContent.data.intro}</p>
                            <div className="grid grid-cols-1 gap-3 mt-6">
                              {generatedContent.data.decisions?.map((d: any, di: number) => (
                                <button key={di} className="p-4 bg-white border border-slate-200 rounded-xl text-left hover:border-blue-400 transition-all group">
                                  <p className="text-xs font-black text-blue-600 uppercase mb-1">Option {di+1}</p>
                                  <p className="text-sm font-bold text-slate-800">{d.text}</p>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-[2rem]">
                        {activeSub.specialTool === 'QUIZ' ? <Brain size={48} className="mx-auto text-slate-200 mb-4" /> : <Gamepad2 size={48} className="mx-auto text-slate-200 mb-4" />}
                        <p className="text-slate-400 font-bold">Upload a lecture file to generate {activeSub.specialTool === 'QUIZ' ? 'a quiz' : 'a story/game'}</p>
                        <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest mt-1">Supports PDF, Text, and Images</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Notes & Library */}
              <div className="lg:col-span-4 space-y-8">
                {/* Quick Notes */}
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                      <StickyNote size={20} />
                    </div>
                    <h3 className="font-black text-slate-900">Quick Notes</h3>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addNote()}
                        placeholder="Add a quick note..."
                        className="flex-1 bg-slate-50 border-none rounded-xl px-4 py-2 text-sm font-medium outline-none focus:ring-2 ring-emerald-100"
                      />
                      <button onClick={addNote} className="bg-emerald-600 text-white p-2 rounded-xl hover:bg-emerald-700 transition-all">
                        <Plus size={20} />
                      </button>
                    </div>
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                      {notes.map(note => (
                        <div key={note.id} className="group p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-emerald-200 transition-all">
                          <div className="flex justify-between items-start mb-1">
                            <p className="text-sm font-medium text-slate-800 leading-relaxed">{note.text}</p>
                            <button onClick={() => deleteNote(note.id)} className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-all">
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{note.date}</p>
                        </div>
                      ))}
                      {notes.length === 0 && (
                        <div className="text-center py-8 text-slate-300 italic text-xs">No notes yet</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Library Preview */}
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                        <Book size={20} />
                      </div>
                      <h3 className="font-black text-slate-900">Library</h3>
                    </div>
                    <button onClick={() => setActiveTab('library')} className="text-[10px] font-black text-blue-600 uppercase hover:underline">View All</button>
                  </div>
                  <div className="p-4 space-y-2">
                    {library.filter(f => f.department === deptId).slice(0, 3).map(file => (
                      <div key={file.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <FileText size={14} className="text-slate-400 shrink-0" />
                          <span className="text-xs font-bold text-slate-700 truncate">{file.title}</span>
                        </div>
                        <button onClick={() => setViewingFile({ name: file.title, url: file.url || '', type: file.type, content: file.content })} className="text-blue-600">
                          <Eye size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'writer' && (
          <motion.div 
            key="writer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-wrap gap-4 justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 font-bold text-slate-700 mr-4">
                  <FileText size={18} className="text-blue-600" />
                  {activeSub.name} Workspace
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
                  Document Saved Successfully
                </motion.div>
              )}
            </AnimatePresence>
            
            <div className="w-full h-[600px] p-12 overflow-y-auto bg-slate-50/30 space-y-1">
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
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-2 font-black text-slate-900">
                <Archive size={20} className="text-orange-500" />
                {activeSub.name} Archive
              </div>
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

        {activeTab === 'library' && (
          <motion.div 
            key="library"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <DepartmentLibrary department={activeSub.name} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating AI Assistant */}
      <button 
        onClick={() => setShowAssistant(!showAssistant)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-red-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-red-700 transition-all z-50 group"
      >
        {showAssistant ? <XCircle size={24} /> : <MessageSquare size={24} />}
        <span className="absolute right-full mr-4 bg-slate-900 text-white px-3 py-1 rounded-lg text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          {activeSub.name} AI Assistant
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
              department={activeSub.name} 
              context={activeSub.context}
              placeholder={activeSub.placeholder}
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
