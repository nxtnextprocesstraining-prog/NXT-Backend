
export type Role = 'PLANNING_MANAGER' | 'ADMISSION_OFFICER' | 'ENGLISH_TEACHER' | 'SUPPLY_CHAIN_TEACHER' | 'ACCOUNTANT' | 'HR_MANAGER' | 'MOTION_GRAPHICS_TRAINER' | 'ADMIN';

export type Department = 
  | 'PLANNING' 
  | 'ADMISSION' 
  | 'ENGLISH' 
  | 'SUPPLY_CHAIN' 
  | 'ACCOUNTING'
  | 'HR'
  | 'MOTION_GRAPHICS'
  | 'MANAGEMENT';

export interface User {
  id: string;
  name: string;
  role: Role;
  department?: Department;
  subject?: string;
}

export interface Lecture {
  id: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  title: string;
  content: string;
  date: string;
  department: Department;
}

export interface ReportLine {
  id: string;
  text: string;
  fontSize: number;
  align: 'left' | 'center' | 'right';
  dir: 'ltr' | 'rtl';
}

export interface AppNotification {
  id: string;
  from: string;
  to: string;
  department?: Department;
  type: 'APPROVAL_REQUEST' | 'FILE_SHARED';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  title: string;
  content: any;
  date: string;
}

export interface LibraryFile {
  id: string;
  code: string; // NXT-XXXX
  title: string;
  department: Department;
  type: string;
  url?: string;
  content?: string;
  date: string;
}

export interface ArchiveItem {
  id: string;
  code: string; // XX-000
  title: string;
  content: string;
  date: string;
}

export interface Project {
  id: string;
  code: string; // nxt-0000
  title: string;
  employeeName?: string;
  hoursNeeded?: number;
  budget?: number;
  priority: 'NORMAL' | 'IMPORTANT' | 'URGENT';
  status: 'TOTAL' | 'PENDING' | 'CANCELLED' | 'IN_PROGRESS' | 'COMPLETED';
  date: string;
}

export interface DailyAchievement {
  id: string;
  projectCode: string;
  employeeName: string;
  hours: number;
  budget: number;
  priority: string;
  date: string;
}
