import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserProfile, RecordEvent, ParticipantRegistration, AcademyContestant, AuditLog, IncidentReport } from '../types';
import { 
  Shield, BarChart3, Calendar, Users, ShieldCheck, Key, FileCode, CheckCircle, 
  Trash2, Plus, Edit3, ArrowRight, ShieldAlert, Sparkles, RefreshCw, RefreshCcw, 
  Database, ScrollText, AlertTriangle, UserCheck, Ban, Check, DollarSign, BanIcon,
  Download, FileSpreadsheet, Search
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, 
  PieChart, Pie, Cell, BarChart, Bar, Legend 
} from 'recharts';
import ActivityFeed from './ActivityFeed';
import AuditLogTable from './AuditLogTable';
import StatusTracker from './StatusTracker';
import GoogleSheetsDB from './GoogleSheetsDB';

interface AdminDashboardProps {
  user: UserProfile;
  events: RecordEvent[];
  registrations: ParticipantRegistration[];
  usersList: UserProfile[];
  auditLogs: AuditLog[];
  incidentReports: IncidentReport[];
  sheetsRecords: any[];
  onApproveRecord: (registrationId: string, customSlot: string) => void;
  onRejectRecord: (registrationId: string, remarks: string) => void;
  onBulkAction: (action: 'approve' | 'reject' | 'delete', ids: string[]) => void;
  
  // Admin triggers
  addEvent: (event: Omit<RecordEvent, 'id' | 'registeredCount'>) => void;
  deleteEvent: (eventId: string) => void;
  toggleUserStatus: (uid: string) => void;
  approveStaff: (uid: string) => void;
  assignStaffDuty: (uid: string, eventId: string) => void;
  triggerRefund: (regId: string) => void;
  resolveIncident: (incId: string) => void;
  triggerDatabaseBackup: () => void;
  triggerDatabaseRestore: () => void;
  updateProfile: (updated: UserProfile) => void;
  
  // Tab sync optional overrides
  activeTab?: 'analytics' | 'events' | 'users' | 'payments' | 'incidents' | 'logs' | 'maintenance' | 'profile' | 'sheets_db';
  onTabChange?: (tab: 'analytics' | 'events' | 'users' | 'payments' | 'incidents' | 'logs' | 'maintenance' | 'profile' | 'sheets_db') => void;
}

