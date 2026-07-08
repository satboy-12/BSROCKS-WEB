import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, Search, SlidersHorizontal, Check, X, Edit, Trash2, 
  RefreshCw, TrendingUp, Users, DollarSign, Award, Grid, 
  Printer, ArrowUpRight, BarChart3, Calendar, ShieldCheck 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';

interface GoogleSheetsDBProps {
  records: any[];
  onApproveRecord: (registrationId: string, customSlot: string) => void;
  onRejectRecord: (registrationId: string, remarks: string) => void;
  onBulkAction: (action: 'approve' | 'reject' | 'delete', ids: string[]) => void;
}

export default function GoogleSheetsDB({ 
  records, 
  onApproveRecord, 
  onRejectRecord,
  onBulkAction 
}: GoogleSheetsDBProps) {
  // Sheets Simulation Tab State
  const [activeTab, setActiveTab] = useState<'Participant_Master' | 'Approved' | 'Pending Approval' | 'Rejected' | 'Payments' | 'Attendance' | 'Certificates' | 'QR Codes' | 'Analytics'>('Pending Approval');
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  
  // Selection state for Bulk Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rejectionNotes, setRejectionNotes] = useState<string>('');
  const [activeRejectionModalId, setActiveRejectionModalId] = useState<string | null>(null);
  const [slotAssignment, setSlotAssignment] = useState<string>('');
  const [activeApproveModalId, setActiveApproveModalId] = useState<string | null>(null);

  // Filter records based on active tab
  const getFilteredRecords = () => {
    return records.filter(record => {
      // Tab Filtering
      if (activeTab === 'Approved' && record.approvalStatus !== 'Approved') return false;
      if (activeTab === 'Pending Approval' && record.approvalStatus !== 'Pending Approval') return false;
      if (activeTab === 'Rejected' && record.approvalStatus !== 'Rejected') return false;
      if (activeTab === 'Payments' && record.paymentStatus !== 'paid') {
        // Show pending or paid in master but let's show all for payment tab
      }
      if (activeTab === 'Attendance' && record.approvalStatus !== 'Approved') return false; // Only approved can attend
      if (activeTab === 'Certificates' && record.approvalStatus !== 'Approved') return false; // Only approved get certs
      if (activeTab === 'QR Codes' && record.approvalStatus !== 'Approved') return false; // Only approved get QRs

      // Search matching
      const matchesSearch = 
        record.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.registrationId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.mobileNumber?.includes(searchTerm);

      // Category matching
      const matchesCategory = !categoryFilter || record.category === categoryFilter;
      
      // District matching
      const matchesDistrict = !districtFilter || record.district?.toLowerCase().includes(districtFilter.toLowerCase());

      return matchesSearch && matchesCategory && matchesDistrict;
    });
  };

  const filtered = getFilteredRecords();

  // Stats calculation
  const totalRegistrations = records.length;
  const pendingCount = records.filter(r => r.approvalStatus === 'Pending Approval').length;
  const approvedCount = records.filter(r => r.approvalStatus === 'Approved').length;
  const rejectedCount = records.filter(r => r.approvalStatus === 'Rejected').length;
  const totalRevenue = records.reduce((acc, r) => acc + (r.paymentStatus === 'paid' ? 1499 : 0), 0);

  // Charts data calculation
  const getCategoryData = () => {
    const counts: Record<string, number> = {};
    records.forEach(r => {
      counts[r.category || 'Other'] = (counts[r.category || 'Other'] || 0) + 1;
    });
    return Object.keys(counts).map(name => ({ name, value: counts[name] }));
  };

  const getDistrictData = () => {
    const counts: Record<string, number> = {};
    records.forEach(r => {
      const dist = r.district || 'Unspecified';
      counts[dist] = (counts[dist] || 0) + 1;
    });
    return Object.keys(counts).map(name => ({ name, registrations: counts[name] })).slice(0, 5);
  };

  const getStatusData = () => [
    { name: 'Pending Approval', value: pendingCount, color: '#F59E0B' },
    { name: 'Approved & Active', value: approvedCount, color: '#10B981' },
    { name: 'Rejected Applications', value: rejectedCount, color: '#EF4444' }
  ];

  const categoryChartData = getCategoryData();
  const districtChartData = getDistrictData();
  const statusChartData = getStatusData();

  const COLORS = ['#673AB7', '#FFC107', '#00BCD4', '#E91E63', '#4CAF50'];

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filtered.map(r => r.registrationId));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRecord = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const triggerApprove = (id: string) => {
    const num = Math.floor(100 + Math.random() * 900);
    setSlotAssignment(`Slot ${num} (Stage A) - 10:30 AM`);
    setActiveApproveModalId(id);
  };

  const submitApprove = () => {
    if (activeApproveModalId) {
      onApproveRecord(activeApproveModalId, slotAssignment);
      setActiveApproveModalId(null);
      setSelectedIds(prev => prev.filter(id => id !== activeApproveModalId));
    }
  };

  const triggerReject = (id: string) => {
    setRejectionNotes('Information mismatch or unclear government documents uploaded.');
    setActiveRejectionModalId(id);
  };

  const submitReject = () => {
    if (activeRejectionModalId) {
      onRejectRecord(activeRejectionModalId, rejectionNotes);
      setActiveRejectionModalId(null);
      setSelectedIds(prev => prev.filter(id => id !== activeRejectionModalId));
    }
  };

  const triggerBulkApprove = () => {
    selectedIds.forEach((id, index) => {
      const num = Math.floor(100 + Math.random() * 900);
      onApproveRecord(id, `Bulk Slot ${num} - Stage B`);
    });
    setSelectedIds([]);
    alert(`Successfully approved ${selectedIds.length} records in bulk and synchronized to Firebase!`);
  };

  const triggerBulkReject = () => {
    selectedIds.forEach(id => {
      onRejectRecord(id, 'Bulk rejection: Incomplete records / documentation verification failure.');
    });
    setSelectedIds([]);
    alert(`Rejected ${selectedIds.length} records in bulk.`);
  };

  return (
    <div className="space-y-6" id="google-sheets-db-root">
      
      {/* Top Banner stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-xs flex items-center gap-3 text-left">
          <div className="bg-purple-50 p-2.5 rounded-xl">
            <Users className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Intake Records</span>
            <span className="text-xl font-black text-gray-800 font-mono">{totalRegistrations}</span>
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-xs flex items-center gap-3 text-left">
          <div className="bg-amber-50 p-2.5 rounded-xl">
            <RefreshCw className="w-5 h-5 text-amber-500 animate-spin-slow" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Awaiting Review</span>
            <span className="text-xl font-black text-amber-600 font-mono">{pendingCount}</span>
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-xs flex items-center gap-3 text-left">
          <div className="bg-emerald-50 p-2.5 rounded-xl">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Firebase Synced</span>
            <span className="text-xl font-black text-emerald-600 font-mono">{approvedCount}</span>
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-xs flex items-center gap-3 text-left">
          <div className="bg-red-50 p-2.5 rounded-xl">
            <X className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Rejected Forms</span>
            <span className="text-xl font-black text-red-600 font-mono">{rejectedCount}</span>
          </div>
        </div>

        <div className="col-span-2 md:col-span-1 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 p-4 rounded-2xl shadow-xs flex items-center gap-3 text-left">
          <div className="bg-emerald-500 text-white p-2.5 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider block">Sponsorship Fees</span>
            <span className="text-xl font-black text-emerald-700 font-mono">₹{(totalRegistrations * 1499).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Sheets Style Tabs Layout Container */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        
        {/* Google Sheets Header & Control bar */}
        <div className="bg-emerald-800 text-white px-5 py-3.5 flex flex-wrap justify-between items-center gap-4 border-b border-emerald-900">
          <div className="flex items-center gap-2.5">
            <div className="bg-white/10 p-1.5 rounded-lg border border-white/10">
              <Grid className="w-5 h-5 text-emerald-200" />
            </div>
            <div className="text-left">
              <h2 className="text-sm font-bold tracking-tight">BS_World_Records_Operations_v2.0</h2>
              <p className="text-[10px] text-emerald-100/80">Real-time Sheets Intake sync database</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <span className="bg-white/10 px-3 py-1 rounded-md text-[10px] font-mono border border-emerald-700 font-bold">
              ● Sheets API Connection Live
            </span>
            <span className="bg-orange-500/10 text-orange-200 px-3 py-1 rounded-md text-[10px] border border-orange-500/20 font-bold">
              ● Firestore Sync Agent Enabled
            </span>
          </div>
        </div>

        {/* Sheets Tab selector */}
        <div className="bg-gray-100 border-b border-gray-200 flex items-end overflow-x-auto select-none scrollbar-none">
          {([
            { id: 'Participant_Master', title: '👥 Participant_Master', activeColor: 'border-b-2 border-emerald-600 text-emerald-700 bg-white font-bold' },
            { id: 'Pending Approval', title: '📥 Pending Approval', count: pendingCount, activeColor: 'border-b-2 border-amber-500 text-amber-700 bg-white font-bold' },
            { id: 'Approved', title: '✅ Approved_Active', count: approvedCount, activeColor: 'border-b-2 border-emerald-600 text-emerald-700 bg-white font-bold' },
            { id: 'Rejected', title: '❌ Rejected', count: rejectedCount, activeColor: 'border-b-2 border-red-500 text-red-700 bg-white font-bold' },
            { id: 'Payments', title: '💳 Payments', activeColor: 'border-b-2 border-blue-500 text-blue-700 bg-white font-bold' },
            { id: 'Attendance', title: '⏱️ Attendance', activeColor: 'border-b-2 border-cyan-500 text-cyan-700 bg-white font-bold' },
            { id: 'Certificates', title: '🏆 Certificates', activeColor: 'border-b-2 border-yellow-600 text-yellow-700 bg-white font-bold' },
            { id: 'QR Codes', title: '📱 QR Codes', activeColor: 'border-b-2 border-purple-600 text-purple-700 bg-white font-bold' },
            { id: 'Analytics', title: '📊 Live_Analytics', activeColor: 'border-b-2 border-orange-500 text-orange-700 bg-white font-bold' }
          ] as { id: string; title: string; count?: number; activeColor: string }[]).map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setSelectedIds([]); }}
              className={`px-4.5 py-2.5 text-xs shrink-0 cursor-pointer border-r border-gray-200 transition-all ${activeTab === tab.id ? tab.activeColor : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <div className="flex items-center gap-1.5">
                <span>{tab.title}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${tab.id === 'Pending Approval' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                    {tab.count}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Sheets Toolbar Filters */}
        {activeTab !== 'Analytics' && (
          <div className="bg-gray-50 p-3.5 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4 text-left">
            <div className="flex flex-wrap items-center gap-3">
              
              {/* Search box */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search Registration ID, Name, Email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-1.5 border border-gray-200 rounded-lg text-xs bg-white w-64 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* District Filter */}
              <input
                type="text"
                placeholder="Filter by District..."
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />

              {/* Category Filter */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-600 focus:outline-none"
              >
                <option value="">All Categories</option>
                <option value="Instrumental Speed">Instrumental Speed</option>
                <option value="Percussion Speed">Percussion Speed</option>
                <option value="Endurance & Stamina">Endurance & Stamina</option>
                <option value="Vocal Performance">Vocal Performance</option>
              </select>

            </div>

            {/* Bulk actions tools */}
            <div className="flex items-center gap-2">
              {selectedIds.length > 0 && (
                <div className="flex items-center gap-2 animate-pulse bg-orange-50 border border-orange-100 px-3 py-1 rounded-xl">
                  <span className="text-[10px] text-orange-700 font-bold">{selectedIds.length} Rows Selected:</span>
                  {activeTab === 'Pending Approval' && (
                    <>
                      <button
                        onClick={triggerBulkApprove}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[9px] px-2 py-1 rounded-md flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3" /> Approve All
                      </button>
                      <button
                        onClick={triggerBulkReject}
                        className="bg-red-500 hover:bg-red-600 text-white font-bold text-[9px] px-2 py-1 rounded-md flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3 h-3" /> Reject All
                      </button>
                    </>
                  )}
                </div>
              )}

              <button
                onClick={() => {
                  setSearchTerm('');
                  setDistrictFilter('');
                  setCategoryFilter('');
                  setSelectedIds([]);
                }}
                className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-500 rounded-lg cursor-pointer text-xs"
                title="Reset search filters"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* DATA CONTAINER AREA */}
        <div className="overflow-x-auto min-h-[400px]">
          {activeTab === 'Analytics' ? (
            /* ANALYTICS TAB DESIGN */
            <div className="p-6 space-y-6 text-left">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Application state summary distribution */}
                <div className="bg-gray-50 border border-gray-100 p-5 rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-purple-600" />
                    Attempt Pipeline Status Ratio
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {statusChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* District Distribution Chart */}
                <div className="bg-gray-50 border border-gray-100 p-5 rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-emerald-600" />
                    Top Active Geographies (District-wise)
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={districtChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={10} />
                        <YAxis fontSize={10} />
                        <Tooltip />
                        <Bar dataKey="registrations" fill="#00BCD4">
                          {districtChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Category-wise breakdown */}
                <div className="bg-gray-50 border border-gray-100 p-5 rounded-2xl space-y-4 md:col-span-2">
                  <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-orange-500" />
                    Attempt Categories Allocation Volume
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={9} />
                        <YAxis fontSize={10} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#673AB7" radius={[10, 10, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>
            </div>
          ) : (
            /* SPREADSHEET TABLE GRID VIEW */
            <table className="w-full text-left border-collapse min-w-[1200px]">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-200 text-[10px] font-bold text-gray-600 uppercase">
                  <th className="px-3 py-2.5 text-center w-12 border-r border-gray-200">
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={filtered.length > 0 && selectedIds.length === filtered.length}
                      className="w-3.5 h-3.5 rounded-sm"
                    />
                  </th>
                  <th className="px-3 py-2.5 border-r border-gray-200 w-12 text-center">Row</th>
                  <th className="px-3 py-2.5 border-r border-gray-200 w-36">Registration ID</th>
                  <th className="px-3 py-2.5 border-r border-gray-200 w-24">Status</th>
                  <th className="px-3 py-2.5 border-r border-gray-200 w-48">Full Name</th>
                  <th className="px-3 py-2.5 border-r border-gray-200 w-44">Email Address</th>
                  <th className="px-3 py-2.5 border-r border-gray-200 w-32">Mobile</th>
                  <th className="px-3 py-2.5 border-r border-gray-200 w-32">District / State</th>
                  <th className="px-3 py-2.5 border-r border-gray-200 w-48">Event Target Attempt</th>
                  <th className="px-3 py-2.5 border-r border-gray-200 w-28">Payment</th>
                  {activeTab === 'Attendance' && <th className="px-3 py-2.5 border-r border-gray-200 w-32">Attendance</th>}
                  {activeTab === 'Certificates' && <th className="px-3 py-2.5 border-r border-gray-200 w-32">Certificate ID</th>}
                  {activeTab === 'QR Codes' && <th className="px-3 py-2.5 border-r border-gray-200 w-32">QR Sync</th>}
                  <th className="px-3 py-2.5 text-center w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs font-medium text-gray-700">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={13} className="text-center py-16 text-gray-400 font-bold">
                      No matching records found in this Sheet Tab.
                    </td>
                  </tr>
                ) : (
                  filtered.map((record, index) => {
                    const isSelected = selectedIds.includes(record.registrationId);
                    return (
                      <tr 
                        key={record.registrationId} 
                        className={`hover:bg-gray-50/50 transition-colors ${isSelected ? 'bg-emerald-50/20' : ''}`}
                      >
                        {/* Selector */}
                        <td className="px-3 py-2 text-center border-r border-gray-100">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleSelectRecord(record.registrationId)}
                            className="w-3.5 h-3.5 rounded-sm"
                          />
                        </td>
                        
                        {/* Row Index */}
                        <td className="px-3 py-2 text-center text-[10px] text-gray-400 border-r border-gray-100 font-mono">
                          {index + 2} {/* Standard spreadsheet headers index */}
                        </td>

                        {/* ID */}
                        <td className="px-3 py-2 border-r border-gray-100 font-mono font-bold text-[#673AB7]">
                          {record.registrationId}
                        </td>

                        {/* Approval Status Badge */}
                        <td className="px-3 py-2 border-r border-gray-100">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${record.approvalStatus === 'Approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : record.approvalStatus === 'Rejected' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-amber-50 text-amber-600 border border-amber-200'}`}>
                            {record.approvalStatus}
                          </span>
                        </td>

                        {/* Name */}
                        <td className="px-3 py-2 border-r border-gray-100 font-bold text-gray-900">
                          {record.fullName}
                        </td>

                        {/* Email */}
                        <td className="px-3 py-2 border-r border-gray-100 text-gray-500 font-normal">
                          {record.email}
                        </td>

                        {/* Mobile */}
                        <td className="px-3 py-2 border-r border-gray-100 font-mono text-gray-600 text-[11px]">
                          {record.mobileNumber}
                        </td>

                        {/* District */}
                        <td className="px-3 py-2 border-r border-gray-100 text-[11px]">
                          {record.district}, {record.state}
                        </td>

                        {/* Event Name */}
                        <td className="px-3 py-2 border-r border-gray-100 text-xs text-gray-800 font-semibold truncate max-w-xs">
                          {record.eventName}
                        </td>

                        {/* Payment */}
                        <td className="px-3 py-2 border-r border-gray-100">
                          <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold ${record.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                            ₹1,499 {record.paymentStatus?.toUpperCase()}
                          </span>
                        </td>

                        {/* Dynamic extra cols */}
                        {activeTab === 'Attendance' && (
                          <td className="px-3 py-2 border-r border-gray-100">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold ${record.attendanceStatus === 'Present' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-500'}`}>
                              {record.attendanceStatus || 'Absent'}
                            </span>
                          </td>
                        )}

                        {activeTab === 'Certificates' && (
                          <td className="px-3 py-2 border-r border-gray-100 font-mono text-xs font-bold text-yellow-700">
                            {record.certificateNumber || 'Pending Approve'}
                          </td>
                        )}

                        {activeTab === 'QR Codes' && (
                          <td className="px-3 py-2 border-r border-gray-100">
                            <span className="text-[10px] bg-purple-50 text-purple-700 border border-purple-100 px-2 py-0.5 rounded-md font-mono">
                              Synced - Read-Safe
                            </span>
                          </td>
                        )}

                        {/* Actions */}
                        <td className="px-3 py-2 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {record.approvalStatus === 'Pending Approval' ? (
                              <>
                                <button
                                  onClick={() => triggerApprove(record.registrationId)}
                                  className="p-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded border border-emerald-200 cursor-pointer"
                                  title="Verify & Sync Approved records to Firebase"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => triggerReject(record.registrationId)}
                                  className="p-1 bg-red-50 hover:bg-red-100 text-red-600 rounded border border-red-200 cursor-pointer"
                                  title="Reject Application"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <span className="text-[10px] text-gray-400 font-bold uppercase select-none">
                                Review Done
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Sheets Table Status Row */}
        <div className="bg-gray-100 border-t border-gray-200 px-5 py-2 flex justify-between items-center text-[10px] text-gray-500 font-mono">
          <span>Row 1 to {filtered.length + 1} shown</span>
          <span>Google sheets simulator v1.0 • Connected to Live Firestore Provider simulation</span>
        </div>

      </div>

      {/* MODAL DIALOGS */}
      
      {/* 1. APPROVAL SLOT MODAL */}
      <AnimatePresence>
        {activeApproveModalId && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 border border-gray-100 shadow-2xl text-left"
            >
              <h3 className="font-bold text-gray-900 text-sm tracking-tight uppercase border-b border-gray-100 pb-2">
                Verify & Sync to Firebase Real-time
              </h3>
              
              <div className="space-y-3 text-xs">
                <p className="text-gray-500 leading-relaxed">
                  Approving record <span className="font-mono font-bold text-[#673AB7]">{activeApproveModalId}</span> will automatically:
                </p>
                <ul className="list-disc pl-4 text-[11px] text-gray-500 space-y-1">
                  <li>Generate official attempt certificate registration reference</li>
                  <li>Assign structured slot coordinates</li>
                  <li>Provision participant login credentials inside production Firebase Auth</li>
                </ul>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Assign Attempt Slot Coordinates</label>
                  <input
                    type="text"
                    value={slotAssignment}
                    onChange={(e) => setSlotAssignment(e.target.value)}
                    placeholder="e.g. Stage A - Slot 215"
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs font-bold pt-2">
                <button
                  onClick={() => setActiveApproveModalId(null)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={submitApprove}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg cursor-pointer"
                >
                  Verify & Sync
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. REJECTION MODAL */}
      <AnimatePresence>
        {activeRejectionModalId && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 border border-gray-100 shadow-2xl text-left"
            >
              <h3 className="font-bold text-gray-900 text-sm tracking-tight uppercase border-b border-gray-100 pb-2">
                Reject Application
              </h3>

              <div className="space-y-3 text-xs">
                <p className="text-gray-500 leading-relaxed">
                  Provide audit reasons why application <span className="font-mono font-bold text-[#673AB7]">{activeRejectionModalId}</span> fails verification checks:
                </p>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Rejection Remarks</label>
                  <textarea
                    value={rejectionNotes}
                    onChange={(e) => setRejectionNotes(e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs h-20 resize-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs font-bold pt-2">
                <button
                  onClick={() => setActiveRejectionModalId(null)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={submitReject}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg cursor-pointer"
                >
                  Confirm Reject
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
