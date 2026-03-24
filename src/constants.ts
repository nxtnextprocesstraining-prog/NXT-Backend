
import { Department, Role } from './types';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  Settings, 
  BrainCircuit, 
  BarChart3, 
  ClipboardList,
  GraduationCap,
  Truck,
  Video,
  ShieldCheck,
  FileText,
  Calculator,
  UserPlus,
  Calendar,
  Clock,
  Briefcase
} from 'lucide-react';

export const DEPARTMENTS: { id: Department; name: string; icon: any; color: string; description: string }[] = [
  { id: 'PLANNING', name: 'Planning', icon: ClipboardList, color: 'bg-blue-600', description: 'Strategic tools and scheduling' },
  { id: 'ADMISSION', name: 'Admission', icon: Users, color: 'bg-emerald-600', description: 'File management and registration' },
  { id: 'ENGLISH', name: 'English Language', icon: BookOpen, color: 'bg-orange-600', description: 'Lecture preparation and library' },
  { id: 'SUPPLY_CHAIN', name: 'Supply Chain', icon: Truck, color: 'bg-indigo-600', description: 'Logistics and material prep' },
  { id: 'ACCOUNTING', name: 'Accounting', icon: BarChart3, color: 'bg-rose-600', description: 'Financial tools and reports' },
  { id: 'HR', name: 'Human Resources', icon: ShieldCheck, color: 'bg-teal-600', description: 'Personnel and recruitment' },
  { id: 'MOTION_GRAPHICS', name: 'Motion Graphics', icon: Video, color: 'bg-purple-600', description: 'Creative material assistant' },
  { id: 'MANAGEMENT', name: 'Admin System', icon: LayoutDashboard, color: 'bg-red-600', description: 'General Manager control panel' },
];

export const ROLES: { id: Role; name: string }[] = [
  { id: 'PLANNING_MANAGER', name: 'Planning Manager' },
  { id: 'ADMISSION_OFFICER', name: 'Admission Officer' },
  { id: 'ENGLISH_TEACHER', name: 'English Teacher' },
  { id: 'SUPPLY_CHAIN_TEACHER', name: 'Supply Chain Teacher' },
  { id: 'ACCOUNTANT', name: 'Accountant' },
  { id: 'HR_MANAGER', name: 'HR Manager' },
  { id: 'MOTION_GRAPHICS_TRAINER', name: 'Motion Graphics Trainer' },
  { id: 'ADMIN', name: 'System Admin' },
];
