import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './shared/NexoraUI.css';
import './Dashboard.css';
import './DashboardPremium.css';
import NexoraBrand from './shared/NexoraBrand';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

function readSavedEmployee() {
  try {
    const savedEmployee = sessionStorage.getItem('hrmsEmployee');
    return savedEmployee ? JSON.parse(savedEmployee) : null;
  } catch {
    return null;
  }
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getLocalTimeString(date = new Date()) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
}

function formatDate(date) {
  if (!date) return '—';
  const parsedDate = new Date(`${date}T12:00:00`);
  return Number.isNaN(parsedDate.getTime())
    ? date
    : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(parsedDate);
}

function formatTime(time) {
  if (!time) return '—';
  const [hours, minutes] = String(time).split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time;
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(date);
}

function getInitials(name = 'Employee') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'E';
}

function Icon({ name, size = 18 }) {
  const paths = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    employees: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    attendance: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    payroll: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h3" /></>,
    reports: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-5 5" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1A8 8 0 0 1 7 13l-1.8-.3V9.9L7 9.6a8 8 0 0 1 .8-1.5L7.1 6.4 9.5 5l1.1 1.4a8 8 0 0 1 1.8-.2l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1 .2 1.8l1.8.3v2.8l-1.8.3a8 8 0 0 1-.8 1.5" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

const CHART_COLORS = ['#635bdb', '#31a58a', '#f0a45d', '#6595e8', '#d9759e', '#97a3b5'];
const formatCurrency = (amount) => amount === null || amount === undefined || amount === '' || !Number.isFinite(Number(amount))
  ? '—'
  : new Intl.NumberFormat(undefined, { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(amount));
function downloadCsv(filename, rows) {
  const contents = rows.map((row) => row.map((value) => {
    const text = String(value ?? '');
    const safeText = typeof value === 'string' && /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safeText.replaceAll('"', '""')}"`;
  }).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([contents], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(() => location.state?.employee || readSavedEmployee());
  const [allEmployees, setAllEmployees] = useState([]);
  const [employeesLoading, setEmployeesLoading] = useState(true);
  const [attendance, setAttendance] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  const [monthlySummary, setMonthlySummary] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());

  const [attendanceAction, setAttendanceAction] = useState('');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [activeTab, setActiveTab] = useState('overview');
  const [empSubTab, setEmpSubTab] = useState('manage');
  const [nightMode, setNightMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [stackFilter, setStackFilter] = useState('ALL');
  const [designationFilter, setDesignationFilter] = useState('ALL');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [viewingEmp, setViewingEmp] = useState(null);

  // Add / Edit Employee Modal
  const [showEmpModal, setShowEmpModal] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);
  const [empForm, setEmpForm] = useState({ empId: '', empName: '', email: '', designation: '', stack: '', password: '' });
  const [empSaving, setEmpSaving] = useState(false);

  // Payroll state
  const [salaryForm, setSalaryForm] = useState({ basicSalary: '', hra: '', otherAllowance: '', pf: '', esi: '' });
  const [payrollHistory, setPayrollHistory] = useState([]);
  const [payrollLoading, setPayrollLoading] = useState(true);
  const [workingDays, setWorkingDays] = useState('');
  const [payrollSaving, setPayrollSaving] = useState(false);

  const employeeId = employee?.empId;

  const loadAllEmployees = useCallback(async () => {
    setEmployeesLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/v1/user/api/`);
      if (!res.ok) throw new Error(`Employee directory could not be loaded (${res.status}).`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Employee service returned an unexpected directory response.');
      setAllEmployees(data);
    } catch (error) {
      setErrorMsg(error instanceof TypeError ? 'Could not connect to the employee service.' : error.message);
    } finally {
      setEmployeesLoading(false);
    }
  }, []);

  const loadAttendance = useCallback(async () => {
    if (!employeeId) return;
    setAttendanceLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/v1/user/attendance/by-employee/${encodeURIComponent(employeeId)}`);
      if (!res.ok) throw new Error(`Attendance records could not be loaded (${res.status}).`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Attendance service returned an unexpected response.');
      setAttendance(data);
    } catch (error) {
      setErrorMsg(error instanceof TypeError ? 'Could not connect to the attendance service.' : error.message);
    } finally {
      setAttendanceLoading(false);
    }
  }, [employeeId]);

  const loadMonthlyAttendance = useCallback(async () => {
    if (!employeeId) return;
    setMonthlySummary(null);
    try {
      const res = await fetch(
        `${API_BASE_URL}/v1/user/attendance/employee/${encodeURIComponent(employeeId)}/monthly?month=${selectedMonth}&year=${selectedYear}`
      );
      if (res.ok) {
        const data = await res.json();
        setMonthlySummary(data);
      } else if (res.status !== 404) throw new Error(`Monthly attendance could not be loaded (${res.status}).`);
    } catch (error) {
      setErrorMsg(error instanceof TypeError ? 'Could not connect to the monthly attendance service.' : error.message);
    }
  }, [employeeId, selectedMonth, selectedYear]);

  const loadPayrollData = useCallback(async () => {
    if (!employeeId) return;
    setPayrollLoading(true);
    try {
      const [structRes, histRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/payroll/structure/${encodeURIComponent(employeeId)}`),
        fetch(`${API_BASE_URL}/api/payroll/history/${encodeURIComponent(employeeId)}`)
      ]);
      if ((!structRes.ok && structRes.status !== 404) || (!histRes.ok && histRes.status !== 404)) {
        throw new Error(`Payroll data could not be loaded (${!structRes.ok && structRes.status !== 404 ? structRes.status : histRes.status}).`);
      }
      if (structRes.ok) {
        const s = await structRes.json();
        if (!s || typeof s !== 'object') throw new Error('Payroll service returned an unexpected salary structure.');
        setSalaryForm({
          basicSalary: s.basicSalary ?? '',
          hra: s.hra ?? '',
          otherAllowance: s.otherAllowance ?? '',
          pf: s.pf ?? '',
          esi: s.esi ?? ''
        });
      }
      if (histRes.ok) {
        const h = await histRes.json();
        if (!Array.isArray(h)) throw new Error('Payroll service returned an unexpected history response.');
        setPayrollHistory(h);
      }
    } catch (error) {
      setErrorMsg(error instanceof TypeError ? 'Could not connect to the payroll service.' : error.message);
    } finally {
      setPayrollLoading(false);
    }
  }, [employeeId]);

  useEffect(() => {
    if (!employeeId) {
      navigate('/Login', { replace: true });
      return;
    }
    const requestId = window.setTimeout(() => {
      loadAllEmployees();
      loadAttendance();
      loadMonthlyAttendance();
      loadPayrollData();
    }, 0);
    return () => window.clearTimeout(requestId);
  }, [employeeId, loadAllEmployees, loadAttendance, loadMonthlyAttendance, loadPayrollData, navigate]);

  const handleMarkAttendance = async (actionType) => {
    setAttendanceAction(actionType);
    setErrorMsg('');
    setNotice('');
    try {
      const now = new Date();
      const payload = {
        empId: employeeId,
        attendancedate: getLocalDateString(now),
        status: 'PRESENT',
        ...(actionType === 'checkin'
          ? { checkInTime: getLocalTimeString(now) }
          : { checkOutTime: getLocalTimeString(now) })
      };
      const res = await fetch(`${API_BASE_URL}/v1/user/attendance/markattendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Failed to mark attendance');
      }
      setNotice(actionType === 'checkin' ? 'Checked in successfully!' : 'Checked out successfully!');
      await Promise.all([loadAttendance(), loadMonthlyAttendance()]);
    } catch (err) {
      setErrorMsg(err.message || 'Could not mark attendance.');
    } finally {
      setAttendanceAction('');
    }
  };

  const openAddModal = () => {
    setEditingEmp(null);
    setEmpForm({ empId: '', empName: '', email: '', designation: '', stack: '', password: '' });
    setShowEmpModal(true);
  };

  const openEditModal = (emp) => {
    setEditingEmp(emp);
    setEmpForm({
      empId: emp.empId,
      empName: emp.empName || '',
      email: emp.email || '',
      designation: emp.designation || '',
      stack: emp.stack || '',
      password: ''
    });
    setShowEmpModal(true);
  };

  const handleSaveEmployee = async (e) => {
    e.preventDefault();
    setEmpSaving(true);
    setErrorMsg('');
    setNotice('');
    try {
      if (!editingEmp && (!Number.isSafeInteger(Number(empForm.empId)) || Number(empForm.empId) <= 0)) {
        throw new Error('Enter a valid numeric employee ID.');
      }
      if (![empForm.empName, empForm.email, empForm.designation, empForm.stack].every((value) => value.trim())) {
        throw new Error('Complete all required employee details before saving.');
      }
      if (editingEmp) {
        const res = await fetch(`${API_BASE_URL}/v1/user/api/updatebyid/${encodeURIComponent(editingEmp.empId)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            empName: empForm.empName.trim(),
            email: empForm.email.trim(),
            designation: empForm.designation.trim(),
            stack: empForm.stack.trim()
          })
        });
        if (!res.ok) throw new Error('Failed to update employee');
        setNotice(`Updated ${empForm.empName} successfully.`);
        if (editingEmp.empId === employeeId) {
          const updated = { ...employee, empName: empForm.empName, email: empForm.email, designation: empForm.designation, stack: empForm.stack };
          setEmployee(updated);
          sessionStorage.setItem('hrmsEmployee', JSON.stringify(updated));
        }
      } else {
        const res = await fetch(`${API_BASE_URL}/v1/user/api/addemp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            empId: Number(empForm.empId),
            empName: empForm.empName.trim(),
            email: empForm.email.trim(),
            designation: empForm.designation.trim(),
            stack: empForm.stack.trim(),
            password: empForm.password
          })
        });
        if (!res.ok) {
          const txt = await res.text();
          throw new Error(txt || 'Failed to add employee');
        }
        setNotice(`Added ${empForm.empName} successfully.`);
      }
      setShowEmpModal(false);
      await loadAllEmployees();
    } catch (err) {
      setErrorMsg(err.message || 'Could not save employee.');
    } finally {
      setEmpSaving(false);
    }
  };

  const handleDeleteEmployee = async (emp) => {
    if (!window.confirm(`Delete employee ${emp.empName} (ID: ${emp.empId})?`)) return;
    setErrorMsg('');
    setNotice('');
    try {
      const res = await fetch(`${API_BASE_URL}/v1/user/api/deletebyid/${encodeURIComponent(emp.empId)}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete employee');
      setNotice(`Deleted ${emp.empName}.`);
      await loadAllEmployees();
    } catch (err) {
      setErrorMsg(err.message || 'Could not delete employee.');
    }
  };

  const handleSaveStructure = async (e) => {
    e.preventDefault();
    setPayrollSaving(true);
    setErrorMsg('');
    setNotice('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/payroll/structure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId,
          basicSalary: Number(salaryForm.basicSalary),
          hra: Number(salaryForm.hra),
          otherAllowance: Number(salaryForm.otherAllowance),
          pf: Number(salaryForm.pf),
          esi: Number(salaryForm.esi)
        })
      });
      if (!res.ok) throw new Error('Failed to save salary structure');
      setNotice('Salary structure saved!');
      await loadPayrollData();
    } catch (err) {
      setErrorMsg(err.message || 'Could not save salary structure.');
    } finally {
      setPayrollSaving(false);
    }
  };

  const handleCalculatePayroll = async () => {
    if (!Number.isInteger(workingDays) || workingDays < 1 || workingDays > 31) {
      setErrorMsg('Enter total working days between 1 and 31.');
      return;
    }
    const salaryComponents = Object.values(salaryForm);
    if (salaryComponents.some((value) => value === '' || !Number.isFinite(Number(value)) || Number(value) < 0)) {
      setErrorMsg('Complete the salary structure with valid non-negative amounts before calculating payroll.');
      return;
    }
    setPayrollSaving(true);
    setErrorMsg('');
    setNotice('');
    try {
      const structureResponse = await fetch(`${API_BASE_URL}/api/payroll/structure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId,
          basicSalary: Number(salaryForm.basicSalary),
          hra: Number(salaryForm.hra),
          otherAllowance: Number(salaryForm.otherAllowance),
          pf: Number(salaryForm.pf),
          esi: Number(salaryForm.esi)
        })
      });
      if (!structureResponse.ok) throw new Error('Failed to save salary structure before calculation.');
      const res = await fetch(
        `${API_BASE_URL}/api/payroll/calculate-from-attendance?employeeId=${encodeURIComponent(employeeId)}&month=${selectedMonth}&year=${selectedYear}&totalWorkingDays=${workingDays}`,
        { method: 'POST' }
      );
      if (!res.ok) throw new Error('Failed to calculate payroll');
      setNotice('Payroll calculated from attendance!');
      await loadPayrollData();
    } catch (err) {
      setErrorMsg(err.message || 'Could not calculate payroll.');
    } finally {
      setPayrollSaving(false);
    }
  };

  const handleSignOut = () => {
    sessionStorage.removeItem('hrmsEmployee');
    navigate('/Login', { replace: true });
  };

  const employeeName = employee?.empName || 'Employee';
  const initials = getInitials(employeeName);
  const today = getLocalDateString();
  const todayAttendance = attendance.find((r) => r.attendancedate === today);

  // Derived analytics from live backend data
  const stackGroups = useMemo(() => {
    const map = {};
    allEmployees.forEach((emp) => {
      const key = (emp.stack || 'General').trim();
      if (!map[key]) map[key] = [];
      map[key].push(emp);
    });
    return Object.entries(map).map(([name, members], idx) => ({
      name,
      count: members.length,
      members,
      color: CHART_COLORS[idx % CHART_COLORS.length]
    }));
  }, [allEmployees]);

  const maxStackCount = useMemo(
    () => Math.max(1, ...stackGroups.map((g) => g.count)),
    [stackGroups]
  );

  const filteredEmployees = useMemo(() => {
    return allEmployees.filter((emp) => {
      const matchesStack = stackFilter === 'ALL' || (emp.stack || 'General') === stackFilter;
      const matchesDesignation = designationFilter === 'ALL' || (emp.designation || 'Unassigned') === designationFilter;
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        !q ||
        String(emp.empName || '').toLowerCase().includes(q) ||
        String(emp.designation || '').toLowerCase().includes(q) ||
        String(emp.stack || '').toLowerCase().includes(q) ||
        String(emp.empId || '').includes(q);
      return matchesStack && matchesDesignation && matchesQuery;
    });
  }, [allEmployees, designationFilter, searchQuery, stackFilter]);

  const designations = useMemo(
    () => [...new Set(allEmployees.map((emp) => emp.designation || 'Unassigned'))].sort(),
    [allEmployees]
  );
  const filteredAttendance = useMemo(
    () => attendance.filter((record) => {
      if (!record.attendancedate) return false;
      const [year, month] = record.attendancedate.split('-').map(Number);
      return month === selectedMonth && year === selectedYear;
    }),
    [attendance, selectedMonth, selectedYear]
  );

  const weekActivity = useMemo(() => {
    const todayDate = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(todayDate);
      d.setDate(todayDate.getDate() - (6 - i));
      const key = getLocalDateString(d);
      const rec = attendance.find((r) => r.attendancedate === key);
      return {
        key,
        dayName: new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(d),
        dayNum: d.getDate(),
        isToday: key === today,
        present: rec?.status === 'PRESENT'
      };
    });
  }, [attendance, today]);

  const presentCount = monthlySummary?.presentDays ?? filteredAttendance.filter((a) => a.status === 'PRESENT').length;
  const pageTitle = { overview: 'Dashboard', employees: 'Employees', attendance: 'Attendance', payroll: 'Payroll', reports: 'Reports', settings: 'Settings' }[activeTab];
  const latestPayroll = payrollHistory.slice().sort((a, b) => (Number(b.year) * 100 + Number(b.month)) - (Number(a.year) * 100 + Number(a.month)))[0];
  const sortedPayrollHistory = payrollHistory.slice().sort((a, b) => (Number(b.year) * 100 + Number(b.month)) - (Number(a.year) * 100 + Number(a.month)));
  const selectedPayrollHistory = sortedPayrollHistory.filter((record) => Number(record.month) === selectedMonth && Number(record.year) === selectedYear);

  return (
    <div className={`hrms-shell ${nightMode ? 'hrms-dark' : ''} ${sidebarCollapsed ? 'is-collapsed' : ''}`}>
      <aside className={`hrms-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="hrms-brand-wrap">
          <NexoraBrand />
          <button type="button" className="hrms-mobile-close" aria-label="Close navigation" onClick={() => setSidebarOpen(false)}><Icon name="close" /></button>
        </div>

        <nav className="hrms-nav" aria-label="Main navigation">
          <span className="hrms-nav-label">WORKSPACE</span>
          {[
            { id: 'overview', label: 'Dashboard', icon: 'dashboard' },
            { id: 'employees', label: 'Employees', icon: 'employees' },
            { id: 'attendance', label: 'Attendance', icon: 'attendance' },
            { id: 'payroll', label: 'Payroll', icon: 'payroll' },
            { id: 'reports', label: 'Reports', icon: 'reports' },
            { id: 'settings', label: 'Settings', icon: 'settings' }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={activeTab === item.id ? 'page' : undefined}
              className={`hrms-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
            >
              <span className="hrms-nav-icon"><Icon name={item.icon} /></span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="hrms-sidebar-profile">
          <div className="hrms-avatar">{initials}</div>
          <div className="hrms-user-meta"><strong>{employeeName}</strong><span>{employee?.designation || 'Employee'}</span></div>
        </div>
        <div className="hrms-sidebar-footer">
          <button type="button" className="hrms-nav-item" onClick={() => setNightMode((v) => !v)}>
            <span className="hrms-nav-icon"><Icon name={nightMode ? 'sun' : 'moon'} /></span>
            <span>{nightMode ? 'Light Mode' : 'Night Mode'}</span>
          </button>
          <button type="button" className="hrms-nav-item hrms-logout" onClick={handleSignOut}>
            <span className="hrms-nav-icon"><Icon name="logout" /></span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
      {sidebarOpen && <button className="hrms-sidebar-scrim" type="button" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}

      <div className="hrms-main">
        <header className="hrms-topbar">
          <div className="hrms-topbar-heading">
            <button type="button" className="hrms-collapse-toggle" aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!sidebarCollapsed} onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}><Icon name="menu" /></button>
            <button type="button" className="hrms-mobile-menu" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Icon name="menu" /></button>
            <div className="hrms-page-heading"><span>Workspace <Icon name="chevron" size={13} /></span><strong>{pageTitle}</strong></div>
          </div>
          <label className="hrms-search-box">
            <Icon name="search" size={17} />
            <input
              type="text"
              aria-label="Search employees"
              placeholder="Search employees, teams, ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>

          <div className="hrms-topbar-actions">
            <span className="hrms-current-date">{new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</span>
            <button
              type="button"
              className="hrms-btn hrms-btn-outline"
              disabled={Boolean(attendanceAction)}
              onClick={() => handleMarkAttendance(todayAttendance?.checkInTime && !todayAttendance?.checkOutTime ? 'checkout' : 'checkin')}
            >
              {attendanceAction
                ? 'Saving...'
                : todayAttendance?.checkInTime && !todayAttendance?.checkOutTime
                ? 'Check Out'
                : 'Check In'}
            </button>
            <button type="button" className="hrms-btn hrms-btn-primary" onClick={openAddModal}>
              <Icon name="plus" size={16} /> Add employee
            </button>
            <div className="hrms-profile-menu">
              <button type="button" className="hrms-user-pill" aria-expanded={profileMenuOpen} aria-haspopup="menu" onClick={() => setProfileMenuOpen((open) => !open)} title="Open profile menu">
                <div className="hrms-avatar">{initials}</div>
                <div className="hrms-user-meta">
                  <strong>{employeeName}</strong>
                  <span>{employee?.designation || 'Employee'}</span>
                </div>
                <Icon name="chevron" size={14} />
              </button>
              {profileMenuOpen && <div className="hrms-profile-dropdown" role="menu">
                <button type="button" role="menuitem" onClick={() => { setProfileMenuOpen(false); openEditModal(employee); }}>Edit profile</button>
                <button type="button" role="menuitem" onClick={handleSignOut}>Sign out</button>
              </div>}
            </div>
          </div>
        </header>

        {notice && <div className="hrms-alert hrms-alert-success" role="status">{notice}</div>}
        {errorMsg && <div className="hrms-alert hrms-alert-error" role="alert">{errorMsg}</div>}

        {activeTab === 'overview' && (
          <div className="hrms-content-grid">
            <div className="hrms-center-col">
              <div className="hrms-greeting">
                <div>
                  <span className="hrms-eyebrow">YOUR WORKSPACE / {new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</span>
                  <h1>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {employeeName.split(' ')[0]}.</h1>
                  <p>Here&apos;s what&apos;s happening across your workspace today.</p>
                </div>
              </div>

              <div className="hrms-kpi-grid">
                <div className="hrms-card hrms-kpi">
                  <span className="hrms-kpi-label">Total Employees</span>
                  <div className="hrms-kpi-row">
                    <strong>{employeesLoading ? '...' : allEmployees.length}</strong>
                    <span className="hrms-kpi-icon hrms-kpi-icon--violet"><Icon name="employees" size={18} /></span>
                  </div>
                  <span className="hrms-kpi-note">In your employee directory</span>
                </div>
                <div className="hrms-card hrms-kpi">
                  <span className="hrms-kpi-label">Your attendance</span>
                  <div className="hrms-kpi-row">
                    <strong>{todayAttendance?.checkOutTime ? 'Complete' : todayAttendance?.checkInTime ? 'Checked in' : 'Not started'}</strong>
                    <span className="hrms-kpi-icon hrms-kpi-icon--green"><Icon name="attendance" size={18} /></span>
                  </div>
                  <span className="hrms-kpi-note">{todayAttendance?.checkInTime ? `Since ${formatTime(todayAttendance.checkInTime)}` : 'Your status for today'}</span>
                </div>
                <div className="hrms-card hrms-kpi">
                  <span className="hrms-kpi-label">Days present</span>
                  <div className="hrms-kpi-row">
                    <strong>{presentCount}</strong>
                    <span className="hrms-kpi-icon hrms-kpi-icon--blue"><Icon name="attendance" size={18} /></span>
                  </div>
                  <span className="hrms-kpi-note">In the selected month</span>
                </div>
                <div className="hrms-card hrms-kpi">
                  <span className="hrms-kpi-label">Latest net pay</span>
                  <div className="hrms-kpi-row">
                    <strong className="hrms-kpi-sm">{formatCurrency(latestPayroll?.netSalary)}</strong>
                    <span className="hrms-kpi-icon hrms-kpi-icon--amber"><Icon name="payroll" size={18} /></span>
                  </div>
                  <span className="hrms-kpi-note">From your latest payroll record</span>
                </div>
              </div>

              <div className="hrms-charts-row">
                <div className="hrms-card">
                  <div className="hrms-card-head">
                    <div>
                      <h3>Understand Your Workforce</h3>
                      <p>Employee distribution by department</p>
                    </div>
                  </div>
                  <div className="hrms-pill-chart">
                    {stackGroups.length === 0 ? (
                      <p className="hrms-muted">No employee data yet.</p>
                    ) : (
                      stackGroups.slice(0, 6).map((g) => (
                        <div key={g.name} className="hrms-pill-col">
                          <span className="hrms-pill-val">{g.count}</span>
                          <div className="hrms-pill-track">
                            <div
                              className="hrms-pill-fill"
                              style={{
                                height: `${Math.max(18, Math.round((g.count / maxStackCount) * 100))}%`,
                                background: g.color
                              }}
                            />
                          </div>
                          <span className="hrms-pill-label" title={g.name}>
                            {g.name.length > 10 ? `${g.name.slice(0, 10)}…` : g.name}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="hrms-card">
                  <div className="hrms-card-head">
                    <div>
                      <h3>Department Split</h3>
                      <p>Teams represented in your directory</p>
                    </div>
                  </div>
                  <div className="hrms-donut-wrap">
                    <svg viewBox="0 0 120 120" className="hrms-donut-svg">
                      <circle cx="60" cy="60" r="46" fill="none" stroke="#eef2ff" strokeWidth="14" />
                      {(() => {
                        const total = Math.max(1, allEmployees.length);
                        const circumference = 2 * Math.PI * 46;
                        let offset = 0;
                        return stackGroups.map((g) => {
                          const dash = (g.count / total) * circumference;
                          const el = (
                            <circle
                              key={g.name}
                              cx="60"
                              cy="60"
                              r="46"
                              fill="none"
                              stroke={g.color}
                              strokeWidth="14"
                              strokeDasharray={`${dash} ${circumference - dash}`}
                              strokeDashoffset={-offset}
                              transform="rotate(-90 60 60)"
                            />
                          );
                          offset += dash;
                          return el;
                        });
                      })()}
                      <text x="60" y="57" textAnchor="middle" className="hrms-donut-num">{allEmployees.length}</text>
                      <text x="60" y="72" textAnchor="middle" className="hrms-donut-lbl">Employees</text>
                    </svg>
                    <div className="hrms-split-list">
                      {stackGroups.map((g) => (
                        <div key={g.name} className="hrms-split-item">
                          <div className="hrms-split-left">
                            <span className="hrms-dot" style={{ background: g.color }} />
                            <span>{g.name}</span>
                          </div>
                          <strong>{g.count}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="hrms-card">
                <div className="hrms-card-head">
                  <div>
                    <h3>Employee directory</h3>
                    <p>{filteredEmployees.length} employees matching your filters</p>
                  </div>
                  <button type="button" className="hrms-text-action" onClick={() => setActiveTab('employees')}>View directory <Icon name="chevron" size={14} /></button>
                </div>

                <div className="hrms-table-wrap">
                  <table className="hrms-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Designation</th>
                        <th>Stack</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEmployees.slice(0, 8).map((emp) => (
                        <tr key={emp.empId}>
                          <td><span className="hrms-id">#{emp.empId}</span></td>
                          <td>
                            <div className="hrms-emp-cell">
                              <span className="hrms-mini-avatar">{getInitials(emp.empName)}</span>
                              <span><strong>{emp.empName}</strong><small>{emp.email || 'Employee'}</small></span>
                            </div>
                          </td>
                          <td>{emp.designation || '—'}</td>
                          <td><span className="hrms-tag">{emp.stack || 'General'}</span></td>
                          <td>
                            <button type="button" className="hrms-icon-action" aria-label={`View ${emp.empName}`} onClick={() => setViewingEmp(emp)}><Icon name="more" size={17} /></button>
                          </td>
                        </tr>
                      ))}
                      {filteredEmployees.length === 0 && (
                        <tr><td colSpan="5" className="hrms-muted">{employeesLoading ? 'Loading employees...' : 'No matching employees found.'}</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Rail (Image 1) */}
            <aside className="hrms-right-rail">
              <div className="hrms-card">
                <div className="hrms-card-head">
                  <div><h3>Attendance overview</h3><p>Your last seven days</p></div>
                </div>
                <div className="hrms-week-strip">
                  {weekActivity.map((d) => (
                    <div key={d.key} className={`hrms-week-day ${d.isToday ? 'today' : ''}`}>
                      <span>{d.dayName}</span>
                      <strong>{d.dayNum}</strong>
                      <span className={`hrms-status-dot ${d.present ? 'present' : ''}`} />
                    </div>
                  ))}
                </div>
                <div className="hrms-attendance-chart" role="img" aria-label="Attendance records over the last seven days">
                  {weekActivity.map((day) => (
                    <div className="hrms-attendance-bar-group" key={`bar-${day.key}`} title={`${day.dayName}, ${day.dayNum}: ${day.present ? 'Attendance recorded' : 'No record'}`}>
                      <div className="hrms-attendance-bar-track"><span className={day.present ? 'is-present' : ''} /></div>
                      <small>{day.dayName}</small>
                    </div>
                  ))}
                </div>
              </div>

              <div className="hrms-card">
                <div className="hrms-card-head">
                  <div><h3>Recent attendance</h3><p>Latest records from your account</p></div>
                </div>
                <div className="hrms-activity-list">
                  {attendance.slice().sort((a, b) => String(b.attendancedate || '').localeCompare(String(a.attendancedate || ''))).slice(0, 4).map((record, index) => (
                    <div className="hrms-activity-item" key={record.id || `${record.attendancedate}-${index}`}>
                      <span className="hrms-activity-mark"><Icon name="attendance" size={15} /></span>
                      <span><strong>{formatDate(record.attendancedate)}</strong><small>{record.checkInTime ? `Checked in ${formatTime(record.checkInTime)}` : record.status || 'Attendance recorded'}</small></span>
                    </div>
                  ))}
                  {attendance.length === 0 && <p className="hrms-muted">{attendanceLoading ? 'Loading attendance...' : 'No attendance activity yet.'}</p>}
                </div>
                <button type="button" className="hrms-text-action hrms-activity-link" onClick={() => setActiveTab('attendance')}>Open attendance history <Icon name="chevron" size={14} /></button>
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'employees' && (
          <div className="hrms-card">
            <div className="hrms-card-head">
              <div>
                <h2>Employee Directory</h2>
                <p>Browse and manage your organization&apos;s employee records</p>
              </div>
              <div className="hrms-subtabs">
                <button
                  type="button"
                  className={empSubTab === 'manage' ? 'active' : ''}
                  onClick={() => setEmpSubTab('manage')}
                >
                  Manage Employees
                </button>
                <button
                  type="button"
                  className={empSubTab === 'org' ? 'active' : ''}
                  onClick={() => setEmpSubTab('org')}
                >
                  Organization Chart
                </button>
              </div>
            </div>

            {empSubTab === 'manage' ? (
              <>
              <div className="hrms-directory-toolbar">
                <span>{employeesLoading ? 'Loading directory...' : `${filteredEmployees.length} employees`}</span>
                <div className="hrms-filter-row">
                  <select className="hrms-select" aria-label="Filter by department" value={stackFilter} onChange={(e) => setStackFilter(e.target.value)}>
                    <option value="ALL">All departments</option>
                    {stackGroups.map((group) => <option key={group.name} value={group.name}>{group.name}</option>)}
                  </select>
                  <select className="hrms-select" aria-label="Filter by designation" value={designationFilter} onChange={(e) => setDesignationFilter(e.target.value)}>
                    <option value="ALL">All designations</option>
                    {designations.map((designation) => <option key={designation} value={designation}>{designation}</option>)}
                  </select>
                </div>
              </div>
              <div className="hrms-table-wrap">
                <table className="hrms-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Designation</th>
                      <th>Stack</th>
                      <th>Email</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((emp) => (
                      <tr key={emp.empId}>
                        <td><span className="hrms-id">#{emp.empId}</span></td>
                        <td><div className="hrms-emp-cell"><span className="hrms-mini-avatar">{getInitials(emp.empName)}</span><strong>{emp.empName}</strong></div></td>
                        <td>{emp.designation || '—'}</td>
                        <td><span className="hrms-tag">{emp.stack || 'General'}</span></td>
                        <td>{emp.email || '—'}</td>
                        <td>
                          <button type="button" className="hrms-link-btn" onClick={() => setViewingEmp(emp)}>View</button>
                          <button type="button" className="hrms-link-btn" onClick={() => openEditModal(emp)}>Edit</button>
                          <button type="button" className="hrms-link-btn danger" onClick={() => handleDeleteEmployee(emp)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                    {!employeesLoading && filteredEmployees.length === 0 && <tr><td colSpan="6" className="hrms-muted">{allEmployees.length ? 'No employees match your search and filters.' : 'No employee records available.'}</td></tr>}
                  </tbody>
                </table>
              </div>
              </>
            ) : (
              <div className="hrms-org-grid">
                {stackGroups.map((group) => (
                  <div key={group.name} className="hrms-org-col">
                    <div className="hrms-org-header" style={{ background: group.color }}>
                      {group.name} ({group.count})
                    </div>
                    <div className="hrms-org-cards">
                      {group.members.map((m) => (
                        <div key={m.empId} className="hrms-org-card">
                          <div className="hrms-mini-avatar">{getInitials(m.empName)}</div>
                          <div>
                            <strong>{m.empName}</strong>
                            <span>{m.designation || 'Team Member'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ATTENDANCE TAB */}
        {activeTab === 'attendance' && (
          <div className="hrms-card">
            <div className="hrms-card-head">
              <div>
                <h2>Attendance Records</h2>
                <p>Monthly filter &amp; daily check-in logs</p>
              </div>
              <div className="hrms-filter-row">
                <select className="hrms-select" aria-label="Attendance month" value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))}>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>{new Intl.DateTimeFormat(undefined, { month: 'long' }).format(new Date(2024, m - 1, 1))}</option>
                  ))}
                </select>
                <input
                  type="number"
                  className="hrms-input-sm"
                  aria-label="Attendance year"
                  min="2000"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="hrms-table-wrap">
              <table className="hrms-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceLoading ? (
                    <tr><td colSpan="4">Loading attendance...</td></tr>
                  ) : filteredAttendance.length === 0 ? (
                    <tr><td colSpan="4" className="hrms-muted">No attendance records found.</td></tr>
                  ) : (
                    filteredAttendance.map((rec, idx) => (
                      <tr key={rec.id || idx}>
                        <td>{formatDate(rec.attendancedate)}</td>
                        <td><span className="hrms-tag">{rec.status || '—'}</span></td>
                        <td>{formatTime(rec.checkInTime)}</td>
                        <td>{formatTime(rec.checkOutTime)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PAYROLL TAB */}
        {activeTab === 'payroll' && (
          <div className="hrms-center-col">
            <div className="hrms-card">
              <div className="hrms-card-head">
                <div>
                  <h2>Payroll Management</h2>
                  <p>Your salary structure and payroll history</p>
                </div>
                <div className="hrms-filter-row">
                  <input
                    type="number"
                    className="hrms-input-sm"
                    min="1"
                    max="31"
                    aria-label="Total working days"
                    placeholder="Working days"
                    required
                    value={workingDays}
                    onChange={(e) => setWorkingDays(Number(e.target.value))}
                    title="Total Working Days"
                  />
                  <button
                    type="button"
                    className="hrms-btn hrms-btn-primary"
                    disabled={payrollSaving}
                    onClick={handleCalculatePayroll}
                  >
                    {payrollSaving ? 'Calculating...' : 'Calculate From Attendance'}
                  </button>
                </div>
              </div>

              <div className="hrms-payroll-summary">
                <article><span>Latest payroll period</span><strong>{latestPayroll ? `${latestPayroll.month}/${latestPayroll.year}` : payrollLoading ? 'Loading...' : 'No records'}</strong></article>
                <article><span>Gross salary</span><strong>{formatCurrency(latestPayroll?.grossSalary)}</strong></article>
                <article><span>Net salary</span><strong>{formatCurrency(latestPayroll?.netSalary)}</strong></article>
              </div>
              <form onSubmit={handleSaveStructure} className="hrms-salary-form">
                {[
                  ['basicSalary', 'Basic salary'],
                  ['hra', 'House rent allowance'],
                  ['otherAllowance', 'Other allowance'],
                  ['pf', 'Provident fund'],
                  ['esi', 'ESI']
                ].map(([field, label]) => (
                  <label className="hrms-salary-field" key={field}>
                    <span>{label}</span>
                    <div className="hrms-money-input"><span>INR</span><input type="number" min="0" step="0.01" value={salaryForm[field]} onChange={(e) => setSalaryForm({ ...salaryForm, [field]: e.target.value })} required /></div>
                  </label>
                ))}
                <div className="hrms-salary-submit"><button type="submit" className="hrms-btn hrms-btn-primary" disabled={payrollSaving}>{payrollSaving ? 'Saving...' : 'Save salary structure'}</button></div>
              </form>
            </div>

            <div className="hrms-card">
              <div className="hrms-card-head">
                <h3>Payroll History</h3>
              </div>
              <div className="hrms-table-wrap">
                <table className="hrms-table">
                  <thead>
                    <tr>
                      <th>Month / Year</th>
                      <th>Working Days</th>
                      <th>Present Days</th>
                      <th>Gross Salary</th>
                      <th>Deductions</th>
                      <th>Net Salary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payrollHistory.length === 0 ? (
                      <tr><td colSpan="6" className="hrms-muted">{payrollLoading ? 'Loading payroll records...' : 'No payroll records yet. Save structure and click Calculate.'}</td></tr>
                    ) : (
                      sortedPayrollHistory.map((p) => (
                        <tr key={p.id}>
                          <td>{p.month}/{p.year}</td>
                          <td>{p.totalWorkingDays}</td>
                          <td>{p.presentDays}</td>
                          <td>{formatCurrency(p.grossSalary)}</td>
                          <td>{formatCurrency(p.absentDeduction)} <span className="hrms-table-muted">absent</span><br />{formatCurrency(p.pf)} <span className="hrms-table-muted">PF</span><br />{formatCurrency(p.esi)} <span className="hrms-table-muted">ESI</span></td>
                          <td><strong>{formatCurrency(p.netSalary)}</strong></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="hrms-center-col">
            <section className="hrms-card">
              <div className="hrms-card-head">
                <div><h2>Reports</h2><p>Export records returned by your connected HRMS services</p></div>
                <div className="hrms-filter-row">
                  <select className="hrms-select" aria-label="Report month" value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))}>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => <option key={month} value={month}>{new Intl.DateTimeFormat(undefined, { month: 'long' }).format(new Date(2024, month - 1, 1))}</option>)}
                  </select>
                  <input className="hrms-input-sm" type="number" aria-label="Report year" min="2000" value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))} />
                </div>
              </div>
              <div className="hrms-report-grid">
                <article className="hrms-report-card">
                  <span className="hrms-report-icon"><Icon name="employees" size={17} /></span>
                  <div><h3>Employee directory</h3><p>{employeesLoading ? 'Loading directory...' : `${allEmployees.length} records available`}</p></div>
                  <button type="button" className="hrms-btn hrms-btn-outline" disabled={employeesLoading || allEmployees.length === 0} onClick={() => downloadCsv('employee-directory.csv', [['Employee ID', 'Name', 'Designation', 'Department', 'Email'], ...allEmployees.map((record) => [record.empId, record.empName, record.designation, record.stack, record.email])])}>Export CSV</button>
                </article>
                <article className="hrms-report-card">
                  <span className="hrms-report-icon hrms-report-icon--green"><Icon name="attendance" size={17} /></span>
                  <div><h3>Attendance records</h3><p>{attendanceLoading ? 'Loading attendance...' : `${filteredAttendance.length} records for selected month`}</p></div>
                  <button type="button" className="hrms-btn hrms-btn-outline" disabled={attendanceLoading || filteredAttendance.length === 0} onClick={() => downloadCsv('attendance-report.csv', [['Date', 'Status', 'Check in', 'Check out'], ...filteredAttendance.map((record) => [record.attendancedate, record.status, record.checkInTime, record.checkOutTime])])}>Export CSV</button>
                </article>
                <article className="hrms-report-card">
                  <span className="hrms-report-icon hrms-report-icon--amber"><Icon name="payroll" size={17} /></span>
                  <div><h3>Payroll history</h3><p>{payrollLoading ? 'Loading payroll...' : `${selectedPayrollHistory.length} records for selected month`}</p></div>
                  <button type="button" className="hrms-btn hrms-btn-outline" disabled={payrollLoading || selectedPayrollHistory.length === 0} onClick={() => downloadCsv('payroll-report.csv', [['Month', 'Year', 'Working days', 'Present days', 'Gross salary', 'Absent deduction', 'PF', 'ESI', 'Net salary'], ...selectedPayrollHistory.map((record) => [record.month, record.year, record.totalWorkingDays, record.presentDays, record.grossSalary, record.absentDeduction, record.pf, record.esi, record.netSalary])])}>Export CSV</button>
                </article>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="hrms-center-col">
            <section className="hrms-card">
              <div className="hrms-card-head"><div><h2>Settings</h2><p>Manage your workspace preferences and account</p></div></div>
              <div className="hrms-settings-list">
                <article className="hrms-settings-item">
                  <span className="hrms-report-icon"><Icon name={nightMode ? 'sun' : 'moon'} size={17} /></span>
                  <div><h3>Appearance</h3><p>{nightMode ? 'Dark theme is enabled' : 'Light theme is enabled'}</p></div>
                  <button type="button" className="hrms-btn hrms-btn-outline" onClick={() => setNightMode((mode) => !mode)}>Switch to {nightMode ? 'light' : 'dark'}</button>
                </article>
                <article className="hrms-settings-item">
                  <span className="hrms-report-icon hrms-report-icon--green"><Icon name="employees" size={17} /></span>
                  <div><h3>Employee profile</h3><p>{employeeName} / {employee?.designation || 'Employee'}</p></div>
                  <button type="button" className="hrms-btn hrms-btn-outline" onClick={() => openEditModal(employee)}>Edit profile</button>
                </article>
                <article className="hrms-settings-item">
                  <span className="hrms-report-icon hrms-report-icon--amber"><Icon name="logout" size={17} /></span>
                  <div><h3>Account access</h3><p>Sign out of this employee workspace</p></div>
                  <button type="button" className="hrms-btn hrms-btn-outline" onClick={handleSignOut}>Sign out</button>
                </article>
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Add / Edit Employee Modal */}
      {showEmpModal && (
        <div className="hrms-modal-backdrop" onClick={() => setShowEmpModal(false)}>
          <div className="hrms-modal" role="dialog" aria-modal="true" aria-labelledby="employee-modal-title" onClick={(e) => e.stopPropagation()}>
            <h3 id="employee-modal-title">{editingEmp ? 'Edit Employee' : 'Add New Employee'}</h3>
            <form onSubmit={handleSaveEmployee} className="hrms-modal-form">
              {!editingEmp && <fieldset className="hrms-form-section">
                <legend>Account credentials</legend>
                <label>Employee ID<input type="number" min="1" step="1" placeholder="Enter employee ID" required value={empForm.empId} onChange={(e) => setEmpForm({ ...empForm, empId: e.target.value })} /></label>
                <label>Password<input type="password" autoComplete="new-password" placeholder="Temporary password" required value={empForm.password} onChange={(e) => setEmpForm({ ...empForm, password: e.target.value })} /></label>
              </fieldset>}
              <fieldset className="hrms-form-section">
                <legend>Personal details</legend>
                <label>Full name<input type="text" autoComplete="name" placeholder="Employee name" required value={empForm.empName} onChange={(e) => setEmpForm({ ...empForm, empName: e.target.value })} /></label>
                <label>Email address<input type="email" autoComplete="email" placeholder="name@company.com" required value={empForm.email} onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })} /></label>
              </fieldset>
              <fieldset className="hrms-form-section">
                <legend>Role information</legend>
                <label>Designation<input type="text" placeholder="Job title" required value={empForm.designation} onChange={(e) => setEmpForm({ ...empForm, designation: e.target.value })} /></label>
                <label>Department / stack<input type="text" placeholder="Team or department" required value={empForm.stack} onChange={(e) => setEmpForm({ ...empForm, stack: e.target.value })} /></label>
              </fieldset>
              <div className="hrms-modal-actions">
                <button type="button" className="hrms-btn hrms-btn-outline" onClick={() => setShowEmpModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="hrms-btn hrms-btn-primary" disabled={empSaving}>
                  {empSaving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewingEmp && (
        <div className="hrms-modal-backdrop" onClick={() => setViewingEmp(null)}>
          <div className="hrms-modal hrms-employee-detail" role="dialog" aria-modal="true" aria-labelledby="employee-detail-title" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="hrms-modal-close" aria-label="Close employee details" onClick={() => setViewingEmp(null)}><Icon name="close" size={18} /></button>
            <div className="hrms-detail-heading">
              <span className="hrms-detail-avatar">{getInitials(viewingEmp.empName)}</span>
              <span><h3 id="employee-detail-title">{viewingEmp.empName}</h3><small>{viewingEmp.designation || 'Employee'}</small></span>
            </div>
            <dl className="hrms-detail-list">
              <div><dt>Employee ID</dt><dd>#{viewingEmp.empId}</dd></div>
              <div><dt>Department</dt><dd>{viewingEmp.stack || '—'}</dd></div>
              <div><dt>Email</dt><dd>{viewingEmp.email || '—'}</dd></div>
            </dl>
            <div className="hrms-modal-actions">
              <button type="button" className="hrms-btn hrms-btn-outline" onClick={() => { setViewingEmp(null); openEditModal(viewingEmp); }}>Edit employee</button>
              <button type="button" className="hrms-btn hrms-btn-primary" onClick={() => setViewingEmp(null)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
