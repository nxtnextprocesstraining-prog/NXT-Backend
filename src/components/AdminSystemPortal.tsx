
import React from 'react';
import { ArchiveItem, LibraryFile, Department } from '../types';
import { 
  ShieldCheck, 
  FileText, 
  History, 
  Activity,
  ArrowUpRight,
  Search,
  Filter
} from 'lucide-react';
import { motion } from 'motion/react';

interface AdminSystemPortalProps {
  allArchives: {
    planning: ArchiveItem[];
    admission: ArchiveItem[];
    english: ArchiveItem[];
    supplyChain: ArchiveItem[];
    accounting: ArchiveItem[];
    motionGraphics: ArchiveItem[];
  };
  library: LibraryFile[];
}

export default function AdminSystemPortal({ allArchives, library }: AdminSystemPortalProps) {
  // Combine all archives into a single list with department info
  const combinedActivity = [
    ...allArchives.planning.map(item => ({ ...item, dept: 'Planning' })),
    ...allArchives.admission.map(item => ({ ...item, dept: 'Admission' })),
    ...allArchives.english.map(item => ({ ...item, dept: 'English' })),
    ...allArchives.supplyChain.map(item => ({ ...item, dept: 'Supply Chain' })),
    ...allArchives.accounting.map(item => ({ ...item, dept: 'Accounting' })),
    ...allArchives.motionGraphics.map(item => ({ ...item, dept: 'Motion Graphics' })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center shadow-lg shadow-red-600/20">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight">Admin System Control</h1>
              <p className="text-slate-400 font-medium">Global activity monitoring and oversight</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
              <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Total Activities</p>
              <p className="text-4xl font-black text-white">{combinedActivity.length}</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
              <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Library Resources</p>
              <p className="text-4xl font-black text-white">{library.length}</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
              <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Active Departments</p>
              <p className="text-4xl font-black text-white">7</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Global Activity Feed */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <History className="text-red-600" size={24} />
              <h2 className="text-xl font-black text-slate-900">Global Activity Feed</h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 flex items-center gap-2">
                <Search size={14} className="text-slate-400" />
                <input type="text" placeholder="Filter activity..." className="text-xs outline-none bg-transparent w-32" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
            {combinedActivity.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {combinedActivity.map((item, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={item.id} 
                    className="p-6 hover:bg-slate-50 transition-colors group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-red-100 group-hover:text-red-600 transition-colors">
                          <FileText size={20} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase tracking-widest">
                              {item.dept}
                            </span>
                            <span className="text-[10px] font-bold text-slate-400">{item.code}</span>
                          </div>
                          <h3 className="font-black text-slate-900 mb-1">{item.title}</h3>
                          <p className="text-sm text-slate-500 line-clamp-1">{item.content}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">{item.date}</p>
                        <button className="p-2 rounded-lg bg-slate-100 text-slate-400 hover:bg-red-600 hover:text-white transition-all">
                          <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="p-20 text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                  <Activity size={32} />
                </div>
                <p className="text-slate-400 font-bold">No activity recorded yet across departments.</p>
              </div>
            )}
          </div>
        </div>

        {/* Library Oversight */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Activity className="text-blue-600" size={24} />
            <h2 className="text-xl font-black text-slate-900">Library Oversight</h2>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm">
            <div className="space-y-4">
              {library.slice(0, 10).map((file) => (
                <div key={file.id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                      <FileText size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 truncate w-32">{file.title}</p>
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{file.department}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">{file.date}</span>
                </div>
              ))}
              {library.length === 0 && (
                <p className="text-center py-8 text-slate-400 text-sm font-medium">No files in library.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
