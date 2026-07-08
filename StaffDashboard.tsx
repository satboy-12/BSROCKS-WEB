import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserProfile, RecordEvent, ParticipantRegistration, IncidentReport } from '../types';
import { 
  QrCode, Search, CheckCircle, Gift, Award, FileText, AlertTriangle, 
  MapPin, Check, Camera, Sparkles, RefreshCw, AlertCircle, PlusCircle, Video,
  Printer, User, List, ShieldCheck
} from 'lucide-react';
import CameraQRScanner from './CameraQRScanner';
import StageTracker from './StageTracker';
import CertificateBadgeModal from './CertificateBadgeModal';

interface StaffDashboardProps {
  user: UserProfile;
  events: RecordEvent[];
  registrations: ParticipantRegistration[];
  incidentReports: IncidentReport[];
  markCheckedIn: (regId: string) => void;
  distributeFood: (regId: string) => void;
  distributeMedal: (regId: string) => void;
  distributeCertificate: (regId: string) => void;
  addIncidentReport: (report: Omit<IncidentReport, 'id' | 'timestamp'>) => void;
  updateRegistrationStatus: (
    regId: string, 
    statusField: 'paymentStatus' | 'checkedIn' | 'foodDistributed' | 'medalDistributed' | 'certificateDistributed', 
    newValue: any
  ) => void;
  updateProfile: (updated: UserProfile) => void;
  
  // Tab sync optional overrides
  activeTab?: 'scanner' | 'categories_list' | 'cert_verifier' | 'incidents' | 'profile';
  onTabChange?: (tab: 'scanner' | 'categories_list' | 'cert_verifier' | 'incidents' | 'profile') => void;
}

