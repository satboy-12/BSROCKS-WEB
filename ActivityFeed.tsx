import React, { useState } from 'react';
import { AuditLog } from '../types';
import { Search, Shield, ShieldAlert, DollarSign, Users, Database, Calendar, ClipboardList, CheckCircle2, FileText } from 'lucide-react';

interface ActivityFeedProps {
  logs: AuditLog[];
}

export default function ActivityFeed({ logs }: ActivityFeedProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Categorize action strings into logical semantic buckets
  const getActionCategory = (action: string): 'system' | 'finance' | 'users' | 'events' | 'incidents' | 'security' => {
    const act = action.toUpperCase();
    if (act.includes('BACKUP') || act.includes('RESTORE') || act.includes('MAINTENANCE')) return 'system';
    if (act.includes('REFUND') || act.includes('REGISTRATION') || act.includes('PAYMENT') || act.includes('BILL')) return 'finance';
    if (act.includes('USER') || act.includes('STAFF') || act.includes('ROSTER') || act.includes('ROLE')) return 'users';
    if (act.includes('EVENT') || act.includes('CATEGORY') || act.includes('SLOT')) return 'events';
    if (act.includes('INCIDENT') || act.includes('RESOLVED') || act.includes('ALERT')) return 'incidents';
    return 'security';
  };

  // Get color configurations for different action categories
  const getBadgeStyle = (category: string) => {
    switch (category) {
      case 'system':
        return {
          bg: 'bg-purple-50 border-purple-100 text-purple-700',
          dot: 'bg-purple-500 shadow-[0_0_4px_#A78BFA]',
          icon: Database
        };
      case 'finance':
        return {
          bg: 'bg-emerald-50 border-emerald-100 text-emerald-700',
          dot: 'bg-emerald-500 shadow-[0_0_4px_#34D399]',
          icon: DollarSign
        };
      case 'users':
        return {
          bg: 'bg-blue-50 border-blue-100 text-blue-700',
          dot: 'bg-blue-500 shadow-[0_0_4px_#60A5FA]',
          icon: Users
        };
      case 'events':
        return {
          bg: 'bg-amber-50 border-amber-100 text-amber-700',
          dot: 'bg-amber-500 shadow-[0_0_4px_#FBBF24]',
          icon: Calendar
        };
      case 'incidents':
        return {
          bg: 'bg-red-50 border-red-100 text-red-700',
          dot: 'bg-red-500 shadow-[0_0_4px_#F87171]',
          icon: ShieldAlert
        };
      default:
        return {
          bg: 'bg-gray-100 border-gray-200 text-gray-700',
          dot: 'bg-gray-500',
          icon: Shield
        };
    }
  };

  // Filter logs chronologically sorted (newest first)
  const filteredLogs = [...logs]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .filter(log => {
      const matchesSearch = 
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.userName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesRole = filterRole === 'all' || log.userRole === filterRole;
      
      const cat = getActionCategory(log.action);
      const matchesCategory = filterCategory === 'all' || cat === filterCategory;

      return matchesSearch && matchesRole && matchesCategory;
    });

  return (
    <div className="space-y-4" id="activity-feed-component">
      {/* Search & Filter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
        
        {/* Search bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search action logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-100"
            id="activity-search-input"
          />
        </div>

        {/* Category filter */}
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-100"
          id="activity-filter-category"
        >
          <option value="all">All Action Categories</option>
          <option value="system">System / Database Maintenance</option>
          <option value="finance">Financial desk / Billing</option>
          <option value="users">User permissions & staff</option>
          <option value="events">Events setup & schedules</option>
          <option value="incidents">Incidents & troubleshooting</option>
          <option value="security">General Security checks</option>
        </select>

        {/* Role filter */}
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-100"
          id="activity-filter-role"
        >
          <option value="all">All Actor Roles</option>
          <option value="admin">Administrators</option>
          <option value="staff">Staff members</option>
          <option value="academy">Academy administrators</option>
          <option value="participant">Participants</option>
        </select>

      </div>

      {/* Main scannable list feed */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-xs">
        <div className="divide-y divide-gray-50 max-h-[480px] overflow-y-auto scrollbar">
          {filteredLogs.map(log => {
            const cat = getActionCategory(log.action);
            const style = getBadgeStyle(cat);
            const BadgeIcon = style.icon;

            return (
              <div 
                key={log.id} 
                className="p-4 hover:bg-gray-50/70 transition-colors flex flex-col sm:flex-row gap-4 justify-between sm:items-start text-xs text-gray-600 font-sans"
              >
                {/* Left block: Category icon and log content */}
                <div className="flex gap-3.5 items-start">
                  <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center border ${style.bg}`}>
                    <BadgeIcon className="w-4 h-4" />
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-gray-950 font-mono tracking-tight">{log.action}</span>
                      <span className={`inline-flex items-center gap-1.5 text-[9px] font-bold border rounded-full px-2.5 py-0.5 ${style.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                        <span>{cat.toUpperCase()}</span>
                      </span>
                    </div>

                    <p className="text-gray-600 leading-relaxed font-sans">{log.details}</p>

                    {/* Meta: Actor name, role badge, timestamp */}
                    <div className="flex items-center gap-2 flex-wrap text-[10px] text-gray-400 mt-1">
                      <span className="font-semibold text-gray-600">{log.userName}</span>
                      <span>({log.userRole.toUpperCase()})</span>
                      <span>•</span>
                      <span>IP: <strong className="font-mono text-gray-500">{log.ipAddress}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Right block: Timestamp */}
                <div className="sm:text-right shrink-0 text-[10px] text-gray-400 self-end sm:self-start font-mono">
                  <span>{new Date(log.timestamp).toLocaleDateString()}</span>
                  <span className="block mt-0.5 text-gray-500 font-bold">{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>

              </div>
            );
          })}

          {filteredLogs.length === 0 && (
            <div className="py-14 text-center text-gray-400 italic bg-gray-50">
              No matching activity records found in the audit feed.
            </div>
          )}
        </div>

        {/* Counter footer summary */}
        <div className="bg-gray-50 border-t border-gray-100 px-4 py-2.5 flex justify-between items-center text-[10px] text-gray-400">
          <span>Showing {filteredLogs.length} of {logs.length} logged entries</span>
          <span className="font-bold uppercase text-orange-600">Secure Audit Feed Active</span>
        </div>
      </div>
    </div>
  );
}