export default function AdminDashboard({
  user,
  events,
  registrations,
  usersList,
  auditLogs,
  incidentReports,
  sheetsRecords,
  onApproveRecord,
  onRejectRecord,
  onBulkAction,
  addEvent,
  deleteEvent,
  toggleUserStatus,
  approveStaff,
  assignStaffDuty,
  triggerRefund,
  resolveIncident,
  triggerDatabaseBackup,
  triggerDatabaseRestore,
  updateProfile,
  activeTab: controlledActiveTab,
  onTabChange
}: AdminDashboardProps) {
  const [localActiveTab, setLocalActiveTab] = useState<'analytics' | 'events' | 'users' | 'payments' | 'incidents' | 'logs' | 'maintenance' | 'profile' | 'sheets_db'>('analytics');
  const activeTab = controlledActiveTab || localActiveTab;
  const setActiveTab = onTabChange || setLocalActiveTab;
  const [logViewMode, setLogViewMode] = useState<'table' | 'feed'>('table');
  
  // Registrations search & category filter states
  const [regSearchTerm, setRegSearchTerm] = useState('');
  const [regCategoryFilter, setRegCategoryFilter] = useState('');
  
  // Profile edit states
  const [profileName, setProfileName] = useState(user.name);
  const [profilePhone, setProfilePhone] = useState(user.phone);
  const [profileSaved, setProfileSaved] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ...user,
      name: profileName,
      phone: profilePhone
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };
  
  // Event form states
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCategory, setEvtCategory] = useState('Instrumental Speed');
  const [evtDescription, setEvtDescription] = useState('');
  const [evtVenue, setEvtVenue] = useState('');
  const [evtDate, setEvtDate] = useState('2026-07-15');
  const [evtSlot, setEvtSlot] = useState('09:00 AM - 12:00 PM');
  const [evtFee, setEvtFee] = useState(30);
  const [evtMax, setEvtMax] = useState(50);
  
  const [evtSuccess, setEvtSuccess] = useState('');
  
  // Backup notification simulation
  const [backupNotice, setBackupNotice] = useState('');
  const [dbOptimizing, setDbOptimizing] = useState(false);

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evtTitle || !evtVenue || !evtDescription) return;

    addEvent({
      title: evtTitle,
      category: evtCategory,
      description: evtDescription,
      venue: evtVenue,
      date: evtDate,
      timeSlot: evtSlot,
      fee: Number(evtFee),
      maxParticipants: Number(evtMax),
      status: 'upcoming'
    });

    setEvtTitle('');
    setEvtDescription('');
    setEvtVenue('');
    setEvtSuccess('Event added successfully to global registry!');
    setTimeout(() => setEvtSuccess(''), 4000);
  };

  const handleBackup = () => {
    triggerDatabaseBackup();
    setBackupNotice('Manual cold backup completed. Snapshot saved to gs://bsrock-backups/firestore-hourly-latest.json');
    setTimeout(() => setBackupNotice(''), 5000);
  };

  const handleRestore = () => {
    triggerDatabaseRestore();
    setBackupNotice('Database successfully restored to pristine seed state.');
    setTimeout(() => setBackupNotice(''), 5000);
  };

  const optimizeIndexes = () => {
    setDbOptimizing(true);
    setTimeout(() => {
      setDbOptimizing(false);
      setBackupNotice('Composite queries optimized. Verified indices synced.');
      setTimeout(() => setBackupNotice(''), 4000);
    }, 1500);
  };

  // Recharts aggregation & helper methods
  const getGrowthData = () => {
    const datesMap: Record<string, number> = {};
    registrations.forEach(r => {
      const d = r.createdAt ? r.createdAt.split('T')[0] : '2026-06-26';
      datesMap[d] = (datesMap[d] || 0) + 1;
    });
    
    const sortedDates = Object.keys(datesMap).sort();
    let cumulative = 0;
    return sortedDates.map(date => {
      cumulative += datesMap[date];
      const parts = date.split('-');
      const formattedDate = parts.length >= 3 ? `${parts[1]}/${parts[2]}` : date;
      return {
        date: formattedDate,
        newRegistrations: datesMap[date],
        totalRegistrations: cumulative
      };
    });
  };

  const getPaymentStatusData = () => {
    const paid = registrations.filter(r => r.paymentStatus === 'paid').length;
    const pending = registrations.filter(r => r.paymentStatus === 'pending').length;
    const refunded = registrations.filter(r => r.paymentStatus === 'refunded').length;
    return [
      { name: 'Paid Passes', value: paid, color: '#10B981' },
      { name: 'Pending Passes', value: pending, color: '#F57C00' },
      { name: 'Refunded Passes', value: refunded, color: '#6366F1' }
    ];
  };

  const getEventPopularityData = () => {
    return events.slice(0, 5).map(e => ({
      name: e.title.length > 15 ? e.title.substring(0, 13) + '...' : e.title,
      registered: e.registeredCount,
      capacity: e.maxParticipants
    }));
  };

  const downloadCSV = (filename: string, headers: string[], rows: string[][]) => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.map(val => `"${(val || '').replace(/"/g, '""')}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportRegistrationsCSV = () => {
    const headers = ['Registration ID', 'User Name', 'Email', 'Phone', 'Event Title', 'Payment Status', 'Checked In', 'Check In Time', 'Registration Date'];
    const rows = registrations.map(r => [
      r.id,
      r.userName,
      r.userEmail,
      r.phone,
      r.eventTitle,
      r.paymentStatus.toUpperCase(),
      r.checkedIn ? 'Yes' : 'No',
      r.checkedInAt ? new Date(r.checkedInAt).toLocaleString() : 'N/A',
      new Date(r.createdAt).toLocaleString()
    ]);
    downloadCSV(`registrations_report_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
  };

  const exportUsersCSV = () => {
    const headers = ['UID', 'Name', 'Email', 'Role', 'Status', 'Approved By Admin'];
    const rows = usersList.map(u => [
      u.uid,
      u.name,
      u.email,
      u.role.toUpperCase(),
      u.status.toUpperCase(),
      u.approvedByAdmin ? 'Yes' : 'No'
    ]);
    downloadCSV(`users_report_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
  };

  // Unique categories list for filtering
  const uniqueCategories = Array.from(new Set(events.map(e => e.category).filter(Boolean)));

  // Filtered registrations list
  const filteredRegistrations = registrations.filter(reg => {
    const matchesSearch = 
      reg.id.toLowerCase().includes(regSearchTerm.toLowerCase()) ||
      reg.userName.toLowerCase().includes(regSearchTerm.toLowerCase()) ||
      reg.userEmail.toLowerCase().includes(regSearchTerm.toLowerCase()) ||
      reg.eventTitle.toLowerCase().includes(regSearchTerm.toLowerCase()) ||
      (reg.phone && reg.phone.includes(regSearchTerm));

    // Category matching (look up event category by eventId)
    const event = events.find(e => e.id === reg.eventId);
    const eventCategory = event ? event.category : '';
    const matchesCategory = !regCategoryFilter || eventCategory === regCategoryFilter;

    return matchesSearch && matchesCategory;
  });

  // Stats calculation
  const totalRevenue = registrations.filter(r => r.paymentStatus === 'paid').reduce((sum, r) => sum + r.amount, 0);
  const pendingRevenue = registrations.filter(r => r.paymentStatus === 'pending').reduce((sum, r) => sum + r.amount, 0);
  const totalUsersCount = usersList.length;
  const activeRecordsCount = events.length;

  return (
    <div className="space-y-6" id="admin-dashboard-root">
      
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl p-6 border border-orange-100/60 shadow-sm glow-primary flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-orange-50 text-[#F57C00] text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1">
              <Shield className="w-3 h-3" />
              <span>Full Admin Console</span>
            </span>
            <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Root Node Authority
            </span>
          </div>
          <h1 className="text-2xl font-bold font-display mt-2 text-gray-900">
            {user.name} Control Panel
          </h1>
          <p className="text-gray-500 text-xs mt-1">
            Global access level over the entire BS ROCK Connect infrastructure, payment processing, and audit logs.
          </p>
        </div>

        {/* Dynamic backup message */}
        {backupNotice && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }}
            className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 rounded-xl text-xs font-semibold"
          >
            {backupNotice}
          </motion.div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto gap-2">
        {[
          { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          { id: 'events', label: 'Events & Categories', icon: Calendar },
          { id: 'users', label: 'Roster & Staff Approval', icon: Users },
          { id: 'sheets_db', label: 'Google Sheets DB', icon: FileSpreadsheet },
          { id: 'payments', label: 'Financial Desk', icon: DollarSign },
          { id: 'incidents', label: 'Incidents Room', icon: AlertTriangle },
          { id: 'logs', label: 'Audit Logs', icon: ScrollText },
          { id: 'maintenance', label: 'Database Maintenance', icon: Database },
          { id: 'profile', label: 'My Profile', icon: ShieldCheck }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer shrink-0 ${activeTab === tab.id ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
              id={`admin-tab-${tab.id}`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Analytics view */}
      {activeTab === 'analytics' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Quick Data Export Row */}
          <div className="bg-gradient-to-r from-gray-900 to-gray-850 text-white rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 border border-gray-800">
            <div>
              <h3 className="text-sm font-bold font-display text-white">Administrative Report Exporter</h3>
              <p className="text-gray-400 text-[11px] mt-0.5">Download real-time registry state as validated tabular CSV files.</p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={exportRegistrationsCSV}
                className="flex-1 sm:flex-none px-4 py-2 bg-orange-650 hover:bg-orange-700 text-white text-[11px] font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                id="export-registrations-csv"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Export Registrations CSV</span>
              </button>
              <button
                onClick={exportUsersCSV}
                className="flex-1 sm:flex-none px-4 py-2 bg-gray-800 hover:bg-gray-750 border border-gray-700 text-white text-[11px] font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                id="export-users-csv"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Users Roster CSV</span>
              </button>
            </div>
          </div>

          {/* Key metrics grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm space-y-1">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Gross Revenue</span>
              <h3 className="text-xl font-extrabold text-gray-900">₹{totalRevenue}.00</h3>
              <p className="text-[10px] text-emerald-600 font-semibold mt-1">✓ Cleared & Synchronized</p>
            </div>

            <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm space-y-1">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Pending Receivable</span>
              <h3 className="text-xl font-extrabold text-gray-900">₹{pendingRevenue}.00</h3>
              <p className="text-[10px] text-amber-600 font-semibold mt-1">⚠ Academy bulk holds</p>
            </div>

            <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm space-y-1">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Registrations</span>
              <h3 className="text-xl font-extrabold text-gray-900">{registrations.length} Total</h3>
              <p className="text-[10px] text-gray-500 font-medium mt-1">Across {activeRecordsCount} events</p>
            </div>

            <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm space-y-1">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Accounts Roster</span>
              <h3 className="text-xl font-extrabold text-gray-900">{totalUsersCount} Profiles</h3>
              <p className="text-[10px] text-[#F57C00] font-semibold mt-1">With strict RBAC checks</p>
            </div>
          </div>

          {/* Recharts Data Visualizer Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Chart 1: Participant Growth over time */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Registration Growth & Velocity</h3>
                <span className="text-[10px] text-gray-400 bg-gray-50 px-2.5 py-0.5 rounded-full font-bold">LIVE METRIC</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={getGrowthData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F57C00" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#F57C00" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#9CA3AF' }} tickLine={false} />
                    <YAxis tick={{ fontSize: 9, fill: '#9CA3AF' }} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#111827', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                      labelStyle={{ fontWeight: 'bold', color: '#FBBF24' }}
                    />
                    <Area type="monotone" dataKey="totalRegistrations" stroke="#F57C00" strokeWidth={2.5} fillOpacity={1} fill="url(#colorTotal)" name="Cumulative Passes" />
                    <Area type="monotone" dataKey="newRegistrations" stroke="#10B981" strokeWidth={1.5} strokeDasharray="3 3" fill="none" name="New Passes Today" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Payment distribution Pie */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Payment Status Distribution</h3>
                <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">FINANCIALS</span>
              </div>
              <div className="h-48 w-full flex items-center justify-center relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={getPaymentStatusData()}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {getPaymentStatusData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#111827', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center text overlay */}
                <div className="absolute text-center space-y-0.5">
                  <span className="text-gray-400 text-[9px] uppercase tracking-wider font-semibold block">Total Passes</span>
                  <span className="text-xl font-black text-gray-900">{registrations.length}</span>
                </div>
              </div>
              {/* Pie Legends */}
              <div className="grid grid-cols-3 gap-1 pt-2 text-center border-t border-gray-50">
                {getPaymentStatusData().map((item) => (
                  <div key={item.name} className="space-y-0.5">
                    <span className="text-[9px] text-gray-400 block font-medium truncate">{item.name}</span>
                    <strong className="text-xs font-bold" style={{ color: item.color }}>{item.value}</strong>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart 3: Event Popularity / Capacity */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-3 shadow-sm lg:col-span-2">
              <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Top Event Capacity vs Registered</h3>
                <span className="text-[10px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full font-bold">CAPACITY</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getEventPopularityData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#9CA3AF' }} tickLine={false} />
                    <YAxis tick={{ fontSize: 9, fill: '#9CA3AF' }} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#111827', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                    <Bar dataKey="registered" fill="#F57C00" name="Registered Count" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="capacity" fill="#E5E7EB" name="Total Capacity Limit" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Active Security Log Feed (mini activity feed) */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Live Activity Alert ticker</h3>
                <button 
                  onClick={() => setActiveTab('logs')}
                  className="text-[10px] text-orange-650 font-bold hover:underline cursor-pointer"
                >
                  View All Log ledger
                </button>
              </div>
              <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                {auditLogs.slice(0, 4).map(log => (
                  <div key={log.id} className="bg-gray-50 border border-gray-100 rounded-lg p-2.5 flex items-start gap-2 text-[10px]">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <strong className="text-gray-800 text-[11px] block truncate">{log.action}</strong>
                      <p className="text-gray-500 leading-normal line-clamp-2">{log.details}</p>
                      <span className="text-[9px] text-gray-400 block">{new Date(log.timestamp).toLocaleTimeString()} • {log.userName}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event management tab */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Create event form */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 h-fit space-y-4">
            <div className="flex items-center gap-1.5 border-b border-gray-50 pb-2.5">
              <Plus className="w-4 h-4 text-red-500" />
              <h3 className="text-sm font-bold font-display text-gray-900">Add Record Event</h3>
            </div>

            {evtSuccess && (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 p-3 rounded-xl text-xs font-semibold animate-bounce">
                {evtSuccess}
              </div>
            )}

            <form onSubmit={handleCreateEvent} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Event / Record Title
                </label>
                <input
                  type="text"
                  required
                  value={evtTitle}
                  onChange={(e) => setEvtTitle(e.target.value)}
                  placeholder="e.g. Fastest Drum Rolls 1 Minute"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-red-500"
                  id="admin-event-title"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Category Classification
                </label>
                <select
                  value={evtCategory}
                  onChange={(e) => setEvtCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white"
                  id="admin-event-category"
                >
                  <option value="Instrumental Speed">Instrumental Speed</option>
                  <option value="Percussion Speed">Percussion Speed</option>
                  <option value="Endurance & Stamina">Endurance & Stamina</option>
                  <option value="Vocal Performance">Vocal Performance</option>
                  <option value="Mass Participation">Mass Participation</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Detailed Guidelines / Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={evtDescription}
                  onChange={(e) => setEvtDescription(e.target.value)}
                  placeholder="Rules, specifications, and speed benchmarks..."
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-red-500"
                  id="admin-event-description"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Entry Fee (INR)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={evtFee}
                    onChange={(e) => setEvtFee(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-red-500"
                    id="admin-event-fee"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Max Capacity
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={evtMax}
                    onChange={(e) => setEvtMax(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-red-500"
                    id="admin-event-max"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Venue Location
                </label>
                <input
                  type="text"
                  required
                  value={evtVenue}
                  onChange={(e) => setEvtVenue(e.target.value)}
                  placeholder="e.g. Rock Hall Room 12"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-red-500"
                  id="admin-event-venue"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-2 rounded-xl transition-colors cursor-pointer"
                id="admin-event-submit"
              >
                Publish Event
              </button>
            </form>
          </div>

          {/* Published events grid list */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold font-display text-gray-900 border-b border-gray-100 pb-2">Active Event Registry ({events.length})</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
              {events.map(evt => (
                <div key={evt.id} className="bg-white rounded-xl p-4 border border-gray-100 flex flex-col justify-between hover:border-red-200 transition-all">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="bg-red-50 text-red-700 text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                        {evt.category}
                      </span>
                      <button
                        onClick={() => deleteEvent(evt.id)}
                        className="text-gray-300 hover:text-red-500 transition-colors p-1"
                        id={`delete-evt-${evt.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <h4 className="text-xs font-bold text-gray-950 font-display mt-2 line-clamp-1">{evt.title}</h4>
                    <p className="text-[11px] text-gray-400 leading-tight mt-1 line-clamp-2">{evt.description}</p>
                    
                    <div className="text-[10px] text-gray-500 space-y-0.5 mt-3 pt-2.5 border-t border-gray-50">
                      <div>Venue: <strong className="text-gray-700 font-medium">{evt.venue}</strong></div>
                      <div>Dues: <strong className="text-gray-700 font-medium">₹{evt.fee} Entry</strong></div>
                    </div>
                  </div>

                  <div className="text-[10px] text-gray-400 mt-4 flex justify-between items-center pt-2 border-t border-gray-100">
                    <span>ID: <strong className="font-mono">{evt.id}</strong></span>
                    <span>Slots: <strong className="text-gray-700">{evt.registeredCount}/{evt.maxParticipants}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Users and approval tab */}
      {activeTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
          
          {/* Pending approvals card */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 space-y-4 h-fit">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-50 pb-2">Pending Staff & Academy Approvals</h3>
            
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
              {usersList.filter(u => (u.role === 'staff' || u.role === 'academy') && !u.approvedByAdmin).map(profile => (
                <div key={profile.uid} className="bg-amber-50/20 border border-amber-100 p-3.5 rounded-xl flex items-center justify-between gap-4">
                  <div>
                    <span className="bg-amber-100 text-amber-800 text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {profile.role}
                    </span>
                    <h4 className="text-xs font-bold text-gray-950 mt-1">{profile.name}</h4>
                    <p className="text-[10px] text-gray-500 mt-0.5">{profile.email} • {profile.phone}</p>
                    {profile.academyName && (
                      <p className="text-[10px] text-gray-600 font-medium mt-1">Academy: {profile.academyName}</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => approveStaff(profile.uid)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                      id={`approve-user-${profile.uid}`}
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => toggleUserStatus(profile.uid)}
                      className="bg-red-50 hover:bg-red-100 text-red-700 text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}

              {usersList.filter(u => (u.role === 'staff' || u.role === 'academy') && !u.approvedByAdmin).length === 0 && (
                <div className="py-12 text-center text-gray-400 italic">
                  No organization registrations awaiting review. Good job!
                </div>
              )}
            </div>
          </div>

          {/* Complete Users List */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 space-y-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-50 pb-2">Global System Roster ({totalUsersCount})</h3>
            
            <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
              {usersList.map(profile => (
                <div key={profile.uid} className="border border-gray-100 p-3 rounded-xl flex items-center justify-between gap-4 bg-white hover:border-gray-200 transition-colors">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-gray-900">{profile.name}</span>
                      <span className={`text-[8px] font-extrabold px-1.5 py-0.2 rounded uppercase ${profile.role === 'admin' ? 'bg-red-50 text-red-700' : profile.role === 'staff' ? 'bg-gray-100 text-gray-700' : profile.role === 'academy' ? 'bg-amber-50 text-amber-700' : 'bg-orange-50 text-[#F57C00]'}`}>
                        {profile.role}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 font-mono mt-0.5">{profile.email} • {profile.uid}</p>
                    <p className="text-[9px] text-gray-400 mt-1">Status: <strong className={profile.status === 'active' ? 'text-emerald-600' : 'text-red-500'}>{profile.status.toUpperCase()}</strong></p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {profile.role === 'staff' && profile.approvedByAdmin && (
                      <div className="text-[10px]">
                        <span className="block text-gray-400 text-right">Venue Duty:</span>
                        <select
                          value={profile.assignedEventId || ''}
                          onChange={(e) => assignStaffDuty(profile.uid, e.target.value)}
                          className="bg-white border border-gray-200 rounded px-1.5 py-0.5 text-[9px] font-semibold text-gray-600"
                        >
                          <option value="">Unassigned</option>
                          {events.map(evt => (
                            <option key={evt.id} value={evt.id}>{evt.title.substr(0, 20)}...</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {profile.uid !== user.uid && (
                      <button
                        onClick={() => toggleUserStatus(profile.uid)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${profile.status === 'active' ? 'text-gray-300 hover:text-red-500 hover:bg-red-50' : 'text-red-500 bg-red-50 hover:bg-red-100'}`}
                        title={profile.status === 'active' ? 'Suspend Account' : 'Reactivate Account'}
                        id={`toggle-user-${profile.uid}`}
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Finance and refund desk */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-fade-in">
          <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold font-display text-gray-900">Finance & Transaction Desk</h3>
              <p className="text-gray-500 text-xs mt-0.5">Manage cashflows, verify billing credentials, and initiate secure payment refunds.</p>
            </div>
            <button
              onClick={exportRegistrationsCSV}
              className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer border border-emerald-100 shadow-xs"
              id="export-payments-csv-btn"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Download Registrations CSV</span>
            </button>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="px-5 py-4 bg-gray-50 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              {/* Search box */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search ID, Participant name, Email, Event..."
                  value={regSearchTerm}
                  onChange={(e) => setRegSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-1 focus:ring-orange-500 text-gray-700"
                  id="reg-search-input"
                />
              </div>

              {/* Category Dropdown */}
              <select
                value={regCategoryFilter}
                onChange={(e) => setRegCategoryFilter(e.target.value)}
                className="w-full sm:w-56 px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white text-gray-600 focus:outline-none focus:ring-1 focus:ring-orange-500 font-medium"
                id="reg-category-filter"
              >
                <option value="">All Event Categories</option>
                {uniqueCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Clear Filters / Result status */}
            <div className="flex items-center justify-between w-full sm:w-auto text-[11px] text-gray-400 font-medium gap-3">
              <span>Showing <b>{filteredRegistrations.length}</b> of <b>{registrations.length}</b> passes</span>
              {(regSearchTerm || regCategoryFilter) && (
                <button
                  onClick={() => { setRegSearchTerm(''); setRegCategoryFilter(''); }}
                  className="text-xs font-bold text-orange-650 hover:underline cursor-pointer"
                  id="clear-reg-filters-btn"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-400 font-bold uppercase tracking-wider text-[10px] border-b border-gray-100">
                  <th className="p-4">Reg ID</th>
                  <th className="p-4">Attendee / Participant</th>
                  <th className="p-4">Registered Event</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Desk Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600">
                {filteredRegistrations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400 italic">
                      No registrations match your search terms or category selection.
                    </td>
                  </tr>
                ) : (
                  filteredRegistrations.map(reg => (
                    <tr key={reg.id} className="hover:bg-gray-50">
                      <td className="p-4 font-mono font-bold text-gray-800 text-[11px]">{reg.id}</td>
                      <td className="p-4">
                        <strong className="text-gray-800 block">{reg.userName}</strong>
                        <span className="text-gray-400 text-[10px]">{reg.userEmail}</span>
                      </td>
                      <td className="p-4 font-medium max-w-xs truncate">{reg.eventTitle}</td>
                      <td className="p-4 font-bold font-mono text-gray-800">₹{reg.amount}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${reg.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700' : reg.paymentStatus === 'refunded' ? 'bg-indigo-50 text-indigo-700' : 'bg-red-50 text-red-700'}`}>
                          {reg.paymentStatus.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        {reg.paymentStatus === 'paid' ? (
                          <button
                            onClick={() => triggerRefund(reg.id)}
                            className="bg-red-50 hover:bg-red-100 text-red-600 text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
                            id={`refund-btn-${reg.id}`}
                          >
                            Simulate Refund
                          </button>
                        ) : (
                          <span className="text-[10px] text-gray-400 italic">No action</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Incident Reports center */}
      {activeTab === 'incidents' && (
        <div className="bg-white p-5 rounded-2xl border border-gray-100 space-y-4 animate-fade-in">
          <div className="border-b border-gray-50 pb-2.5">
            <h3 className="text-sm font-bold font-display text-gray-900">Active Incident Desk</h3>
            <p className="text-gray-500 text-xs mt-0.5">Review alerts and payment conflicts submitted by on-site venue supervisors.</p>
          </div>

          <div className="space-y-4">
            {incidentReports.map(rep => (
              <div key={rep.id} className="border border-gray-100 hover:border-red-100 p-4 rounded-xl space-y-2.5 bg-white transition-all flex flex-col sm:flex-row justify-between sm:items-start gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="bg-red-50 text-red-700 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                      {rep.issueType}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.2 rounded ${rep.status === 'open' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                      {rep.status.toUpperCase()}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-gray-950">{rep.participantName}</h4>
                  <p className="text-xs text-gray-500 max-w-xl leading-relaxed">{rep.description}</p>
                  <p className="text-[10px] text-gray-400 font-medium">
                    Reported by: <strong className="text-gray-600">{rep.staffName}</strong> • Event Pass ID: <strong className="text-gray-600 font-mono">{rep.registrationId || 'None'}</strong>
                  </p>
                </div>

                {rep.status === 'open' && (
                  <button
                    onClick={() => resolveIncident(rep.id)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-4 py-1.5 rounded-lg transition-colors cursor-pointer self-start flex items-center gap-1"
                    id={`resolve-inc-${rep.id}`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Mark Resolved</span>
                  </button>
                )}
              </div>
            ))}

            {incidentReports.length === 0 && (
              <div className="py-12 text-center text-gray-400 italic">
                No active incident reports in the ledger. Complete safety!
              </div>
            )}
          </div>
        </div>
      )}

      {/* System activity and audit logs tab */}
      {activeTab === 'logs' && (
        <div className="bg-white p-5 rounded-2xl border border-gray-100 space-y-4 animate-fade-in">
          <div className="border-b border-gray-50 pb-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold font-display text-gray-900">Chronological System Audit Ledger</h3>
              <p className="text-gray-500 text-xs mt-0.5">Strict administrative logs generated live from Firestore trigger events and authentication handshakes.</p>
            </div>
            {/* View Mode Toggle */}
            <div className="bg-gray-100 p-0.5 rounded-lg flex items-center shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setLogViewMode('table')}
                className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${logViewMode === 'table' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-800'}`}
              >
                Table Ledger
              </button>
              <button
                type="button"
                onClick={() => setLogViewMode('feed')}
                className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${logViewMode === 'feed' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-800'}`}
              >
                Live Feed
              </button>
            </div>
          </div>

          {logViewMode === 'table' ? (
            <AuditLogTable logs={auditLogs} />
          ) : (
            <ActivityFeed logs={auditLogs} />
          )}
        </div>
      )}

      {/* Database maintenance tab */}
      {activeTab === 'maintenance' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          
          {/* Firestore rules visual block */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 space-y-3.5 shadow-sm">
            <div className="flex items-center gap-2 border-b border-gray-50 pb-2">
              <Key className="w-5 h-5 text-amber-500" />
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active Firestore Rule Definitions</h3>
            </div>

            <div className="bg-gray-900 rounded-xl p-4 overflow-x-auto text-[10px] font-mono text-gray-300 max-h-[350px]">
              <span className="text-cyan-400">rules_version</span> = <span className="text-orange-400">'2'</span>;<br />
              <span className="text-pink-400">service</span> <span className="text-blue-400">cloud.firestore</span> &#123;<br />
              &nbsp;&nbsp;<span className="text-pink-400">match</span> /databases/&#123;database&#125;/documents &#123;<br /><br />
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-gray-500">// (Pillar 1) global safety catch-all</span><br />
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">match</span> /&#123;document=**&#125; &#123;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">allow</span> <span className="text-green-400">read</span>, <span className="text-green-400">write</span>: <span className="text-pink-400">if</span> <span className="text-red-400">false</span>;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&#125;<br /><br />
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-gray-500">// (Pillar 2) users profile security rules</span><br />
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">match</span> /users/&#123;userId&#125; &#123;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">allow</span> <span className="text-green-400">get</span>: <span className="text-pink-400">if</span> request.auth != <span className="text-red-400">null</span>;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">allow</span> <span className="text-green-400">create</span>: <span className="text-pink-400">if</span> request.auth != <span className="text-red-400">null</span> && request.auth.uid == userId;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">allow</span> <span className="text-green-400">update</span>: <span className="text-pink-400">if</span> request.auth != <span className="text-red-400">null</span> && request.auth.uid == userId && !incoming().diff(existing()).affectedKeys().hasOnly([<span className="text-orange-400">'role'</span>]);<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&#125;<br /><br />
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-gray-500">// (Pillar 4) events and categories rules</span><br />
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">match</span> /events/&#123;eventId&#125; &#123;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">allow</span> <span className="text-green-400">read</span>: <span className="text-pink-400">if</span> <span className="text-red-400">true</span>;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">allow</span> <span className="text-green-400">write</span>: <span className="text-pink-400">if</span> isAdmin();<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&#125;<br />
              &nbsp;&nbsp;&#125;<br />
              &#125;
            </div>
          </div>

          {/* Database controls */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 space-y-4 shadow-sm h-fit">
            <div className="flex items-center gap-2 border-b border-gray-50 pb-2">
              <Database className="w-5 h-5 text-red-500" />
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Disaster Recovery & Indexes</h3>
            </div>

            <p className="text-gray-500 text-xs">Trigger synchronous cold backups of your active Collections or reset the environment completely for testing.</p>

            <div className="space-y-2.5">
              <button
                onClick={handleBackup}
                className="w-full bg-[#FFF8F1] hover:bg-orange-50/70 text-[#F57C00] border border-orange-100 text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2"
                id="btn-admin-backup"
              >
                <Database className="w-4 h-4" />
                <span>Simulate Firestore Backup (Full Snapshot)</span>
              </button>

              <button
                onClick={handleRestore}
                className="w-full bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2"
                id="btn-admin-restore"
              >
                <RefreshCcw className="w-4 h-4" />
                <span>Reset Database to Seed Constants</span>
              </button>

              <button
                onClick={optimizeIndexes}
                disabled={dbOptimizing}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2"
              >
                {dbOptimizing ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>Optimize Composite Indexes</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* Google Sheets DB Tab (Admin Panel Only) */}
      {activeTab === 'sheets_db' && (
        <div className="animate-fade-in space-y-6">
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-emerald-800">Operational Sheets DB Workspace</h3>
              <p className="text-xs text-emerald-600 mt-0.5">Secure back-office row approvals and Firestore synchronize triggers.</p>
            </div>
            <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-lg">Admin View Restricted</span>
          </div>
          <GoogleSheetsDB 
            records={sheetsRecords} 
            onApproveRecord={onApproveRecord} 
            onRejectRecord={onRejectRecord} 
            onBulkAction={onBulkAction} 
          />
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="max-w-lg mx-auto bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-fade-in text-left">
          <div className="flex items-center gap-2 mb-6 border-b border-gray-50 pb-3">
            <ShieldCheck className="w-5 h-5 text-[#F57C00]" />
            <h2 className="text-base font-bold font-display text-gray-900">Admin Profile Configuration</h2>
          </div>

          {profileSaved && (
            <div className="mb-4 bg-emerald-50 border border-emerald-100 text-emerald-700 p-3 rounded-xl flex items-center gap-2 text-xs font-medium animate-bounce">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Profile information successfully updated!</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  Unique User UID
                </label>
                <input
                  type="text"
                  disabled
                  value={user.uid}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs font-mono font-bold text-gray-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  Assigned Security Role
                </label>
                <input
                  type="text"
                  disabled
                  value={user.role.toUpperCase()}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs font-mono font-bold text-gray-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Official Email Address
              </label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-xs font-medium text-gray-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full bg-[#F57C00] hover:bg-orange-600 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer shadow-xs transition-colors"
              >
                Save Profile Changes
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