export default function StaffDashboard({
  user,
  events,
  registrations,
  incidentReports,
  markCheckedIn,
  distributeFood,
  distributeMedal,
  distributeCertificate,
  addIncidentReport,
  updateRegistrationStatus,
  updateProfile,
  activeTab: controlledActiveTab,
  onTabChange
}: StaffDashboardProps) {
  const [localActiveTab, setLocalActiveTab] = useState<'scanner' | 'categories_list' | 'cert_verifier' | 'incidents' | 'profile'>('scanner');
  const activeTab = controlledActiveTab || localActiveTab;
  const setActiveTab = onTabChange || setLocalActiveTab;
  const [selectedScanRegId, setSelectedScanRegId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<string>('All');
  const [enteredCertId, setEnteredCertId] = useState<string>('');
  const [verifiedCertReg, setVerifiedCertReg] = useState<ParticipantRegistration | null>(null);
  const [certVerificationError, setCertVerificationError] = useState<string>('');
  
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
  
  // Scanning animation states
  const [isScanning, setIsScanning] = useState(false);
  const [scannedRegistration, setScannedRegistration] = useState<ParticipantRegistration | null>(null);
  const [isUsingRealCamera, setIsUsingRealCamera] = useState(false);
  const [printingRegistration, setPrintingRegistration] = useState<ParticipantRegistration | null>(null);

  // Compute the live state from registrations so any check-in/distribution changes are immediately visible
  const currentScannedRegistration = scannedRegistration
    ? (registrations.find(r => r.id === scannedRegistration.id) || scannedRegistration)
    : null;

  const handleRealScanSuccess = (decodedValue: string) => {
    let matchedId = decodedValue;
    if (decodedValue.includes('_')) {
      const parts = decodedValue.split('_');
      if (parts.length >= 3) {
        matchedId = parts[2];
      }
    }

    const match = registrations.find(r => r.id.toLowerCase() === matchedId.toLowerCase());
    if (match) {
      setScannedRegistration(match);
      setSelectedScanRegId(match.id);
      setIsUsingRealCamera(false);
      // Automatically trigger the check-in process!
      if (!match.checkedIn) {
        markCheckedIn(match.id);
      }
    } else {
      const partialMatch = registrations.find(r => decodedValue.toLowerCase().includes(r.id.toLowerCase()));
      if (partialMatch) {
        setScannedRegistration(partialMatch);
        setSelectedScanRegId(partialMatch.id);
        setIsUsingRealCamera(false);
        // Automatically trigger the check-in process!
        if (!partialMatch.checkedIn) {
          markCheckedIn(partialMatch.id);
        }
      } else {
        alert("Scan Decrypted, but Registration ID not found in active records: " + matchedId);
        setIsUsingRealCamera(false);
      }
    }
  };

  // Incident Logging State
  const [incParticipantName, setIncParticipantName] = useState('');
  const [incRegId, setIncRegId] = useState('');
  const [incType, setIncType] = useState<IncidentReport['issueType']>('Payment');
  const [incDesc, setIncDesc] = useState('');
  const [incSuccess, setIncSuccess] = useState(false);

  // Find staff's assigned event
  const assignedEvent = events.find(e => e.id === user.assignedEventId) || events[0];

  const handleScanAction = () => {
    if (!selectedScanRegId) return;

    setIsScanning(true);
    setScannedRegistration(null);

    setTimeout(() => {
      const match = registrations.find(r => r.id === selectedScanRegId);
      if (match) {
        setScannedRegistration(match);
        // Automatically trigger the check-in process!
        if (!match.checkedIn) {
          markCheckedIn(match.id);
        }
      }
      setIsScanning(false);
    }, 1500); // 1.5 seconds scanning simulation sweep
  };

  const handleSearchSelect = (reg: ParticipantRegistration) => {
    setSelectedScanRegId(reg.id);
    setActiveTab('scanner');
    // Pre-load the scanned registration
    setScannedRegistration(reg);
  };

  const handleIncidentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incParticipantName || !incDesc) return;

    addIncidentReport({
      staffId: user.uid,
      staffName: user.name,
      participantName: incParticipantName,
      registrationId: incRegId,
      issueType: incType,
      description: incDesc,
      status: 'open'
    });

    setIncParticipantName('');
    setIncRegId('');
    setIncDesc('');
    setIncSuccess(true);
    setTimeout(() => setIncSuccess(false), 3000);
  };

  const filteredRegistrations = registrations.filter(r => {
    return r.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
           r.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
           r.id.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-6" id="staff-dashboard-root">
      
      {/* Staff Welcome Banner */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-gray-800 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1">
              <QrCode className="w-3 h-3" />
              <span>Event Staff Access</span>
            </span>
            <span className="flex items-center gap-1 text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded-full">
              Assigned Venue Duty
            </span>
          </div>
          <h1 className="text-2xl font-bold font-display mt-2 text-gray-900">
            Welcome back, {user.name}
          </h1>
          <p className="text-gray-500 text-xs mt-1">
            Supervising Record Attempt: <strong className="text-gray-800">{assignedEvent?.title}</strong> ({assignedEvent?.venue})
          </p>
        </div>

        {/* Quick status */}
        <div className="flex gap-3 bg-[#FFF8F1] border border-orange-100 p-4 rounded-xl">
          <MapPin className="w-5 h-5 text-[#F57C00] shrink-0" />
          <div className="text-xs">
            <span className="font-bold block text-gray-800">Venue Desk</span>
            <span className="text-gray-500 font-medium">{assignedEvent?.venue}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab('scanner')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'scanner' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-staff-scanner"
        >
          <Camera className="w-4 h-4" />
          <span>Interactive QR Scanner</span>
        </button>

        <button
          onClick={() => setActiveTab('categories_list')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'categories_list' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-staff-categories-list"
        >
          <List className="w-4 h-4" />
          <span>Category & Participant List</span>
        </button>

        <button
          onClick={() => setActiveTab('cert_verifier')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'cert_verifier' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-staff-cert-verifier"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Certificates Verifier</span>
        </button>

        <button
          onClick={() => setActiveTab('incidents')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'incidents' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-staff-incidents"
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Incident Reports ({incidentReports.filter(r => r.staffId === user.uid).length})</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'profile' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-staff-profile"
        >
          <User className="w-4 h-4" />
          <span>Edit Profile</span>
        </button>
      </div>

      {/* QR Scanner simulator tab */}
      {activeTab === 'scanner' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Virtual / Real Camera viewport */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 flex flex-col items-center">
            <div className="flex items-center justify-between w-full border-b border-gray-50 pb-2.5 mb-4">
              <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                {isUsingRealCamera ? 'Live Browser QR Camera' : 'Virtual Camera Viewport'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsUsingRealCamera(!isUsingRealCamera)}
                  className="px-2.5 py-1 bg-orange-50 hover:bg-orange-100 text-[#F57C00] rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Video className="w-3 h-3" />
                  <span>{isUsingRealCamera ? 'Use Virtual' : 'Use Real Camera'}</span>
                </button>
                <span className="text-[10px] text-gray-400 flex items-center gap-1 bg-gray-50 px-2 py-0.5 rounded-full font-mono">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                  <span>REC LIVE</span>
                </span>
              </div>
            </div>

            {isUsingRealCamera ? (
              <div className="w-full">
                <CameraQRScanner 
                  onScanSuccess={handleRealScanSuccess} 
                  onClose={() => setIsUsingRealCamera(false)} 
                />
              </div>
            ) : (
              /* Simulated Frame */
              <div className="w-full aspect-video bg-gray-950 rounded-xl relative overflow-hidden flex flex-col items-center justify-center text-center p-6 border border-gray-800 shadow-inner">
                {/* Corner Targets */}
                <div className="absolute top-4 left-4 w-6 h-6 border-t-4 border-l-4 border-[#F57C00] rounded-tl-sm" />
                <div className="absolute top-4 right-4 w-6 h-6 border-t-4 border-r-4 border-[#F57C00] rounded-tr-sm" />
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-4 border-l-4 border-[#F57C00] rounded-bl-sm" />
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-4 border-r-4 border-[#F57C00] rounded-br-sm" />

                {/* Animated Laser sweep */}
                {isScanning && (
                  <div className="absolute left-0 right-0 h-1.5 bg-[#FFC107] shadow-lg shadow-amber-500/50 animate-bounce" style={{ animationDuration: '1.2s' }} />
                )}

                {/* QR Feed overlay */}
                {isScanning ? (
                  <div className="space-y-1 animate-pulse">
                    <RefreshCw className="w-8 h-8 text-[#FFC107] animate-spin mx-auto mb-2" />
                    <p className="text-xs text-gray-300 font-bold font-mono">Scanning QR Pass Matrix...</p>
                    <p className="text-[10px] text-gray-500 font-mono">Decryption Key: BS_MD3_V1</p>
                  </div>
                ) : currentScannedRegistration ? (
                  <div className="space-y-2">
                    <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
                    <p className="text-xs text-white font-bold">{currentScannedRegistration.userName}</p>
                    <p className="text-[11px] text-gray-400">Decoded Pass ID: <strong className="text-orange-400">{currentScannedRegistration.id}</strong></p>
                  </div>
                ) : (
                  <div className="space-y-2 text-gray-500">
                    <QrCode className="w-12 h-12 text-gray-700 mx-auto" />
                    <p className="text-xs font-bold text-gray-400">Scanner Offline / Awaiting Input</p>
                    <p className="text-[10px] max-w-xs mx-auto">Select a participant pass from the dropdown selector below and press 'Scan QR Pass'.</p>
                  </div>
                )}
              </div>
            )}

            {/* Scanner controls selector */}
            <div className="w-full mt-4 space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Slide Participant QR Pass under camera
                </label>
                <select
                  value={selectedScanRegId}
                  onChange={(e) => setSelectedScanRegId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white"
                  id="scanner-select-reg"
                  disabled={isUsingRealCamera}
                >
                  <option value="">-- Choose a registration to simulate scanning --</option>
                  {registrations.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.userName} - {r.eventTitle.substr(0, 30)}... ({r.id})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleScanAction}
                disabled={!selectedScanRegId || isScanning || isUsingRealCamera}
                className="w-full bg-[#F57C00] hover:bg-orange-600 disabled:bg-gray-200 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-2"
                id="scanner-trigger-btn"
              >
                <Camera className="w-4 h-4" />
                <span>Simulate Scanning Action</span>
              </button>
            </div>

          </div>

          {/* Verification desk controls */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-gray-50 pb-2.5 mb-4">
                <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Verification Desk Controls</span>
                {currentScannedRegistration && (
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${currentScannedRegistration.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                    Payment: {currentScannedRegistration.paymentStatus.toUpperCase()}
                  </span>
                )}
              </div>

              {currentScannedRegistration ? (
                <div className="space-y-4">
                  
                  {/* Participant card info */}
                  <div className="bg-gray-50 border border-gray-100 rounded-xl p-3.5 space-y-2">
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-gray-400 font-semibold block">ASPIRANT NAME:</span>
                        <strong className="text-gray-800 text-xs block">{currentScannedRegistration.userName}</strong>
                      </div>
                      <div>
                        <span className="text-gray-400 font-semibold block">CONTACT PHONE:</span>
                        <span className="text-gray-700 font-medium block">{currentScannedRegistration.phone}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-400 font-semibold block">TARGET RECORD:</span>
                        <span className="text-gray-700 font-medium block leading-tight">{currentScannedRegistration.eventTitle}</span>
                      </div>
                    </div>
                  </div>

                  {currentScannedRegistration.paymentStatus === 'pending' && (
                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-amber-800 flex items-start gap-2 text-[11px]">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Caution: Payment Pending!</span>
                        <p className="text-amber-700 mt-0.5">The candidate hasn't completed payment. Verify with academy supervisor or file an incident report before checkout.</p>
                      </div>
                    </div>
                  )}

                  {/* Core checklist items with interactive buttons */}
                  <div className="space-y-2.5">
                    
                    {/* Check In */}
                    <div className="flex items-center justify-between border border-gray-100 bg-white p-3 rounded-xl hover:border-gray-200 transition-colors">
                      <div className="flex items-center gap-2.5">
                        <CheckCircle className={`w-5 h-5 ${currentScannedRegistration.checkedIn ? 'text-emerald-500' : 'text-gray-300'}`} />
                        <div>
                          <span className="text-xs font-bold text-gray-800">Check-In / Marked Attendance</span>
                          <span className="text-[10px] text-gray-400 block">
                            {currentScannedRegistration.checkedIn ? `Completed at ${new Date(currentScannedRegistration.checkedInAt!).toLocaleTimeString()}` : 'Awaiting physical check-in'}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => markCheckedIn(currentScannedRegistration.id)}
                        disabled={currentScannedRegistration.checkedIn}
                        className={`text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${currentScannedRegistration.checkedIn ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 cursor-default' : 'bg-[#F57C00] hover:bg-orange-600 text-white'}`}
                        id="btn-mark-checkedin"
                      >
                        {currentScannedRegistration.checkedIn ? 'Checked' : 'Mark Arrived'}
                      </button>
                    </div>

                    {/* Food Distribution */}
                    <div className="flex items-center justify-between border border-gray-100 bg-white p-3 rounded-xl hover:border-gray-200 transition-colors">
                      <div className="flex items-center gap-2.5">
                        <Gift className={`w-5 h-5 ${currentScannedRegistration.foodDistributed ? 'text-[#F57C00]' : 'text-gray-300'}`} />
                        <div>
                          <span className="text-xs font-bold text-gray-800">Food / Refreshments Distribution</span>
                          <span className="text-[10px] text-gray-400 block">
                            {currentScannedRegistration.foodDistributed ? `Claimed at ${new Date(currentScannedRegistration.foodDistributedAt!).toLocaleTimeString()}` : 'Awaiting refreshment coupon claim'}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => distributeFood(currentScannedRegistration.id)}
                        disabled={!currentScannedRegistration.checkedIn || currentScannedRegistration.foodDistributed}
                        className={`text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${currentScannedRegistration.foodDistributed ? 'bg-orange-50 text-[#F57C00] border border-orange-100 cursor-default' : !currentScannedRegistration.checkedIn ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-[#F57C00] hover:bg-orange-600 text-white'}`}
                        id="btn-mark-food"
                      >
                        {currentScannedRegistration.foodDistributed ? 'Distributed' : 'Handover Food'}
                      </button>
                    </div>

                    {/* Medal Distribution */}
                    <div className="flex items-center justify-between border border-gray-100 bg-white p-3 rounded-xl hover:border-gray-200 transition-colors">
                      <div className="flex items-center gap-2.5">
                        <Award className={`w-5 h-5 ${currentScannedRegistration.medalDistributed ? 'text-amber-500' : 'text-gray-300'}`} />
                        <div>
                          <span className="text-xs font-bold text-gray-800">Physical Medal Distribution</span>
                          <span className="text-[10px] text-gray-400 block">
                            {currentScannedRegistration.medalDistributed ? `Distributed at ${new Date(currentScannedRegistration.medalDistributedAt!).toLocaleTimeString()}` : 'Only if the attempt was successful/certified'}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => distributeMedal(currentScannedRegistration.id)}
                        disabled={!currentScannedRegistration.checkedIn || currentScannedRegistration.medalDistributed}
                        className={`text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${currentScannedRegistration.medalDistributed ? 'bg-amber-50 text-amber-600 border border-amber-100 cursor-default' : !currentScannedRegistration.checkedIn ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-[#F57C00] hover:bg-orange-600 text-white'}`}
                        id="btn-mark-medal"
                      >
                        {currentScannedRegistration.medalDistributed ? 'Delivered' : 'Award Medal'}
                      </button>
                    </div>

                    {/* Certificate Distribution */}
                    <div className="flex items-center justify-between border border-gray-100 bg-white p-3 rounded-xl hover:border-gray-200 transition-colors">
                      <div className="flex items-center gap-2.5">
                        <FileText className={`w-5 h-5 ${currentScannedRegistration.certificateDistributed ? 'text-indigo-500' : 'text-gray-300'}`} />
                        <div>
                          <span className="text-xs font-bold text-gray-800">Certificate Handover</span>
                          <span className="text-[10px] text-gray-400 block">
                            {currentScannedRegistration.certificateDistributed ? `Issued at ${new Date(currentScannedRegistration.certificateDistributedAt!).toLocaleTimeString()}` : 'Awaiting physical handing over'}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => distributeCertificate(currentScannedRegistration.id)}
                        disabled={!currentScannedRegistration.checkedIn || currentScannedRegistration.certificateDistributed}
                        className={`text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${currentScannedRegistration.certificateDistributed ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 cursor-default' : !currentScannedRegistration.checkedIn ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-[#F57C00] hover:bg-orange-600 text-white'}`}
                        id="btn-mark-certificate"
                      >
                        {currentScannedRegistration.certificateDistributed ? 'Issued' : 'Handover Cert'}
                      </button>
                    </div>
                    
                    {/* Live milestone progress timeline */}
                    <div className="pt-2">
                      <StageTracker registration={currentScannedRegistration} onUpdateStatus={updateRegistrationStatus} userRole="staff" />
                    </div>

                    {/* Print Certificate/Badge Trigger for Checked In users */}
                    {currentScannedRegistration.checkedIn && (
                      <div className="pt-2">
                        <button
                          onClick={() => setPrintingRegistration(currentScannedRegistration)}
                          className="w-full py-2.5 bg-gradient-to-r from-indigo-650 to-indigo-750 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                          id="btn-print-certificate-badge"
                        >
                          <Printer className="w-4 h-4" />
                          <span>Print Challenger Certi-Badge</span>
                        </button>
                      </div>
                    )}

                  </div>

                </div>
              ) : (
                <div className="py-20 text-center border border-dashed border-gray-100 rounded-xl">
                  <RefreshCw className="w-8 h-8 text-gray-300 mx-auto mb-2 animate-spin [animation-duration:10s]" />
                  <p className="text-gray-400 text-xs">Waiting for a successful QR scan decryption before enabling verification checklist.</p>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Category & Participant List Tab */}
      {activeTab === 'categories_list' && (() => {
        const uniqueCategories = ['All', ...Array.from(new Set(events.map(e => e.category)))];
        
        // Get event IDs that belong to the selected category tab
        const categoryEventIds = selectedCategoryTab === 'All' 
          ? [] 
          : events.filter(e => e.category === selectedCategoryTab).map(e => e.id);

        const categoryFilteredRegistrations = registrations.filter(r => {
          const matchesCategory = selectedCategoryTab === 'All' || categoryEventIds.includes(r.eventId);
          const matchesSearch = r.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                r.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                r.eventTitle.toLowerCase().includes(searchQuery.toLowerCase());
          return matchesCategory && matchesSearch;
        });

        return (
          <div className="space-y-6 animate-fade-in text-left">
            {/* Category selection bar */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 space-y-4">
              <div>
                <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider font-display">Record Category Roster</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">Filter the registered challengers by attempt discipline to view their attendance, credential status, and verify identity.</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {uniqueCategories.map(cat => {
                  const isSelected = selectedCategoryTab === cat;
                  
                  // Compute count of registrants in this category
                  const catEventIds = cat === 'All' ? [] : events.filter(e => e.category === cat).map(e => e.id);
                  const count = cat === 'All' 
                    ? registrations.length 
                    : registrations.filter(r => catEventIds.includes(r.eventId)).length;

                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategoryTab(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                        isSelected 
                          ? 'bg-gray-900 text-white border-gray-900 shadow-xs' 
                          : 'bg-gray-50 text-gray-500 border-gray-100 hover:bg-gray-100'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${isSelected ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Search Input */}
            <div className="bg-white p-4 rounded-xl border border-gray-100">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={`Search in category "${selectedCategoryTab}" by name, email, or registration ID...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-[#F57C00]"
                  id="lookup-search-input"
                />
              </div>
            </div>

            {/* Roster Table */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-400 font-bold uppercase tracking-wider text-[10px] border-b border-gray-100">
                      <th className="p-4">Reg ID</th>
                      <th className="p-4">Challenger</th>
                      <th className="p-4">Record Attempt & Category</th>
                      <th className="p-4">Payment</th>
                      <th className="p-4">Check-In</th>
                      <th className="p-4">Cert / Medal</th>
                      <th className="p-4 text-center">Desk Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-600">
                    {categoryFilteredRegistrations.map(reg => {
                      const regEvent = events.find(e => e.id === reg.eventId);
                      return (
                        <tr key={reg.id} className="hover:bg-gray-50">
                          <td className="p-4 font-mono font-bold text-gray-800 text-[11px]">{reg.id}</td>
                          <td className="p-4">
                            <div className="font-bold text-gray-900">{reg.userName}</div>
                            <div className="text-[10px] text-gray-400 font-mono">{reg.userEmail}</div>
                          </td>
                          <td className="p-4">
                            <div className="font-medium text-gray-800 line-clamp-1">{reg.eventTitle}</div>
                            <span className="text-[9px] bg-orange-50 text-[#F57C00] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                              {regEvent?.category || 'General'}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${reg.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                              {reg.paymentStatus.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${reg.checkedIn ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-50 text-gray-500'}`}>
                              {reg.checkedIn ? '✓ Arrived' : 'Awaiting Gate'}
                            </span>
                          </td>
                          <td className="p-4 space-y-1">
                            <div className="flex gap-1 text-[9px]">
                              <span className={`px-1.5 py-0.2 rounded font-bold ${reg.certificateDistributed ? 'bg-indigo-50 text-indigo-700' : 'bg-gray-100 text-gray-400'}`}>
                                Cert: {reg.certificateDistributed ? 'Issued' : 'Pending'}
                              </span>
                              <span className={`px-1.5 py-0.2 rounded font-bold ${reg.medalDistributed ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-400'}`}>
                                Medal: {reg.medalDistributed ? 'Delivered' : 'Pending'}
                              </span>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleSearchSelect(reg)}
                              className="bg-gray-800 hover:bg-black text-white text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
                              id={`select-des-action-${reg.id}`}
                            >
                              Verify & Scan
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                    {categoryFilteredRegistrations.length === 0 && (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-gray-400 italic">
                          No challengers matching the specified filters or search term are registered.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Certificates Verifier Tab */}
      {activeTab === 'cert_verifier' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in text-left">
          {/* Lookup Input Form */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 space-y-4 shadow-xs h-fit col-span-1">
            <div className="border-b border-gray-50 pb-3">
              <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider font-display">Verify Challenger Certificates</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Check official security records to certify that a candidate's physical or digital certificate is genuine.</p>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (!enteredCertId.trim()) return;
              
              const term = enteredCertId.trim().toUpperCase();
              const match = registrations.find(r => {
                const generatedCertId = `CERT-${r.id.substring(0, 8).toUpperCase()}`;
                return r.certificateId?.toUpperCase() === term || 
                       generatedCertId === term || 
                       r.id.toUpperCase() === term ||
                       r.userName.toUpperCase() === term;
              });

              if (match) {
                setVerifiedCertReg(match);
                setCertVerificationError('');
              } else {
                setVerifiedCertReg(null);
                setCertVerificationError(`No matching active certificate found for sequence "${enteredCertId}". Please check the spelling or format.`);
              }
            }} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                  Enter Certificate ID / Code / Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={enteredCertId}
                    onChange={(e) => setEnteredCertId(e.target.value)}
                    placeholder="e.g. CERT-F83921A or Challenger Name"
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-orange-500 font-mono uppercase"
                    id="cert-verify-input"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#F57C00] hover:bg-orange-600 text-white text-xs font-bold py-2.5 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2"
                id="verify-cert-submit-btn"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Verify Credential Authenticity</span>
              </button>
            </form>

            <div className="pt-2">
              <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Quick Selection (Issued List)
              </span>
              <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                {registrations.filter(r => r.certificateDistributed).map(reg => (
                  <button
                    key={reg.id}
                    onClick={() => {
                      setEnteredCertId(`CERT-${reg.id.substring(0, 8).toUpperCase()}`);
                      setVerifiedCertReg(reg);
                      setCertVerificationError('');
                    }}
                    className="w-full text-left p-2 rounded-xl border border-gray-50 hover:bg-gray-50 transition-colors flex items-center justify-between text-xs cursor-pointer"
                  >
                    <div className="truncate pr-2">
                      <span className="font-bold text-gray-800 block truncate">{reg.userName}</span>
                      <span className="text-[10px] text-gray-400 font-mono truncate">CERT-{reg.id.substring(0, 8).toUpperCase()}</span>
                    </div>
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 font-bold px-1.5 py-0.5 rounded-full shrink-0">
                      Issued
                    </span>
                  </button>
                ))}

                {registrations.filter(r => r.certificateDistributed).length === 0 && (
                  <div className="text-center py-6 text-gray-400 text-[10px] italic">
                    No certificates issued yet on this shift.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Verification Results Display */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 col-span-2 shadow-xs space-y-4 flex flex-col justify-between">
            {verifiedCertReg ? (
              <div className="space-y-6">
                <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 border border-emerald-100">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      ✓ Certificate Verified
                    </span>
                    <h4 className="text-sm font-bold text-gray-800 mt-1 font-display uppercase tracking-tight">Active Safe Record Match</h4>
                  </div>
                </div>

                {/* Holographic Styled Certificate Stamp */}
                <div className="relative border-2 border-dashed border-amber-500 rounded-2xl p-6 bg-amber-50/10 space-y-4 overflow-hidden">
                  {/* Decorative verified watermark */}
                  <div className="absolute right-4 bottom-4 border-4 border-emerald-500 text-emerald-500 rounded-full px-4 py-2 font-black text-xs uppercase tracking-widest rotate-[-15deg] select-none opacity-80 pointer-events-none">
                    GENUINE CERTIFICATE
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] font-black text-amber-600 tracking-wider uppercase block">BS Connect Registry</span>
                    <h5 className="text-base font-black text-gray-900 tracking-tight font-display uppercase">Verified Record Certification</h5>
                    <span className="text-[10px] font-mono text-gray-400 block">LICENSE ID: CERT-{verifiedCertReg.id.substring(0, 8).toUpperCase()}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-gray-400 font-semibold block uppercase text-[10px]">Recipient Challenger:</span>
                      <strong className="text-gray-900 text-sm block mt-0.5">{verifiedCertReg.userName}</strong>
                      <span className="text-gray-400 text-[10px] block font-mono">{verifiedCertReg.userEmail}</span>
                    </div>

                    <div>
                      <span className="text-gray-400 font-semibold block uppercase text-[10px]">Verification Date:</span>
                      <span className="text-gray-800 font-bold block mt-0.5">{new Date().toLocaleString()}</span>
                      <span className="text-gray-400 text-[10px] block">Verified by Staff Desk</span>
                    </div>

                    <div className="col-span-2 border-t border-gray-200/50 pt-3">
                      <span className="text-gray-400 font-semibold block uppercase text-[10px]">Record Attempt Category:</span>
                      <span className="text-gray-900 font-bold block mt-0.5 leading-tight">{verifiedCertReg.eventTitle}</span>
                    </div>

                    <div className="col-span-2 grid grid-cols-3 gap-2 pt-2 text-[10px]">
                      <div className="bg-white border border-gray-100 p-2 rounded-xl text-center">
                        <span className="text-gray-400 block font-semibold">CHECK-IN</span>
                        <span className={`font-bold block mt-0.5 ${verifiedCertReg.checkedIn ? 'text-emerald-600' : 'text-gray-500'}`}>
                          {verifiedCertReg.checkedIn ? '✓ ARRIVED' : 'PENDING'}
                        </span>
                      </div>
                      <div className="bg-white border border-gray-100 p-2 rounded-xl text-center">
                        <span className="text-gray-400 block font-semibold">MEDAL STATUS</span>
                        <span className={`font-bold block mt-0.5 ${verifiedCertReg.medalDistributed ? 'text-amber-600' : 'text-gray-500'}`}>
                          {verifiedCertReg.medalDistributed ? '✓ DELIVERED' : 'PENDING'}
                        </span>
                      </div>
                      <div className="bg-white border border-gray-100 p-2 rounded-xl text-center">
                        <span className="text-gray-400 block font-semibold">STAGE REACHED</span>
                        <span className="text-gray-800 font-bold block mt-0.5">
                          {verifiedCertReg.certificateDistributed ? '✓ COMPLETED' : 'IN PROGRESS'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      // Trigger badge preview modal
                      setPrintingRegistration(verifiedCertReg);
                    }}
                    className="flex-1 py-2.5 bg-gray-900 hover:bg-black text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Verified Certificate Copy</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedScanRegId(verifiedCertReg.id);
                      setScannedRegistration(verifiedCertReg);
                      setActiveTab('scanner');
                    }}
                    className="flex-1 py-2.5 bg-orange-50 hover:bg-orange-100 text-[#F57C00] font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer border border-orange-100"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Open in QR Scanner desk</span>
                  </button>
                </div>
              </div>
            ) : certVerificationError ? (
              <div className="py-20 text-center space-y-4">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto animate-bounce" />
                <h4 className="font-bold text-gray-900 text-sm">Security Verification Failed</h4>
                <p className="text-gray-400 text-xs max-w-sm mx-auto leading-relaxed">{certVerificationError}</p>
                <button
                  onClick={() => {
                    setEnteredCertId('');
                    setCertVerificationError('');
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-600 hover:bg-gray-200 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Reset Verification Desk
                </button>
              </div>
            ) : (
              <div className="py-24 text-center border-2 border-dashed border-gray-100 rounded-2xl flex flex-col items-center justify-center space-y-3">
                <ShieldCheck className="w-10 h-10 text-gray-300 animate-pulse" />
                <h4 className="font-bold text-gray-700 text-xs uppercase tracking-wider">Awaiting Verification Query</h4>
                <p className="text-gray-400 text-[11px] max-w-xs leading-relaxed">
                  Enter a valid credential code, registration number, or challenger's full name in the security desk to pull real-time database cryptographic checks.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Incident reporting tab */}
      {activeTab === 'incidents' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Create Incident Form */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 h-fit space-y-4">
            <div className="flex items-center gap-1.5 border-b border-gray-50 pb-2.5">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <h3 className="text-sm font-bold font-display text-gray-900">Log Venue Incident</h3>
            </div>

            {incSuccess && (
              <div className="mb-4 bg-emerald-50 border border-emerald-100 text-emerald-700 p-3 rounded-xl flex items-center gap-2 text-xs font-medium animate-bounce">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Incident synchronized to Administrator log!</span>
              </div>
            )}

            <form onSubmit={handleIncidentSubmit} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Participant / Academy Name
                </label>
                <input
                  type="text"
                  required
                  value={incParticipantName}
                  onChange={(e) => setIncParticipantName(e.target.value)}
                  placeholder="e.g. Danny Carey Peterson"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-red-500"
                  id="inc-name-input"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Registration ID (Optional)
                </label>
                <input
                  type="text"
                  value={incRegId}
                  onChange={(e) => setIncRegId(e.target.value)}
                  placeholder="e.g. reg_academy_002"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-red-500 font-mono"
                  id="inc-id-input"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Issue Type
                </label>
                <select
                  value={incType}
                  onChange={(e) => setIncType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white"
                  id="inc-type-select"
                >
                  <option value="Payment">Payment Dispute</option>
                  <option value="No-Show">No-Show / Late</option>
                  <option value="Category Mismatch">Category Mismatch</option>
                  <option value="Injury">Medical / Injury</option>
                  <option value="Other">Other Issue</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Detailed Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={incDesc}
                  onChange={(e) => setIncDesc(e.target.value)}
                  placeholder="Describe the venue conflict or emergency..."
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-red-500"
                  id="inc-desc-input"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-2 rounded-xl transition-colors cursor-pointer"
                id="log-venue-inc-btn"
              >
                Dispatch Report to Admin
              </button>
            </form>
          </div>

          {/* Historical Incident log for this staff */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-50 pb-2.5">
              <h3 className="text-sm font-bold font-display text-gray-900">Logged Incident Reports</h3>
              <span className="text-xs text-gray-400 font-medium">My logged issues</span>
            </div>

            <div className="space-y-3">
              {incidentReports.filter(r => r.staffId === user.uid).map(rep => (
                <div key={rep.id} className="border border-red-50 bg-red-50/5 p-3.5 rounded-xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="bg-red-50 text-red-700 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                        {rep.issueType}
                      </span>
                      <h4 className="text-xs font-bold text-gray-800 mt-1.5">{rep.participantName}</h4>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${rep.status === 'open' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                      {rep.status === 'open' ? 'Awaiting Admin Review' : 'Resolved'}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed">{rep.description}</p>
                  <div className="text-[10px] text-gray-400 flex justify-between pt-1">
                    <span>REG ID: {rep.registrationId || 'N/A'}</span>
                    <span>Reported: {new Date(rep.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}

              {incidentReports.filter(r => r.staffId === user.uid).length === 0 && (
                <div className="py-12 text-center text-gray-400 italic">
                  No incident logs filed during your shift. Excellent!
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="max-w-lg mx-auto bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-fade-in text-left">
          <div className="flex items-center gap-2 mb-6 border-b border-gray-50 pb-3">
            <User className="w-5 h-5 text-[#F57C00]" />
            <h2 className="text-base font-bold font-display text-gray-900">Staff Profile Configuration</h2>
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

      {/* Print Certificate & Badge Modal */}
      {printingRegistration && (
        <CertificateBadgeModal 
          registration={printingRegistration}
          onClose={() => setPrintingRegistration(null)}
        />
      )}

    </div>
  );
}
