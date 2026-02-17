
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import EmployeeList from './components/Employees/EmployeeList';
import EmployeeDetail from './components/Employees/EmployeeDetail';
import SalaryManagementView from './components/Employees/SalaryManagementView';
import OvertimeView from './components/Overtime/OvertimeView';
import DeductionView from './components/Deductions/DeductionView';
import LeaveManagement from './components/Leaves/LeaveManagement';
import SalaryCalculationView from './components/Payroll/SalaryCalculationView';
import LoanManagementView from './components/Loans/LoanManagementView';
import ReportsView from './components/Reports/ReportsView';
import BackupView from './components/Settings/BackupView';
import PersonnelPortal from './components/Personnel/PersonnelPortal';
import RequestManagementView from './components/Requests/RequestManagementView';
import QRAttendanceScanner from './components/Attendance/QRAttendanceScanner';
import AttendanceReports from './components/Attendance/AttendanceReports';
import BulkAttendanceEntry from './components/Attendance/BulkAttendanceEntry';
import { Employee, DashboardNote, Leave, OvertimeRecord, Loan, Advance, DeductionRecord, PersonnelRequest, SgkCategory, AttendanceLog, SyncSettings } from './types';

const STORAGE_KEY = 'simetri_ofis_data_v1';

const App: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_employees');
    const data: Employee[] = saved ? JSON.parse(saved) : [];
    return data.map(e => ({
      ...e,
      sgkCategory: e.sgkCategory || (e.isSgkRegistered ? SgkCategory.REGISTERED : SgkCategory.UNREGISTERED)
    }));
  });
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_attendance');
    return saved ? JSON.parse(saved) : [];
  });
  const [notes, setNotes] = useState<DashboardNote[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_notes');
    return saved ? JSON.parse(saved) : [];
  });
  const [leaves, setLeaves] = useState<Leave[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_leaves');
    return saved ? JSON.parse(saved) : [];
  });
  const [overtimeRecords, setOvertimeRecords] = useState<OvertimeRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_overtime');
    return saved ? JSON.parse(saved) : [];
  });
  const [deductionRecords, setDeductionRecords] = useState<DeductionRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_deductions');
    return saved ? JSON.parse(saved) : [];
  });
  const [loans, setLoans] = useState<Loan[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_loans');
    return saved ? JSON.parse(saved) : [];
  });
  const [advances, setAdvances] = useState<Advance[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_advances');
    return saved ? JSON.parse(saved) : [];
  });
  const [personnelRequests, setPersonnelRequests] = useState<PersonnelRequest[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_requests');
    return saved ? JSON.parse(saved) : [];
  });

  // Senkronizasyon Ayarları
  const [syncSettings, setSyncSettings] = useState<SyncSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_sync');
    return saved ? JSON.parse(saved) : { isAutoSyncEnabled: false, orgKey: '', deviceRole: 'MANAGER' };
  });

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncStatus, setLastSyncStatus] = useState<'SUCCESS' | 'ERROR' | 'IDLE'>('IDLE');

  // LocalStorage Kayıtları
  useEffect(() => { localStorage.setItem(STORAGE_KEY + '_employees', JSON.stringify(employees)); }, [employees]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY + '_attendance', JSON.stringify(attendanceLogs)); }, [attendanceLogs]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY + '_notes', JSON.stringify(notes)); }, [notes]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY + '_leaves', JSON.stringify(leaves)); }, [leaves]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY + '_overtime', JSON.stringify(overtimeRecords)); }, [overtimeRecords]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY + '_deductions', JSON.stringify(deductionRecords)); }, [deductionRecords]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY + '_loans', JSON.stringify(loans)); }, [loans]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY + '_advances', JSON.stringify(advances)); }, [advances]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY + '_requests', JSON.stringify(personnelRequests)); }, [personnelRequests]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY + '_sync', JSON.stringify(syncSettings)); }, [syncSettings]);

  // Canlı Senkronizasyon Fonksiyonu
  const performSync = useCallback(async () => {
    if (!syncSettings.isAutoSyncEnabled || !syncSettings.orgKey) return;
    setIsSyncing(true);
    try {
      const remoteDataRaw = localStorage.getItem(`sync_bridge_${syncSettings.orgKey}`);
      if (remoteDataRaw) {
        const remoteData = JSON.parse(remoteDataRaw);
        const existingLogIds = new Set(attendanceLogs.map(l => l.id));
        const newLogsFromRemote = (remoteData.attendanceLogs || []).filter((l: any) => !existingLogIds.has(l.id));
        if (newLogsFromRemote.length > 0) {
           setAttendanceLogs(prev => [...newLogsFromRemote, ...prev]);
        }
      }
      localStorage.setItem(`sync_bridge_${syncSettings.orgKey}`, JSON.stringify({
        attendanceLogs,
        lastUpdated: new Date().toISOString()
      }));
      setLastSyncStatus('SUCCESS');
      setSyncSettings(prev => ({ ...prev, lastSyncTime: new Date().toLocaleTimeString() }));
    } catch (e) {
      setLastSyncStatus('ERROR');
    } finally {
      setIsSyncing(false);
    }
  }, [syncSettings, attendanceLogs]);

  useEffect(() => {
    let interval: any;
    if (syncSettings.isAutoSyncEnabled && syncSettings.deviceRole === 'MANAGER') {
      interval = setInterval(performSync, 30000);
    }
    return () => clearInterval(interval);
  }, [syncSettings.isAutoSyncEnabled, syncSettings.deviceRole, performSync]);

  const handleUpdateEmployee = (updatedEmp: Employee) => {
    setEmployees(prev => prev.map(emp => emp.id === updatedEmp.id ? updatedEmp : emp));
  };

  const handleUpdateEmployeesBulk = (updatedEmps: Employee[]) => {
    setEmployees(updatedEmps);
  };

  const handleApproveRequest = (req: PersonnelRequest) => {
    setPersonnelRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: 'APPROVED' } : r));
    const today = new Date();
    
    if (req.type === 'ADVANCE' && req.amount) {
      setAdvances(prev => [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        employeeId: req.employeeId,
        employeeName: req.employeeName,
        amount: req.amount!,
        date: today.toISOString().split('T')[0],
        description: `Talep Üzerine Onaylanan Avans: ${req.description}`
      }]);
    } else if (req.type === 'LEAVE' && req.startDate && req.endDate) {
      const start = new Date(req.startDate!);
      const end = new Date(req.endDate!);
      const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      const isUnpaid = req.leaveType === 'UNPAID';
      setLeaves(prev => [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        employeeId: req.employeeId,
        employeeName: `${req.employeeName}`,
        type: isUnpaid ? 'UNPAID' : 'ANNUAL',
        startDate: req.startDate!,
        endDate: req.endDate!,
        days: diff,
        status: isUnpaid ? 'APPROVED' : 'COMPLETED',
        description: `Portal Talebi: ${req.description}`,
        isPaid: !isUnpaid
      }]);
      if (isUnpaid) {
        setDeductionRecords(prev => {
          const newDeductions = [...prev];
          let current = new Date(start);
          while (current <= end) {
            const year = current.getFullYear();
            const month = current.getMonth();
            const day = current.getDate();
            const existingIdx = newDeductions.findIndex(d => d.employeeId === req.employeeId && d.year === year && d.month === month);
            if (existingIdx > -1) {
              newDeductions[existingIdx] = {
                ...newDeductions[existingIdx],
                dailyHours: { ...newDeductions[existingIdx].dailyHours, [day]: (newDeductions[existingIdx].dailyHours[day] || 0) + 9 }
              };
            } else {
              newDeductions.push({ employeeId: req.employeeId, year, month, dailyHours: { [day]: 9 } });
            }
            current.setDate(current.getDate() + 1);
          }
          return newDeductions;
        });
      }
    } else if (req.type === 'OVERTIME' && req.hours) {
      setOvertimeRecords(prev => {
        const year = today.getFullYear();
        const month = today.getMonth();
        const day = today.getDate();
        const existing = prev.find(r => r.employeeId === req.employeeId && r.year === year && r.month === month);
        if (existing) {
          return prev.map(r => r === existing ? { ...r, dailyHours: { ...r.dailyHours, [day]: (r.dailyHours[day] || 0) + req.hours! } } : r);
        } else {
          return [...prev, { employeeId: req.employeeId, year, month, dailyHours: { [day]: req.hours! } }];
        }
      });
    }
    alert(`${req.employeeName} kişisinin talebi onaylandı.`);
  };

  const handleRejectRequest = (id: string) => {
    setPersonnelRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'REJECTED' } : r));
  };

  const pendingCount = personnelRequests.filter(r => r.status === 'PENDING').length;

  return (
    <HashRouter>
      <Routes>
        <Route path="/portal" element={
          <PersonnelPortal 
            employees={employees} 
            allRequests={personnelRequests}
            allLeaves={leaves}
            onSubmitRequest={(req) => setPersonnelRequests(prev => [req, ...prev])}
            onUpdateProfile={handleUpdateEmployee}
            onClose={() => window.location.hash = '/'}
          />
        } />
        
        <Route path="/attendance" element={
          <QRAttendanceScanner 
            employees={employees} 
            logs={attendanceLogs} 
            onLog={(log) => {
              setAttendanceLogs(prev => [log, ...prev]);
              if (syncSettings.isAutoSyncEnabled && syncSettings.deviceRole === 'KIOSK') {
                 performSync();
              }
            }} 
          />
        } />

        <Route path="/*" element={
          <Layout 
            onOpenPortal={() => window.location.hash = '/portal'} 
            pendingRequestCount={pendingCount}
            syncStatus={isSyncing ? 'SYNCING' : (syncSettings.isAutoSyncEnabled ? 'ONLINE' : 'OFFLINE')}
          >
            <Routes>
              <Route path="/" element={<Dashboard employees={employees} notes={notes} setNotes={setNotes} />} />
              <Route path="/employees" element={
                <EmployeesPage 
                  employees={employees} 
                  onAdd={(newEmp) => setEmployees(prev => [newEmp, ...prev])} 
                  onUpdate={handleUpdateEmployee}
                  onBulkImport={(newEmps) => setEmployees(prev => [...newEmps, ...prev])} 
                />
              } />
              <Route path="/employee-management" element={
                <SalaryManagementView 
                  employees={employees} 
                  onUpdateBulk={handleUpdateEmployeesBulk}
                />
              } />
              <Route path="/requests" element={
                <RequestManagementView 
                  requests={personnelRequests} 
                  employees={employees} 
                  onApprove={handleApproveRequest}
                  onReject={handleRejectRequest}
                />
              } />
              <Route path="/overtime" element={<OvertimeView employees={employees} overtimeRecords={overtimeRecords} setOvertimeRecords={setOvertimeRecords} />} />
              <Route path="/deductions" element={<DeductionView employees={employees} deductionRecords={deductionRecords} setDeductionRecords={setDeductionRecords} />} />
              <Route path="/leaves" element={<LeaveManagement employees={employees} leaves={leaves} setLeaves={setLeaves} />} />
              <Route path="/puantaj" element={
                <SalaryCalculationView 
                  employees={employees} 
                  leaves={leaves} 
                  overtimeRecords={overtimeRecords} 
                  deductionRecords={deductionRecords} 
                  loans={loans} 
                  advances={advances} 
                  attendanceLogs={attendanceLogs}
                  onUpdateEmployees={setEmployees} 
                  onUpdateAdvances={setAdvances} 
                  onUpdateLoans={setLoans}
                />
              } />
              <Route path="/loans" element={<LoanManagementView employees={employees} loans={loans} setLoans={setLoans} advances={advances} setAdvances={setAdvances} />} />
              <Route path="/reports" element={<ReportsView employees={employees} overtimeRecords={overtimeRecords} leaves={leaves} />} />
              <Route path="/attendance-reports" element={<AttendanceReports employees={employees} logs={attendanceLogs} />} />
              <Route path="/bulk-attendance" element={
                <BulkAttendanceEntry 
                  employees={employees} 
                  logs={attendanceLogs} 
                  onUpdateLogs={(newLogs) => {
                    setAttendanceLogs(newLogs);
                    if (syncSettings.isAutoSyncEnabled) performSync();
                  }} 
                />
              } />
              <Route path="/backup" element={
                <BackupView 
                  data={{ employees, notes, leaves, overtimeRecords, deductionRecords, loans, advances, attendanceLogs }} 
                  setters={{ setEmployees, setNotes, setLeaves, setOvertimeRecords, setDeductionRecords, setLoans, setAdvances, setAttendanceLogs }}
                  syncSettings={syncSettings}
                  setSyncSettings={setSyncSettings}
                  onManualSync={performSync}
                />
              } />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </HashRouter>
  );
};

const EmployeesPage: React.FC<{employees: Employee[], onAdd: (e: Employee) => void, onUpdate: (e: Employee) => void, onBulkImport: (es: Employee[]) => void}> = ({ employees, onAdd, onUpdate, onBulkImport }) => {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  if (selectedEmployee) return <EmployeeDetail employee={selectedEmployee} onBack={() => setSelectedEmployee(null)} onUpdate={onUpdate} />;
  return <EmployeeList employees={employees} onSelect={setSelectedEmployee} onAdd={onAdd} onUpdate={onUpdate} onBulkImport={onBulkImport} />;
};

export default App;
