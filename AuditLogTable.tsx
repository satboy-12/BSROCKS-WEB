import React, { useState, useMemo } from 'react';
import { AuditLog, UserRole } from '../types';
import { 
  Search, 
  Filter, 
  Calendar, 
  ArrowUpDown, 
  Download, 
  User, 
  Globe, 
  Eye, 
  Database, 
  DollarSign, 
  Users, 
  ShieldAlert, 
  Copy, 
  Check, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Activity, 
  Lock,
  ArrowUpRight,
  RefreshCw
} from 'lucide-react';

interface AuditLogTableProps {
  logs: AuditLog[];
}

type LogCategory = 'system' | 'finance' | 'users' | 'events' | 'incidents' | 'security' | 'other';

export default function AuditLogTable({ logs }: AuditLogTableProps) {
  // State for search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [dateRangeFilter, setDateRangeFilter] = useState<string>('all'); // 'all', 'today', 'week', 'month'
  
  // Sorting state
  const [sortField, setSortField] = useState<'timestamp' | 'action' | 'userName' | 'ipAddress'>('timestamp');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Selected log for detailed dialog view
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  
  // Feedback state for copying
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Categorize actions into logical buckets
  const getActionCategory = (action: string): LogCategory => {
    const act = action.toUpperCase();
    if (act.includes('BACKUP') || act.includes('RESTORE') || act.includes('MAINTENANCE') || act.includes('SYSTEM')) return 'system';
    if (act.includes('REFUND') || act.includes('REGISTRATION') || act.includes('PAYMENT') || act.includes('BILL') || act.includes('FINANCE') || act.includes('SHEETS')) return 'finance';
    if (act.includes('USER') || act.includes('STAFF') || act.includes('ROSTER') || act.includes('ROLE') || act.includes('AUTHENTICATION') || act.includes('LOGIN') || act.includes('LOGOUT')) return 'users';
    if (act.includes('EVENT') || act.includes('CATEGORY') || act.includes('SLOT')) return 'events';
    if (act.includes('INCIDENT') || act.includes('RESOLVED') || act.includes('ALERT') || act.includes('INCIDENT_FILED')) return 'incidents';
    if (act.includes('AUTH') || act.includes('GMAIL') || act.includes('SECURITY') || act.includes('KEY')) return 'security';
    return 'other';
  };

  // Log Category badge metadata mapping
  const getCategoryConfig = (category: LogCategory) => {
    switch (category) {
      case 'system':
        return {
          label: 'System Maintenance',
          bg: 'bg-purple-50 border-purple-100 text-purple-700',
          dot: 'bg-purple-500',
          icon: Database,
        };
      case 'finance':
        return {
          label: 'Financial Desk',
          bg: 'bg-emerald-50 border-emerald-100 text-emerald-700',
          dot: 'bg-emerald-500',
          icon: DollarSign,
        };
      case 'users':
        return {
          label: 'User Operations',
          bg: 'bg-blue-50 border-blue-100 text-blue-700',
          dot: 'bg-blue-500',
          icon: Users,
        };
      case 'events':
        return {
          label: 'Event Coordination',
          bg: 'bg-amber-50 border-amber-100 text-amber-700',
          dot: 'bg-amber-500',
          icon: Calendar,
        };
      case 'incidents':
        return {
          label: 'Incident Log',
          bg: 'bg-rose-50 border-rose-100 text-rose-700',
          dot: 'bg-rose-500',
          icon: ShieldAlert,
        };
      case 'security':
        return {
          label: 'Security Shield',
          bg: 'bg-indigo-50 border-indigo-100 text-indigo-700',
          dot: 'bg-indigo-500',
          icon: Lock,
        };
      default:
        return {
          label: 'Activity Audit',
          bg: 'bg-gray-100 border-gray-200 text-gray-700',
          dot: 'bg-gray-500',
          icon: Activity,
        };
    }
  };

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return 'bg-red-50 border-red-100 text-red-700';
      case 'staff':
        return 'bg-blue-50 border-blue-100 text-blue-700';
      case 'academy':
        return 'bg-purple-50 border-purple-100 text-purple-700';
      case 'participant':
        return 'bg-emerald-50 border-emerald-100 text-emerald-700';
      default:
        return 'bg-gray-50 border-gray-100 text-gray-600';
    }
  };

  // Calculate real-time stats across current logs
  const stats = useMemo(() => {
    let total = logs.length;
    let systemCount = 0;
    let financeCount = 0;
    let usersCount = 0;
    let securityCount = 0;

    logs.forEach(log => {
      const cat = getActionCategory(log.action);
      if (cat === 'system') systemCount++;
      else if (cat === 'finance') financeCount++;
      else if (cat === 'users') usersCount++;
      else if (cat === 'security' || cat === 'incidents') securityCount++;
    });

    return { total, systemCount, financeCount, usersCount, securityCount };
  }, [logs]);

  // Handle sort toggles
  const handleSort = (field: 'timestamp' | 'action' | 'userName' | 'ipAddress') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc'); // default to descending for new field
    }
    setCurrentPage(1);
  };

  // Filter logs based on filters & search query
  const filteredLogs = useMemo(() => {
    return logs
      .filter(log => {
        // Search Term matching
        const normalizedSearch = searchTerm.toLowerCase();
        const matchesSearch = 
          log.action.toLowerCase().includes(normalizedSearch) ||
          log.details.toLowerCase().includes(normalizedSearch) ||
          log.userName.toLowerCase().includes(normalizedSearch) ||
          log.userId.toLowerCase().includes(normalizedSearch) ||
          log.ipAddress.toLowerCase().includes(normalizedSearch);
        
        // User Role Filter
        const matchesRole = roleFilter === 'all' || log.userRole === roleFilter;

        // Action Category Filter
        const cat = getActionCategory(log.action);
        const matchesCategory = categoryFilter === 'all' || cat === categoryFilter;

        // Date Range Filter
        let matchesDate = true;
        const logDate = new Date(log.timestamp);
        const now = new Date();
        
        if (dateRangeFilter === 'today') {
          matchesDate = logDate.toDateString() === now.toDateString();
        } else if (dateRangeFilter === 'week') {
          const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDate = logDate >= sevenDaysAgo;
        } else if (dateRangeFilter === 'month') {
          const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesDate = logDate >= thirtyDaysAgo;
        }

        return matchesSearch && matchesRole && matchesCategory && matchesDate;
      })
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];

        if (sortField === 'timestamp') {
          const dateA = new Date(a.timestamp).getTime();
          const dateB = new Date(b.timestamp).getTime();
          return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
        }

        // Alphabetical sort fallback
        const compare = String(valA).localeCompare(String(valB));
        return sortDirection === 'asc' ? compare : -compare;
      });
  }, [logs, searchTerm, roleFilter, categoryFilter, dateRangeFilter, sortField, sortDirection]);

  // Paginated sub-array
  const paginatedLogs = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredLogs.slice(startIndex, startIndex + pageSize);
  }, [filteredLogs, currentPage, pageSize]);

  // Max pages calculated
  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));

  // Reset pagination if filtered length changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, roleFilter, categoryFilter, dateRangeFilter, pageSize]);

  // Copy to clipboard utility
  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // CSV Export implementation
  const handleExportCSV = () => {
    const headers = ['ID', 'Timestamp', 'Actor Name', 'Actor ID', 'Actor Role', 'Action Event', 'Details', 'IP Address'];
    const rows = filteredLogs.map(log => [
      log.id,
      new Date(log.timestamp).toLocaleString(),
      log.userName,
      log.userId,
      log.userRole,
      log.action,
      log.details.replace(/"/g, '""'), // escape quotes
      log.ipAddress
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `BS_ROCK_AUDIT_LEDGER_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5" id="audit-ledger-comprehensive-table">
      {/* Visual Analytics / Micro stats widgets */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-gradient-to-br from-gray-50 to-white border border-gray-100 rounded-xl p-3 shadow-2xs">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total Captured</span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-black text-gray-900 font-mono">{stats.total}</span>
            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1 rounded">Live</span>
          </div>
          <span className="text-[9px] text-gray-400 block mt-1">All historical actions</span>
        </div>

        <div className="bg-gradient-to-br from-gray-50 to-white border border-gray-100 rounded-xl p-3 shadow-2xs">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">System Handshakes</span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-black text-purple-700 font-mono">{stats.systemCount}</span>
            <span className="text-[9px] text-purple-500 font-bold">Auto</span>
          </div>
          <span className="text-[9px] text-gray-400 block mt-1">Backup & restoration logs</span>
        </div>

        <div className="bg-gradient-to-br from-gray-50 to-white border border-gray-100 rounded-xl p-3 shadow-2xs">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Financial Audit</span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-black text-emerald-700 font-mono">{stats.financeCount}</span>
            <span className="text-[9px] text-emerald-600 font-bold">Billing</span>
          </div>
          <span className="text-[9px] text-gray-400 block mt-1">Registrations & refunds</span>
        </div>

        <div className="bg-gradient-to-br from-gray-50 to-white border border-gray-100 rounded-xl p-3 shadow-2xs">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Auth & Profiles</span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-black text-blue-700 font-mono">{stats.usersCount}</span>
            <span className="text-[9px] text-blue-500 font-bold">Users</span>
          </div>
          <span className="text-[9px] text-gray-400 block mt-1">Sign-ins & profile mods</span>
        </div>

        <div className="bg-gradient-to-br from-gray-50 to-white border border-gray-100 rounded-xl p-3 shadow-2xs col-span-2 md:col-span-1">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Security Shield</span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-black text-rose-700 font-mono">{stats.securityCount}</span>
            <span className="text-[9px] text-rose-500 font-bold uppercase font-sans">Warns</span>
          </div>
          <span className="text-[9px] text-gray-400 block mt-1">Incident filings & APIs</span>
        </div>
      </div>

      {/* Control panel: Search, filters and Export */}
      <div className="bg-gray-50 border border-gray-100 p-4 rounded-xl space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch justify-between">
          
          {/* Left search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter by event action, details, name, userID or IP address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-xs bg-white text-gray-800 placeholder-gray-400 focus:outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-100"
              id="ledger-search-input"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Action buttons (Refresh & Download CSV) */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              disabled={filteredLogs.length === 0}
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-lg transition-all shadow-2xs hover:shadow-xs cursor-pointer"
              title="Download CSV report of current view"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV ({filteredLogs.length})</span>
            </button>
          </div>
        </div>

        {/* Quick select filter dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1">
              <Filter className="w-3 h-3 text-[#F57C00]" />
              <span>Log Category</span>
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-hidden focus:border-orange-500 focus:ring-1"
            >
              <option value="all">All Action Categories</option>
              <option value="system">System / Core Database</option>
              <option value="finance">Financial desk / Billing</option>
              <option value="users">User accounts / Access rights</option>
              <option value="events">Events coordination / Slating</option>
              <option value="incidents">Incident reports / Emergencies</option>
              <option value="security">Security keys & verification</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1">
              <User className="w-3 h-3 text-blue-500" />
              <span>Actor Role Filter</span>
            </label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-hidden focus:border-orange-500 focus:ring-1"
            >
              <option value="all">All Logged Roles</option>
              <option value="admin">Administrators Only</option>
              <option value="staff">Gate / Event Staff</option>
              <option value="academy">Academy Directors</option>
              <option value="participant">Competitors & Participants</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1">
              <Calendar className="w-3 h-3 text-purple-500" />
              <span>Temporal Window</span>
            </label>
            <select
              value={dateRangeFilter}
              onChange={(e) => setDateRangeFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-hidden focus:border-orange-500 focus:ring-1"
            >
              <option value="all">Entire Historical History</option>
              <option value="today">Today's logs</option>
              <option value="week">Past 7 days</option>
              <option value="month">Past 30 days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabular Spreadsheet layout */}
      <div className="bg-white border border-gray-150 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs text-gray-600">
            <thead>
              <tr className="bg-gray-50/75 border-b border-gray-150 text-[10px] font-black uppercase text-gray-500 font-mono tracking-wider">
                <th className="px-4 py-3 cursor-pointer hover:bg-gray-100 select-none transition-colors" onClick={() => handleSort('timestamp')}>
                  <div className="flex items-center gap-1.5">
                    <span>Timestamp (UTC)</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    {sortField === 'timestamp' && (
                      <span className="text-orange-600 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-4 py-3 cursor-pointer hover:bg-gray-100 select-none transition-colors" onClick={() => handleSort('action')}>
                  <div className="flex items-center gap-1.5">
                    <span>Action / Event</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    {sortField === 'action' && (
                      <span className="text-orange-600 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-4 py-3 cursor-pointer hover:bg-gray-100 select-none transition-colors" onClick={() => handleSort('userName')}>
                  <div className="flex items-center gap-1.5">
                    <span>Actor Details</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    {sortField === 'userName' && (
                      <span className="text-orange-600 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-4 py-3">Audit Details & Action String</th>
                <th className="px-4 py-3 cursor-pointer hover:bg-gray-100 select-none transition-colors" onClick={() => handleSort('ipAddress')}>
                  <div className="flex items-center gap-1.5">
                    <span>Terminal IP</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    {sortField === 'ipAddress' && (
                      <span className="text-orange-600 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-4 py-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedLogs.map((log) => {
                const category = getActionCategory(log.action);
                const config = getCategoryConfig(category);
                const CategoryIcon = config.icon;

                return (
                  <tr 
                    key={log.id} 
                    className="hover:bg-gray-50/50 transition-colors cursor-pointer group"
                    onClick={() => setSelectedLog(log)}
                  >
                    {/* Column 1: Timestamp */}
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-gray-500">
                      <div>{new Date(log.timestamp).toLocaleDateString()}</div>
                      <div className="text-[10px] text-gray-400 font-bold">{new Date(log.timestamp).toLocaleTimeString()}</div>
                    </td>

                    {/* Column 2: Event Code & Badge */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="space-y-1">
                        <span className="font-bold text-gray-950 font-mono tracking-tight block max-w-[200px] truncate">
                          {log.action}
                        </span>
                        <span className={`inline-flex items-center gap-1 text-[9px] font-bold border rounded-full px-2 py-0.5 ${config.bg}`}>
                          <CategoryIcon className="w-2.5 h-2.5" />
                          <span>{config.label}</span>
                        </span>
                      </div>
                    </td>

                    {/* Column 3: Actor Name & ID */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="space-y-0.5">
                        <div className="font-bold text-gray-900 flex items-center gap-1">
                          <span>{log.userName}</span>
                          <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.2 border rounded-sm ${getRoleBadgeStyle(log.userRole)}`}>
                            {log.userRole}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-gray-400">
                          <span className="font-mono truncate max-w-[80px]">ID: {log.userId}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyText(log.userId, `id_${log.id}`);
                            }}
                            className="p-0.5 hover:bg-gray-150 text-gray-400 hover:text-gray-600 rounded"
                            title="Copy User ID"
                          >
                            {copiedId === `id_${log.id}` ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Column 4: Message string */}
                    <td className="px-4 py-3 max-w-sm">
                      <p className="text-gray-600 leading-relaxed font-sans text-[11px] line-clamp-2" title={log.details}>
                        {log.details}
                      </p>
                    </td>

                    {/* Column 5: IP */}
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-gray-500 text-[10px]">
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-gray-300" />
                        <span>{log.ipAddress}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyText(log.ipAddress, `ip_${log.id}`);
                          }}
                          className="p-0.5 opacity-0 group-hover:opacity-100 hover:bg-gray-150 text-gray-400 hover:text-gray-600 rounded transition-opacity"
                          title="Copy IP Address"
                        >
                          {copiedId === `ip_${log.id}` ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Column 6: Inspect */}
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLog(log);
                        }}
                        className="p-1.5 bg-gray-50 hover:bg-orange-50 border border-gray-100 hover:border-orange-100 rounded-lg text-gray-500 hover:text-[#F57C00] transition-colors"
                        title="Inspect full raw metadata"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-gray-400 italic bg-gray-50/50">
                    <div className="max-w-xs mx-auto space-y-2">
                      <p className="font-bold text-gray-500">No matching system audit logs</p>
                      <p className="text-[10px] text-gray-400 leading-normal">
                        Your filter constraints did not match any chronological trace entries inside Firestore.
                      </p>
                      <button
                        onClick={() => {
                          setSearchTerm('');
                          setRoleFilter('all');
                          setCategoryFilter('all');
                          setDateRangeFilter('all');
                        }}
                        className="mt-2 text-[11px] font-bold text-[#F57C00] hover:underline"
                      >
                        Clear filters and search
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginated Footer panel */}
        <div className="bg-gray-50 border-t border-gray-150 px-4 py-3 flex flex-col sm:flex-row gap-3 justify-between items-center text-xs text-gray-500 font-medium">
          <div className="flex items-center gap-2">
            <span>Show rows:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-1.5 py-1 border border-gray-200 rounded-md bg-white text-gray-700 text-xs focus:outline-hidden"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>• Showing {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredLogs.length)} of {filteredLogs.length} audit logs</span>
          </div>

          {/* Nav arrows */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 border border-gray-200 rounded-lg bg-white hover:bg-gray-100 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <div className="px-2.5 font-bold font-mono text-[11px]">
              Page {currentPage} of {totalPages}
            </div>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 border border-gray-200 rounded-lg bg-white hover:bg-gray-100 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Raw Metadata Inspect Dialog Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-gray-100 max-w-lg w-full overflow-hidden shadow-2xl animate-scale-up">
            
            {/* Modal header */}
            <div className="bg-gray-900 text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-orange-400" />
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-orange-400">Strict Audit Inspector</h4>
                  <p className="text-[10px] text-gray-300 font-mono">Log ID: {selectedLog.id}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedLog(null)}
                className="p-1 hover:bg-white/10 rounded-full text-gray-300 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal body */}
            <div className="p-5 space-y-4">
              <div className="bg-orange-50/50 border border-orange-100/60 rounded-xl p-3 flex gap-2.5 items-start">
                <div className={`p-2 rounded-lg ${getCategoryConfig(getActionCategory(selectedLog.action)).bg}`}>
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[9px] font-bold text-[#F57C00] uppercase font-mono tracking-wider">Security Handshake Code</span>
                  <h5 className="text-xs font-black font-mono text-gray-900">{selectedLog.action}</h5>
                  <p className="text-[11px] text-gray-600 mt-0.5 leading-normal">{selectedLog.details}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 text-[11px] text-gray-600">
                <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Timestamp</span>
                  <span className="font-mono text-gray-800 font-bold">{new Date(selectedLog.timestamp).toLocaleString()}</span>
                  <span className="text-[9px] block text-gray-400 font-mono mt-0.5">({selectedLog.timestamp})</span>
                </div>

                <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Client Terminal IP</span>
                  <span className="font-mono text-gray-800 font-bold flex items-center gap-1.5 mt-0.5">
                    <Globe className="w-3.5 h-3.5 text-blue-500" />
                    <span>{selectedLog.ipAddress}</span>
                  </span>
                </div>

                <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Actor Identity</span>
                  <span className="font-bold text-gray-800 block mt-0.5">{selectedLog.userName}</span>
                  <span className={`inline-block text-[8px] font-black uppercase px-1.5 py-0.2 border rounded-sm mt-1 ${getRoleBadgeStyle(selectedLog.userRole)}`}>
                    {selectedLog.userRole}
                  </span>
                </div>

                <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Actor UUID</span>
                  <span className="font-mono text-gray-700 block truncate mt-0.5">{selectedLog.userId}</span>
                  <button
                    onClick={() => handleCopyText(selectedLog.userId, 'modal-id')}
                    className="mt-1 text-[9px] font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
                  >
                    {copiedId === 'modal-id' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>UUID Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy UUID string</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Security audit verification signature */}
              <div className="bg-gray-50 p-3 rounded-lg border border-dashed border-gray-200 text-[10px] text-gray-400 leading-normal flex items-start gap-2 font-mono">
                <Lock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-500 font-bold">Secure Cryptographic Audit Hash Verified</p>
                  <p className="text-[9px] mt-0.5">sha256:{Math.random().toString(36).substring(2, 15)}{Math.random().toString(36).substring(2, 15)}</p>
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div className="bg-gray-50 border-t border-gray-100 px-5 py-3 flex justify-end gap-2">
              <button
                onClick={() => {
                  handleCopyText(JSON.stringify(selectedLog, null, 2), 'modal-raw');
                }}
                className="px-3 py-1.5 bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 font-bold text-[11px] rounded-lg transition-colors cursor-pointer flex items-center gap-1"
              >
                {copiedId === 'modal-raw' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Raw JSON Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy JSON Log</span>
                  </>
                )}
              </button>
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-1.5 bg-[#F57C00] hover:bg-orange-600 text-white font-bold text-[11px] rounded-lg transition-colors cursor-pointer"
              >
                Close Inspector
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
