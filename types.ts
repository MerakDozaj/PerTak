
export enum EmployeeStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  LEAVE = 'LEAVE'
}

export enum MaritalStatus {
  SINGLE = 'Bekar',
  MARRIED = 'Evli'
}

export enum Gender {
  MALE = 'Erkek',
  FEMALE = 'Kadın'
}

export enum SgkCategory {
  REGISTERED = 'SGK\'lı Çalışan',
  UNREGISTERED = 'SGK\'sız Çalışan',
  OTHER = 'SGK\'lı Diğer (Emekli vb.)'
}

export interface SyncSettings {
  isAutoSyncEnabled: boolean;
  orgKey: string;
  lastSyncTime?: string;
  deviceRole: 'KIOSK' | 'MANAGER';
}

export interface EmployeeDocument {
  id: string;
  name: string;
  status: 'UPLOADED' | 'MISSING';
  uploadDate?: string;
  fileType?: string;
  isRequired: boolean;
  data?: string; 
}

export interface Zimmet {
  id: string;
  category: 'Araç' | 'Telefon' | 'Bilgisayar' | 'Diğer';
  brandModel: string;
  serialNumber: string; 
  deliveryDate: string;
  description?: string;
}

export interface AttendanceLog {
  id: string;
  employeeId: string;
  employeeName: string;
  type: 'IN' | 'OUT';
  timestamp: string;
  date: string; // YYYY-MM-DD
}

export interface Employee {
  id: string;
  sicilNo: string;
  firstName: string;
  lastName: string;
  photo?: string; 
  tcNo: string;
  birthDate: string;
  maritalStatus: MaritalStatus;
  gender: Gender;
  education: string; 
  phone: string;
  email: string;
  address: string;
  iban: string; 
  emergencyContactPhone: string; 
  department: string;
  title: string;
  branch: string;
  startDate: string; 
  sgkStartDate: string; 
  endDate?: string; 
  exitReason?: string; 
  workType: 'FULL_TIME' | 'PART_TIME';
  grossSalary: number; 
  officialSalary: number; 
  status: EmployeeStatus;
  sgkNo: string;
  isSgkRegistered: boolean; 
  sgkCategory: SgkCategory;
  isForeign: boolean; 
  workPermitStartDate?: string; 
  workPermitEndDate?: string; 
  disabilityPercent: number;
  documents?: EmployeeDocument[];
  zimmetler?: Zimmet[];
  carryOverBalance?: number; 
  portalPin?: string;
}

export type RequestType = 'LEAVE' | 'ADVANCE' | 'OVERTIME';
export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface PersonnelRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  type: RequestType;
  leaveType?: 'ANNUAL' | 'UNPAID';
  amount?: number; 
  hours?: number; 
  startDate?: string; 
  endDate?: string; 
  days?: number; 
  description: string;
  status: RequestStatus;
  createdAt: string;
}

export interface OvertimeRecord {
  employeeId: string;
  year: number;
  month: number;
  dailyHours: { [day: number]: number }; 
}

export interface DeductionRecord {
  employeeId: string;
  year: number;
  month: number;
  dailyHours: { [day: number]: number }; 
}

export interface DashboardNote {
  id: string;
  content: string;
  employeeId?: string;
  employeeName?: string;
  targetDate: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface SalaryCalculationRecord {
  id: string;
  employeeName: string;
  title: string;
  startDate: string;
  baseSalary: number;
  workedDays: number;
  overtimeHours50: number;
  hourlyDeduction: number;
  debtDeduction: number;
  advancePayment: number;
  handPayment: number;
  bankPayment: number; 
  leavePayment: number; 
  previousBalance: number; 
}

export type LeaveType = 'ANNUAL' | 'SICK' | 'UNPAID' | 'EXCUSE' | 'PAYOUT';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED' | 'PAID_OUT';

export interface Leave {
  id: string;
  employeeId: string;
  employeeName: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  status: LeaveStatus;
  description?: string;
  isPaid?: boolean;
  entitlementYear?: number; 
}

export interface Loan {
  id: string;
  employeeId: string;
  employeeName: string;
  totalAmount: number;
  monthlyInstallment: number; 
  remainingAmount: number;
  date: string;
  description: string;
  status: 'ACTIVE' | 'PAID' | 'CANCELLED';
}

export interface Advance {
  id: string;
  employeeId: string;
  employeeName: string;
  amount: number;
  date: string;
  description: string;
}

export interface PayrollResult {
  gross: number;
  sgkEmployee: number;
  unemploymentEmployee: number;
  incomeTaxBase: number;
  incomeTax: number;
  stampTax: number;
  minWageExemptionIncome: number;
  minWageExemptionStamp: number;
  netSalary: number;
  employerSgk: number;
  employerUnemployment: number;
  totalCost: number;
}
