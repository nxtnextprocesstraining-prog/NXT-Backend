/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Role, Department } from './types';
import { ROLES, DEPARTMENTS } from './constants';
import PlanningPortal from './components/PlanningPortal.tsx';
import AdmissionPortal from './components/AdmissionPortal.tsx';
import EducationalPortal from './components/EducationalPortal.tsx';
import DepartmentAssistant from './components/DepartmentAssistant.tsx';
import DepartmentLibrary from './components/DepartmentLibrary.tsx';
import AccountingTools from './components/AccountingTools.tsx';
import HRTools from './components/HRTools.tsx';
import AdminSystemPortal from './components/AdminSystemPortal.tsx';
import Logo from './components/Logo.tsx';
import { LibraryFile, AppNotification, ArchiveItem } from './types';
import { 
  Menu, 
  X, 
  LogOut, 
  Bell, 
  Search, 
  ChevronDown,
  LayoutDashboard,
  BrainCircuit,
  Settings,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeDept, setActiveDept] = useState<Department | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [view, setView] = useState<'SELECTION' | 'PORTAL'>('SELECTION');
  const [pendingRole, setPendingRole] = useState<Role | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState(false);

  const DEPT_PASSWORDS: Record<Role, string> = {
    PLANNING_MANAGER: '2007',
    ADMISSION_OFFICER: '2006',
    ENGLISH_TEACHER: '1594',
    SUPPLY_CHAIN_TEACHER: '9420',
    ACCOUNTANT: '2006',
    HR_MANAGER: '9420',
    MOTION_GRAPHICS_TRAINER: '2005',
    ADMIN: '9420'
  };

  // Shared Global State
  const [companyLibrary, setCompanyLibrary] = useState<LibraryFile[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [planningArchive, setPlanningArchive] = useState<ArchiveItem[]>([]);
  const [admissionArchive, setAdmissionArchive] = useState<ArchiveItem[]>([]);

  // Educational Archives
  const [englishArchives, setEnglishArchives] = useState<{ [key: string]: ArchiveItem[] }>({
    british: [],
    american: [],
    business: []
  });
  const [supplyChainArchives, setSupplyChainArchives] = useState<{ [key: string]: ArchiveItem[] }>({
    hard: [],
    soft: []
  });
  const [motionGraphicsArchives, setMotionGraphicsArchives] = useState<{ [key: string]: ArchiveItem[] }>({
    after_effects: [],
    cinema_4d: []
  });
  const [accountingArchive, setAccountingArchive] = useState<ArchiveItem[]>([]);

  const handleLoginAttempt = (role: Role) => {
    setPendingRole(role);
    setPasswordInput('');
    setLoginError(false);
  };

  const verifyPassword = () => {
    if (!pendingRole) return;
    
    if (passwordInput === DEPT_PASSWORDS[pendingRole]) {
      const deptMap: Record<Role, Department> = {
        PLANNING_MANAGER: 'PLANNING',
        ADMISSION_OFFICER: 'ADMISSION',
        ENGLISH_TEACHER: 'ENGLISH',
        SUPPLY_CHAIN_TEACHER: 'SUPPLY_CHAIN',
        ACCOUNTANT: 'ACCOUNTING',
        HR_MANAGER: 'HR',
        MOTION_GRAPHICS_TRAINER: 'MOTION_GRAPHICS',
        ADMIN: 'MANAGEMENT'
      };
      
      const mockUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name: pendingRole.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' '),
        role: pendingRole,
        department: deptMap[pendingRole]
      };
      setCurrentUser(mockUser);
      setActiveDept(deptMap[pendingRole]);
      setView('PORTAL');
      setPendingRole(null);
      setPasswordInput('');
    } else {
      setLoginError(true);
    }
  };

  const handleExitPortal = () => {
    setView('SELECTION');
    setActiveDept(null);
  };

  if (!currentUser || view === 'SELECTION') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-red-600/10 blur-3xl rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-red-600/10 blur-3xl rounded-full translate-x-1/2 translate-y-1/2"></div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10"
        >
          <div className="flex flex-col justify-center text-white">
            <div className="w-48 h-24 bg-white rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-red-500/20 p-6">
              <Logo />
            </div>
            <h1 className="text-5xl font-black mb-4 leading-tight tracking-tighter">NXT-System<br/><span className="text-red-600">Enterprise</span></h1>
            <p className="text-slate-400 text-lg font-medium">The unified ecosystem for corporate planning, education, and financial management.</p>
            {currentUser && (
              <div className="mt-8 p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center font-bold">
                  {currentUser.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold">Logged in as {currentUser.name}</p>
                  <button onClick={() => setCurrentUser(null)} className="text-xs text-red-400 hover:underline">Sign Out</button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white/10 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/10 shadow-2xl">
            <AnimatePresence mode="wait">
              {!pendingRole ? (
                <motion.div
                  key="selection"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <LayoutDashboard className="text-red-500" />
                    Select Department Portal
                  </h2>
                  <div className="grid grid-cols-1 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {ROLES.map((role) => (
                      <button
                        key={role.id}
                        onClick={() => handleLoginAttempt(role.id)}
                        className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-red-600/20 hover:border-red-600/50 transition-all group text-left"
                      >
                        <div>
                          <span className="block font-bold text-white group-hover:text-red-400 transition-colors">{role.name}</span>
                          <span className="text-[10px] text-slate-400 uppercase tracking-widest">Enter Department</span>
                        </div>
                        <ChevronDown className="w-5 h-5 text-slate-500 group-hover:text-white -rotate-90 transition-all" />
                      </button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="password"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <button 
                    onClick={() => setPendingRole(null)}
                    className="text-slate-400 hover:text-white text-sm flex items-center gap-2 mb-4 transition-colors"
                  >
                    <X size={16} /> Back to Selection
                  </button>
                  <div>
                    <h2 className="text-2xl font-black text-white mb-1">Enter Password</h2>
                    <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Accessing {ROLES.find(r => r.id === pendingRole)?.name}</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="relative">
                      <input 
                        type="password"
                        value={passwordInput}
                        onChange={(e) => {
                          setPasswordInput(e.target.value);
                          setLoginError(false);
                        }}
                        onKeyPress={(e) => e.key === 'Enter' && verifyPassword()}
                        placeholder="••••"
                        autoFocus
                        className={`w-full bg-white/5 border-2 ${loginError ? 'border-red-500 ring-4 ring-red-500/20' : 'border-white/10 focus:border-red-500'} rounded-2xl px-6 py-4 text-white text-2xl tracking-[1em] text-center outline-none transition-all`}
                      />
                      {loginError && (
                        <motion.p 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-red-500 text-xs font-bold text-center mt-2"
                        >
                          Incorrect password. Please try again.
                        </motion.p>
                      )}
                    </div>
                    
                    <button
                      onClick={verifyPassword}
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-red-600/20 transition-all active:scale-[0.98]"
                    >
                      Verify & Enter Portal
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeDept) {
      case 'PLANNING':
        return (
          <PlanningPortal 
            companyLibrary={companyLibrary}
            onUpdateLibrary={setCompanyLibrary}
            notifications={notifications}
            onSendNotification={(n) => setNotifications([n, ...notifications])}
            archive={planningArchive}
            onUpdateArchive={setPlanningArchive}
          />
        );
      case 'ADMISSION':
        return (
          <AdmissionPortal 
            library={companyLibrary}
            onUpdateLibrary={setCompanyLibrary}
            notifications={notifications}
            onUpdateNotifications={setNotifications}
            archive={admissionArchive}
            onUpdateArchive={setAdmissionArchive}
          />
        );
      case 'ENGLISH':
        return (
          <EducationalPortal 
            department="English Department"
            deptId="ENGLISH"
            subSections={[
              { id: 'british', name: 'British English', context: 'British accent, culture, and formal language.', placeholder: 'How do I use "whilst" correctly?', specialTool: 'QUIZ' },
              { id: 'american', name: 'American English', context: 'American idioms, slang, and business communication.', placeholder: 'Explain the use of "get" in American slang.', specialTool: 'QUIZ' },
              { id: 'business', name: 'Business English', context: 'Professional emails, negotiations, and corporate vocabulary.', placeholder: 'Write a professional follow-up email.', specialTool: 'QUIZ' }
            ]}
            library={companyLibrary}
            onUpdateLibrary={setCompanyLibrary}
            archive={englishArchives['british']}
            onUpdateArchive={(items) => setEnglishArchives({ ...englishArchives, british: items })}
          />
        );
      case 'SUPPLY_CHAIN':
        return (
          <EducationalPortal 
            department="Supply Chain"
            deptId="SUPPLY_CHAIN"
            subSections={[
              { id: 'hard', name: 'Hard Skills', context: 'Logistics, inventory management, and data analysis.', placeholder: 'Explain the EOQ model.', specialTool: 'QUIZ' },
              { id: 'soft', name: 'Soft Skills', context: 'Leadership, negotiation, and communication in supply chain.', placeholder: 'How to handle a difficult supplier?', specialTool: 'STORY_GAME' }
            ]}
            library={companyLibrary}
            onUpdateLibrary={setCompanyLibrary}
            archive={supplyChainArchives['hard']}
            onUpdateArchive={(items) => setSupplyChainArchives({ ...supplyChainArchives, hard: items })}
          />
        );
      case 'ACCOUNTING':
        return (
          <AccountingTools 
            library={companyLibrary} 
            onUpdateLibrary={setCompanyLibrary}
            archive={accountingArchive}
            onUpdateArchive={setAccountingArchive}
          />
        );
      case 'HR':
        return <HRTools library={companyLibrary} onUpdateLibrary={setCompanyLibrary} />;
      case 'MOTION_GRAPHICS':
        return (
          <EducationalPortal 
            department="Motion Graphics"
            deptId="MOTION_GRAPHICS"
            subSections={[
              { id: 'after_effects', name: 'After Effects', context: 'Animation, compositing, and visual effects.', placeholder: 'How to create a smooth transition?', specialTool: 'QUIZ' },
              { id: 'cinema_4d', name: 'Cinema 4D', context: '3D modeling, texturing, and rendering.', placeholder: 'Explain the cloner object.', specialTool: 'QUIZ' }
            ]}
            library={companyLibrary}
            onUpdateLibrary={setCompanyLibrary}
            archive={motionGraphicsArchives['after_effects']}
            onUpdateArchive={(items) => setMotionGraphicsArchives({ ...motionGraphicsArchives, after_effects: items })}
          />
        );
      case 'MANAGEMENT':
        return (
          <AdminSystemPortal 
            allArchives={{
              planning: planningArchive,
              admission: admissionArchive,
              english: Object.values(englishArchives).flat(),
              supplyChain: Object.values(supplyChainArchives).flat(),
              accounting: accountingArchive,
              motionGraphics: Object.values(motionGraphicsArchives).flat()
            }}
            library={companyLibrary}
          />
        );
      default:
        return <div className="p-12 text-center text-slate-400">Select a department from the sidebar.</div>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="w-72 bg-white border-r border-slate-200 flex flex-col fixed inset-y-0 z-50 lg:relative"
          >
            <div className="p-8 flex items-center gap-3">
              <div className="w-14 h-10 bg-white rounded-xl flex items-center justify-center shrink-0 shadow-lg p-2">
                <Logo />
              </div>
              <span className="font-black text-xl tracking-tighter text-slate-900">NXT-System</span>
            </div>

            <div className="flex-1 px-4 space-y-1 overflow-y-auto">
              <p className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Active Portal</p>
              <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-100 mb-6">
                <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Current View</p>
                <p className="font-black text-slate-900">{DEPARTMENTS.find(d => d.id === activeDept)?.name}</p>
              </div>

              {currentUser.role === 'ADMIN' && (
                <div className="mb-6 space-y-2">
                  <p className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Switch Department</p>
                  <div className="grid grid-cols-1 gap-1">
                    {DEPARTMENTS.map((dept) => (
                      <button
                        key={dept.id}
                        onClick={() => setActiveDept(dept.id)}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-bold ${
                          activeDept === dept.id 
                            ? 'bg-red-600 text-white shadow-md' 
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <dept.icon size={16} className={activeDept === dept.id ? 'text-white' : 'text-slate-400'} />
                        {dept.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              <button
                onClick={handleExitPortal}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all bg-slate-900 text-white shadow-lg hover:bg-slate-800"
              >
                <LayoutDashboard size={20} />
                <span className="font-bold text-sm">Exit to Main Menu</span>
              </button>
            </div>

            <div className="p-6 border-t border-slate-100">
              <div className="bg-slate-50 p-4 rounded-2xl mb-4 border border-slate-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-900 truncate">{currentUser.name}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">{currentUser.role.replace('_', ' ')}</p>
                  </div>
                </div>
                <button
                  onClick={() => setCurrentUser(null)}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold text-red-500 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2.5 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="hidden lg:flex items-center gap-2">
              <span className="text-slate-300">/</span>
              <span className="text-sm font-bold text-slate-900">{DEPARTMENTS.find(d => d.id === activeDept)?.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center bg-slate-100 rounded-2xl px-4 py-2 gap-3 w-80 border border-transparent focus-within:border-blue-200 focus-within:bg-white transition-all">
              <Search size={18} className="text-slate-400" />
              <input 
                type="text" 
                placeholder="Search resources..." 
                className="bg-transparent border-none text-sm outline-none w-full font-medium"
              />
            </div>
            <button className="p-2.5 text-slate-500 hover:bg-slate-100 rounded-xl relative transition-colors">
              <Bell size={20} />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-blue-600 rounded-full border-2 border-white"></span>
            </button>
            <button className="p-2.5 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors">
              <Settings size={20} />
            </button>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDept}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
