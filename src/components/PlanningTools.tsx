
import React from 'react';
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  GanttChart, 
  Target,
  ListTodo
} from 'lucide-react';

export default function PlanningTools() {
  const tools = [
    { name: 'Strategic Roadmap', icon: GanttChart, color: 'text-blue-600', bg: 'bg-blue-50' },
    { name: 'KPI Tracker', icon: Target, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { name: 'Task Manager', icon: ListTodo, color: 'text-purple-600', bg: 'bg-purple-50' },
    { name: 'Resource Calendar', icon: Calendar, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Planning & Strategy</h2>
        <p className="text-slate-500">Tools for organizational planning and scheduling</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tools.map((tool, i) => (
          <button key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all text-left group">
            <div className={`w-12 h-12 rounded-xl ${tool.bg} ${tool.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <tool.icon size={24} />
            </div>
            <h3 className="font-bold text-slate-900">{tool.name}</h3>
            <p className="text-xs text-slate-500 mt-1">Open planning tool</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-6">Upcoming Milestones</h3>
          <div className="space-y-6">
            {[
              { title: 'Q2 Training Schedule Finalization', date: 'March 15, 2024', status: 'In Progress', progress: 65 },
              { title: 'New Instructor Onboarding', date: 'March 20, 2024', status: 'Pending', progress: 0 },
              { title: 'Curriculum Review - English Dept', date: 'March 25, 2024', status: 'Completed', progress: 100 },
            ].map((m, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    {m.progress === 100 ? <CheckCircle2 className="text-emerald-500" size={20} /> : <Clock className="text-blue-500" size={20} />}
                    <div>
                      <p className="text-sm font-bold text-slate-900">{m.title}</p>
                      <p className="text-xs text-slate-500">{m.date}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md ${m.progress === 100 ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                    {m.status}
                  </span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600" style={{ width: `${m.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl">
          <div className="flex items-center gap-2 mb-6">
            <AlertCircle className="text-orange-400" size={20} />
            <h3 className="font-bold">Planning Alerts</h3>
          </div>
          <div className="space-y-4">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <p className="text-xs text-orange-400 font-bold mb-1">High Priority</p>
              <p className="text-sm">Resource conflict detected in Room 402 for next Tuesday.</p>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <p className="text-xs text-blue-400 font-bold mb-1">Update</p>
              <p className="text-sm">Supply Chain curriculum needs update for 2024 standards.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
