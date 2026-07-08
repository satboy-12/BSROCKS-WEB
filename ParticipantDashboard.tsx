import React, { useState } from 'react';
import { motion } from 'motion/react';
import { QRCodeCanvas } from 'qrcode.react';
import { UserProfile, RecordEvent, ParticipantRegistration } from '../types';
import { 
  Calendar, Search, Award, QrCode, FileText, User, Bell, CheckCircle, 
  Clock, CreditCard, ShieldAlert, Sparkles, Download, Check, Printer,
  Lock, ShieldCheck, Smartphone, CheckSquare, ArrowRight
} from 'lucide-react';
import QRCodeVisualizer from './QRCodeVisualizer';
import StageTracker from './StageTracker';
import QRGenerator from './QRGenerator';
import { SAMPLE_VIDEOS, FALLBACK_VIDEO } from './FlutterSimulator';
import GoogleFormIntake from './GoogleFormIntake';
import RegistrationStepper from './RegistrationStepper';

interface ParticipantDashboardProps {
  user: UserProfile;
  events: RecordEvent[];
  registrations: ParticipantRegistration[];
  sheetsRecords: any[];
  onFormSubmit: (formData: any) => void;
  addRegistration: (eventId: string, amount: number, paymentMethod: string) => void;
  updateProfile: (updated: UserProfile) => void;
  updateRegistrationStatus: (
    regId: string, 
    statusField: 'paymentStatus' | 'checkedIn' | 'foodDistributed' | 'medalDistributed' | 'certificateDistributed', 
    newValue: any
  ) => void;
}

export default function ParticipantDashboard({
  user,
  events,
  registrations,
  sheetsRecords,
  onFormSubmit,
  addRegistration,
  updateProfile,
  updateRegistrationStatus
}: ParticipantDashboardProps) {
  const [activeTab, setActiveTab] = useState<'events' | 'qrs' | 'certificates' | 'profile' | 'form'>('events');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [registeringEvent, setRegisteringEvent] = useState<RecordEvent | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI / GPay');
  const [isPaying, setIsPaying] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [showGuidedStepper, setShowGuidedStepper] = useState(false);

  // Payment Gateway simulation sub-stages
  const [gatewayStage, setGatewayStage] = useState<'details' | 'gateway_form' | 'otp' | 'upi_pin' | 'processing' | 'success'>('details');
  const [cardNo, setCardNo] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('State Bank of India');
  const [otpInput, setOtpInput] = useState('');
  const [upiPinInput, setUpiPinInput] = useState('');
  const [processingMsg, setProcessingMsg] = useState('');

  const [profileName, setProfileName] = useState(user.name);
  const [profilePhone, setProfilePhone] = useState(user.phone);
  const [profileSaved, setProfileSaved] = useState(false);

  // Filter registrations specifically for this logged-in participant
  const myRegistrations = registrations.filter(r => r.userId === user.uid);

  const categories = ['All', ...Array.from(new Set(events.map(e => e.category)))];

  const filteredEvents = events.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          e.venue.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || e.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleRegisterClick = (event: RecordEvent) => {
    // Check if already registered
    const alreadyRegistered = myRegistrations.some(r => r.eventId === event.id);
    if (alreadyRegistered) {
      alert('You are already registered for this event!');
      return;
    }
    setRegisteringEvent(event);
    setPaymentMethod('UPI / GPay');
    setGatewayStage('details');
    setCardNo('');
    setCardExpiry('');
    setCardCvv('');
    setCardName('');
    setUpiId('');
    setSelectedBank('State Bank of India');
    setOtpInput('');
    setUpiPinInput('');
  };

  const startGatewaySimulation = () => {
    setGatewayStage('gateway_form');
  };

  const handleGatewaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'Credit / Debit Card') {
      if (!cardNo || !cardExpiry || !cardCvv || !cardName) {
        alert('Please fill in all card details!');
        return;
      }
      setGatewayStage('otp');
    } else if (paymentMethod === 'UPI / GPay') {
      if (!upiId || !upiId.includes('@')) {
        alert('Please enter a valid UPI ID (e.g. user@okaxis)!');
        return;
      }
      setGatewayStage('upi_pin');
    } else {
      // Net Banking
      triggerProcessingFlow();
    }
  };

  const triggerProcessingFlow = () => {
    setGatewayStage('processing');
    setProcessingMsg('Connecting with safe Razorpay gateway endpoint...');
    
    setTimeout(() => {
      setProcessingMsg('Authorizing transaction with the bank...');
      setTimeout(() => {
        setProcessingMsg('Writing secure record pass details into Firestore DB...');
        setTimeout(() => {
          if (!registeringEvent) return;
          addRegistration(registeringEvent.id, registeringEvent.fee, paymentMethod);
          setGatewayStage('success');
        }, 1000);
      }, 1000);
    }, 1000);
  };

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

  return (
    <div className="space-y-6" id="participant-dashboard-root">
      
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl p-6 border border-orange-100 glow-primary flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-orange-100 text-[#F57C00] text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full">
              Participant Account
            </span>
            <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Verified Profile
            </span>
          </div>
          <h1 className="text-2xl font-bold font-display mt-2 text-gray-900 text-left">
            Welcome back, {user.name}!
          </h1>
          <p className="text-gray-500 text-xs mt-1 text-left">
            Browse upcoming events, register for tickets, and track your verified certificates.
          </p>
        </div>

        {/* Mini stats */}
        <div className="flex gap-4">
          <div className="bg-[#FFF8F1] border border-orange-100 px-4 py-2.5 rounded-xl text-center">
            <div className="text-xs text-gray-500 font-medium">My Events</div>
            <div className="text-xl font-bold text-[#F57C00]" id="my-events-count">{myRegistrations.length}</div>
          </div>
          <div className="bg-[#FFF8F1] border border-orange-100 px-4 py-2.5 rounded-xl text-center">
            <div className="text-xs text-gray-500 font-medium">Verified Checked-In</div>
            <div className="text-xl font-bold text-emerald-600">
              {myRegistrations.filter(r => r.checkedIn).length}
            </div>
          </div>
        </div>
      </div>

      {/* Stepper Guided Registration Button Banner */}
      <div className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-orange-200/40 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-left shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="bg-[#F57C00] text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full animate-pulse">
              Interactive Guide
            </span>
            <span className="text-orange-700 font-bold text-xs">Guided Registration Wizard</span>
          </div>
          <h3 className="font-extrabold text-sm text-gray-900 font-display uppercase tracking-tight mt-1">
            New Multi-Step Registration Stepper
          </h3>
          <p className="text-[11px] text-gray-500 leading-normal max-w-2xl">
            Prefer a step-by-step walkthrough? Our new interactive registration wizard guides you through selecting a category, detailing profile metrics, uploading documents, and sandboxed sandbox authorization.
          </p>
        </div>
        <button
          onClick={() => setShowGuidedStepper(true)}
          className="px-4 py-2.5 bg-[#F57C00] hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl shadow-xs shrink-0 cursor-pointer transition-all flex items-center gap-1.5 self-start sm:self-center"
          id="btn-open-guided-stepper"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Launch Stepper Flow</span>
        </button>
      </div>

      {/* Google Form Callout Banner */}
      {!sheetsRecords.some(r => r.email?.toLowerCase() === user.email?.toLowerCase()) ? (
        <div className="bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-100 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-left shadow-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="bg-violet-100 text-violet-800 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full animate-pulse">
                Action Required
              </span>
              <span className="text-violet-600 font-bold text-xs">Google Form Intake Pending</span>
            </div>
            <h3 className="font-extrabold text-sm text-gray-900 font-display uppercase tracking-tight mt-1">
              Your official Challenger registration is pending
            </h3>
            <p className="text-[11px] text-gray-500 leading-normal max-w-2xl">
              You must submit the official Google Form Intake document to sync your records to the secure back-office Google Sheets roster database.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('form')}
            className="px-4 py-2.5 bg-gradient-to-r from-[#673AB7] to-[#512DA8] hover:from-[#512DA8] hover:to-[#4527A0] text-white font-bold text-xs rounded-xl shadow-xs shrink-0 cursor-pointer transition-all flex items-center gap-1.5 self-start sm:self-center"
            id="callout-open-google-form"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Open Google Form</span>
          </button>
        </div>
      ) : (
        <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl flex items-center gap-3 text-left">
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <Check className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-gray-800 uppercase tracking-tight">Google Form Submitted & Synced</h4>
            <p className="text-[10px] text-gray-500 mt-0.5">Your official challenger credentials are live in the verified Google Sheets database registry.</p>
          </div>
        </div>
      )}

      {/* Interactive Step Progress Tracker (HOME -> SIGN IN -> GOOGLE FORM -> EVENTS -> VERIFY TICKETS -> HELP CENTER) */}
      <div className="bg-white rounded-2xl p-5 border border-orange-100 shadow-xs space-y-3 text-left">
        <div className="flex justify-between items-center border-b border-gray-50 pb-2">
          <h2 className="text-xs font-black uppercase tracking-wider text-gray-400 font-display">My Challenger Journey Progress</h2>
          <span className="text-[10px] font-bold text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full">Interactive Checklist Walkthrough</span>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 pt-1">
          {[
            { name: '1. Home Portal', desc: 'Browse Platform', status: 'completed', onClick: () => alert('You are currently viewing the main dashboard portal!') },
            { name: '2. Sign In', desc: 'Auth Verified', status: 'completed', onClick: () => alert('You are logged in securely!') },
            { name: '3. Google Form', desc: 'Register Roster', status: sheetsRecords.some(r => r.email?.toLowerCase() === user.email?.toLowerCase()) ? 'completed' : 'pending', onClick: () => setActiveTab('form') },
            { name: '4. Events', desc: 'Enroll Discipline', status: myRegistrations.length > 0 ? 'completed' : 'pending', onClick: () => setActiveTab('events') },
            { name: '5. Verify Tickets', desc: 'Entry Passes', status: myRegistrations.length > 0 ? 'completed' : 'pending', onClick: () => setActiveTab('qrs') },
            { name: '6. Help Center', desc: '24/7 Live Desk', status: 'completed', onClick: () => alert('Need assistance? Switch to the Help Center tab at the top main menu!') }
          ].map((step, idx) => {
            const isCompleted = step.status === 'completed';
            return (
              <button
                key={idx}
                onClick={step.onClick}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer hover:shadow-xs flex flex-col justify-between h-[80px] ${
                  isCompleted 
                    ? 'bg-emerald-50/40 border-emerald-100 text-emerald-900' 
                    : 'bg-gray-50/50 border-gray-100 text-gray-500 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[10px] font-black uppercase tracking-wider">{step.name}</span>
                  {isCompleted ? (
                    <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 flex items-center justify-center text-white text-[8px] font-bold">✓</span>
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-ping" />
                  )}
                </div>
                <div>
                  <span className="text-[11px] font-bold block leading-none">{step.desc}</span>
                  <span className="text-[9px] text-gray-400 mt-1 block font-mono">{isCompleted ? 'Done' : 'Action Required'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {successMsg && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-3 text-sm font-medium"
        >
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </motion.div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab('events')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === 'events' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-events"
        >
          <Calendar className="w-4 h-4" />
          <span>Browse & Register</span>
        </button>

        <button
          onClick={() => setActiveTab('qrs')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === 'qrs' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-qrs"
        >
          <QrCode className="w-4 h-4" />
          <span>My QR Codes</span>
        </button>

        <button
          onClick={() => setActiveTab('certificates')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === 'certificates' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-certificates"
        >
          <Award className="w-4 h-4" />
          <span>Certificates Center</span>
        </button>

        <button
          onClick={() => setActiveTab('form')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === 'form' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-google-form-intake"
        >
          <FileText className="w-4 h-4 text-[#673AB7]" />
          <span>Google Form Intake</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === 'profile' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-profile"
        >
          <User className="w-4 h-4" />
          <span>Edit Profile</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'events' && (
        <div className="space-y-6">
          
          {/* Active Registration Summaries Section */}
          {myRegistrations.length > 0 && (
            <div className="bg-white p-5 rounded-2xl border border-orange-100 shadow-xs space-y-4" id="active-registrations-summary-section">
              <div className="flex items-center justify-between border-b border-gray-50 pb-2.5">
                <div>
                  <h2 className="text-sm font-bold font-display text-gray-900 flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-[#F57C00]" />
                    <span>My Registered Events Summary</span>
                  </h2>
                  <p className="text-[11px] text-gray-500 mt-0.5">Quick access to your active entry passes and verification QR codes.</p>
                </div>
                <button 
                  onClick={() => setActiveTab('qrs')} 
                  className="text-[10px] font-bold text-[#F57C00] hover:underline cursor-pointer"
                >
                  View Full Passes →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {myRegistrations.map(reg => (
                  <div key={reg.id} className="bg-gray-50/40 p-4 rounded-xl border border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="flex-1 space-y-1.5 w-full text-center md:text-left">
                      <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold px-2 py-0.5 rounded-full uppercase">
                        {reg.paymentStatus === 'paid' ? 'Paid & Active' : 'Payment Pending'}
                      </span>
                      <h4 className="text-xs font-bold text-gray-900 leading-tight line-clamp-1">{reg.eventTitle}</h4>
                      <p className="text-[10px] text-gray-500">Registered on {new Date(reg.createdAt).toLocaleDateString()}</p>
                      
                      <div className="flex items-center gap-1.5 justify-center md:justify-start text-[10px] text-gray-400">
                        <span>Check-In: </span>
                        <strong className={reg.checkedIn ? 'text-emerald-600 font-bold' : 'text-gray-500'}>
                          {reg.checkedIn ? 'Verified' : 'Pending'}
                        </strong>
                      </div>
                    </div>

                    <div className="shrink-0 w-32">
                      <QRGenerator registrationId={reg.id} size={90} showUtilities={false} className="p-2 border-0 bg-transparent" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Filters & Search */}
          <div className="bg-white p-4 rounded-xl border border-gray-100 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search record title, description, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-[#F57C00] focus:border-transparent"
                id="search-events-input"
              />
            </div>
            
            <div className="flex gap-2 overflow-x-auto">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${selectedCategory === cat ? 'bg-orange-500 border-transparent text-white' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                  id={`cat-filter-${cat}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Events Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEvents.map(event => {
              const isRegistered = myRegistrations.some(r => r.eventId === event.id);
              const registration = myRegistrations.find(r => r.eventId === event.id);

              return (
                <div key={event.id} className="bg-white rounded-xl p-5 border border-gray-100 flex flex-col justify-between hover:border-orange-200 transition-all shadow-sm">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <span className="bg-orange-50 text-[#F57C00] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        {event.category}
                      </span>
                      <span className="text-xs font-extrabold text-gray-800 font-mono">
                        ₹{event.fee} Entry Fee
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-gray-900 mt-2.5 font-display leading-snug">
                      {event.title}
                    </h3>
                    <p className="text-gray-500 text-xs mt-1.5 line-clamp-3">
                      {event.description}
                    </p>

                    <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-gray-50 text-[11px] text-gray-500">
                      <div>
                        <span className="font-semibold block text-gray-400">VENUE:</span>
                        <span className="text-gray-700 font-medium">{event.venue}</span>
                      </div>
                      <div>
                        <span className="font-semibold block text-gray-400">DATE & SLOT:</span>
                        <span className="text-gray-700 font-medium">{event.date} ({event.timeSlot.split(' - ')[0]})</span>
                      </div>
                    </div>

                    {/* SAMPLE PERFORMANCE VIDEO SECTION */}
                    <div className="mt-4 pt-3 border-t border-gray-100 text-left">
                      {isRegistered ? (
                        <div className="space-y-2">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-extrabold text-[#F57C00] flex items-center gap-1 uppercase tracking-wider">
                              <span className="text-emerald-600 font-bold">✓</span> Reference Video Unlocked
                            </span>
                            <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider text-[8px]">
                              Paid & Active
                            </span>
                          </div>
                          <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex flex-col justify-center items-center shadow-xs">
                            <video 
                              src={SAMPLE_VIDEOS[event.id]?.url || FALLBACK_VIDEO.url}
                              className="w-full h-full object-cover"
                              controls
                              playsInline
                            />
                          </div>
                          <p className="text-[11px] font-bold text-gray-800 leading-snug line-clamp-1">{SAMPLE_VIDEOS[event.id]?.title || FALLBACK_VIDEO.title}</p>
                          <p className="text-[10px] text-gray-400">Study this standard carefully to prepare your attempt and comply with regulatory requirements.</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-bold text-gray-400 flex items-center gap-1 uppercase tracking-wider">
                              <span>🔒</span> Reference Video Locked
                            </span>
                            <span className="bg-red-50 text-red-700 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider text-[8px]">
                              Unlock on Payment
                            </span>
                          </div>
                          <div className="relative rounded-xl overflow-hidden bg-slate-950 aspect-video flex flex-col justify-center items-center text-center p-4">
                            <div 
                              className="absolute inset-0 bg-cover bg-center opacity-25 blur-xs"
                              style={{ backgroundImage: `url(${event.eventBanner})` }}
                            />
                            <div className="relative z-10 w-9 h-9 rounded-full bg-white/10 backdrop-blur-md text-white flex items-center justify-center border border-white/20 shadow-xs mb-1.5">
                              <Lock className="w-4 h-4 text-orange-400" />
                            </div>
                            <span className="relative z-10 text-[11px] font-bold text-white tracking-wider block uppercase">Video Locked</span>
                            <p className="relative z-10 text-[10px] text-gray-300 max-w-[280px] leading-relaxed mx-auto mt-0.5">
                              Register and complete payment of ₹{event.fee} to unlock the official demo & record verification video standard.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[11px] text-gray-400 font-medium">
                      Slots filled: <strong className="text-gray-700">{event.registeredCount}/{event.maxParticipants}</strong>
                    </span>

                    {isRegistered ? (
                      <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-lg ${registration?.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'}`}>
                        <Check className="w-3.5 h-3.5" />
                        <span>Registered ({registration?.paymentStatus === 'paid' ? 'Paid' : 'Pending'})</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handleRegisterClick(event)}
                        className="bg-[#F57C00] hover:bg-orange-600 text-white text-[11px] font-bold px-4 py-1.5 rounded-lg cursor-pointer transition-colors"
                        id={`register-btn-${event.id}`}
                      >
                        Book Event Ticket
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {filteredEvents.length === 0 && (
              <div className="col-span-full bg-white p-12 rounded-xl text-center border border-dashed border-gray-200">
                <Calendar className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">No Events Found</h3>
                <p className="text-gray-400 text-[11px] mt-1">Try resetting your search filters or browse other categories.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal / Payment Drawer for Registration */}
      {registeringEvent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-100 relative"
          >
            {/* Header branding */}
            <div className="bg-gradient-to-r from-orange-600 to-orange-500 px-6 py-4 text-white flex justify-between items-center">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider font-display">BS SECURE GATEWAY</h3>
                <p className="text-[10px] text-orange-100">Simulated via secure RBI & NPCI Sandbox</p>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] bg-white/10 px-2 py-0.5 rounded-full font-bold">
                <Lock className="w-3 h-3 text-white" />
                <span>256-BIT SSL</span>
              </div>
            </div>

            {/* Stages */}
            <div className="p-6">
              {gatewayStage === 'details' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-gray-900 font-display">Confirm Booking & Proceed</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Please review the event details below.</p>
                  </div>

                  <div className="bg-orange-50/40 border border-orange-100 rounded-xl p-4 space-y-3 text-left">
                    <div>
                      <span className="text-[9px] text-gray-400 uppercase font-bold block">Event Category</span>
                      <span className="text-xs font-bold text-[#F57C00]">{registeringEvent.category}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-400 uppercase font-bold block">Event Title</span>
                      <span className="text-xs font-medium text-gray-800 leading-snug block">{registeringEvent.title}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px] pt-1">
                      <div>
                        <span className="text-gray-400 uppercase font-bold block">Venue</span>
                        <span className="font-medium text-gray-700">{registeringEvent.venue}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 uppercase font-bold block">Time Slot</span>
                        <span className="font-medium text-gray-700">{registeringEvent.timeSlot}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center bg-[#FFF8F1] px-4 py-3 rounded-xl border border-orange-100">
                    <span className="text-xs font-bold text-gray-600">Total Registration Fee</span>
                    <span className="text-lg font-black text-[#F57C00]">₹{registeringEvent.fee}.00</span>
                  </div>

                  {/* Payment Modes Select */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider text-left">
                      Select Payment Mode
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'UPI / GPay', label: 'UPI / QR' },
                        { id: 'Credit / Debit Card', label: 'Card' },
                        { id: 'Net Banking', label: 'Net Bank' }
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setPaymentMethod(mode.id)}
                          className={`p-3 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${paymentMethod === mode.id ? 'bg-orange-500 border-transparent text-white shadow-xs' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setRegisteringEvent(null)}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={startGatewaySimulation}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <span>Proceed to Pay</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {gatewayStage === 'gateway_form' && (
                <form onSubmit={handleGatewaySubmit} className="space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-gray-900 font-display flex items-center gap-1.5">
                      <ShieldCheck className="w-5 h-5 text-emerald-500" />
                      <span>{paymentMethod} Gateway</span>
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">Please authorize the amount of ₹{registeringEvent.fee}.00</p>
                  </div>

                  {paymentMethod === 'Credit / Debit Card' && (
                    <div className="space-y-3 text-left">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Cardholder Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Alice Smith"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Card Number</label>
                        <input
                          type="text"
                          required
                          maxLength={19}
                          placeholder="4111 2222 3333 4444"
                          value={cardNo}
                          onChange={(e) => setCardNo(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Expiry Date</label>
                          <input
                            type="text"
                            required
                            maxLength={5}
                            placeholder="MM/YY"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">CVV / Security Code</label>
                          <input
                            type="password"
                            required
                            maxLength={3}
                            placeholder="•••"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'UPI / GPay' && (
                    <div className="space-y-4">
                      {/* Interactive QR Code scan helper */}
                      <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 flex flex-col items-center text-center space-y-2">
                        <span className="text-[10px] text-[#F57C00] font-black uppercase tracking-widest bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-full">SCAN DYNAMIC UPI QR</span>
                        <div className="p-2 bg-white rounded-xl border border-gray-100 shadow-xs">
                          <QRCodeCanvas 
                            value={`upi://pay?pa=bsrock@upi&pn=BSRockWorldRecords&am=${registeringEvent.fee}&cu=INR`}
                            size={120}
                            level="M"
                          />
                        </div>
                        <p className="text-[10px] text-gray-400 max-w-xs leading-normal">
                          Open your UPI App (GPay, PhonePe, Paytm, BHIM) and scan this QR to process ₹{registeringEvent.fee} instantly.
                        </p>
                        <button
                          type="button"
                          onClick={triggerProcessingFlow}
                          className="text-[10px] font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 px-3 py-1 rounded-lg cursor-pointer transition-all"
                        >
                          Simulate Scan & Pay Success
                        </button>
                      </div>

                      <div className="relative flex py-1 items-center">
                        <div className="flex-grow border-t border-gray-200"></div>
                        <span className="flex-shrink mx-3 text-[10px] text-gray-400 uppercase font-bold font-mono">Or enter UPI ID</span>
                        <div className="flex-grow border-t border-gray-200"></div>
                      </div>

                      <div className="text-left">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">UPI Address (VPA)</label>
                        <div className="relative">
                          <input
                            type="text"
                            placeholder="username@upi / username@okaxis"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            className="w-full pl-3 pr-20 py-2 border border-gray-200 rounded-lg text-xs font-mono"
                          />
                          <span className="absolute right-2 top-2 text-[9px] font-black text-gray-400">NPCI SECURITIES</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'Net Banking' && (
                    <div className="text-left space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Select Bank</label>
                        <select
                          value={selectedBank}
                          onChange={(e) => setSelectedBank(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 bg-white rounded-lg text-xs"
                        >
                          <option>State Bank of India</option>
                          <option>HDFC Bank</option>
                          <option>ICICI Bank</option>
                          <option>Axis Bank</option>
                          <option>Punjab National Bank</option>
                        </select>
                      </div>
                      <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex gap-2.5 text-amber-800">
                        <Smartphone className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <p className="text-[10px] leading-normal font-medium">
                          You will be redirected to {selectedBank}'s official verification portal to securely log in.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2.5 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setGatewayStage('details')}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <span>Pay ₹{registeringEvent.fee}</span>
                    </button>
                  </div>
                </form>
              )}

              {gatewayStage === 'otp' && (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Smartphone className="w-6 h-6 text-indigo-600 animate-bounce" />
                    </div>
                    <h3 className="text-base font-bold text-gray-900 font-display">Enter One-Time Password</h3>
                    <p className="text-xs text-gray-400 mt-0.5 leading-normal">
                      A secure 6-digit OTP has been sent to your bank-registered mobile number ending in •••• 2834.
                    </p>
                  </div>

                  <div className="max-w-[200px] mx-auto text-left space-y-1">
                    <label className="block text-[9px] text-gray-400 uppercase font-bold text-center tracking-wider">SECURE PASSCODE (OTP)</label>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="e.g. 123456"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      className="w-full text-center tracking-[0.5em] font-extrabold text-sm px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>

                  <div className="text-[10px] text-gray-400 text-center">
                    Didn't receive it? <button type="button" className="text-[#F57C00] font-bold hover:underline cursor-pointer">Resend OTP</button>
                  </div>

                  <div className="flex gap-2.5 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setGatewayStage('gateway_form')}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={triggerProcessingFlow}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors flex items-center justify-center shadow-xs"
                    >
                      <span>Verify & Pay</span>
                    </button>
                  </div>
                </div>
              )}

              {gatewayStage === 'upi_pin' && (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-amber-50 border border-amber-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Lock className="w-6 h-6 text-[#F57C00]" />
                    </div>
                    <h3 className="text-base font-bold text-gray-900 font-display">Enter UPI PIN</h3>
                    <p className="text-xs text-gray-400 mt-0.5 leading-normal">
                      Entering UPI PIN approves the instant transfer of ₹{registeringEvent.fee}.00 from your bank account.
                    </p>
                  </div>

                  <div className="max-w-[200px] mx-auto text-left space-y-1">
                    <label className="block text-[9px] text-gray-400 uppercase font-bold text-center tracking-wider">6-DIGIT UPI PIN</label>
                    <input
                      type="password"
                      maxLength={6}
                      placeholder="••••••"
                      value={upiPinInput}
                      onChange={(e) => setUpiPinInput(e.target.value)}
                      className="w-full text-center tracking-[0.5em] font-extrabold text-sm px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-orange-500 focus:border-transparent bg-gray-50"
                    />
                  </div>

                  <div className="flex gap-2.5 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setGatewayStage('gateway_form')}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={triggerProcessingFlow}
                      className="flex-1 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors flex items-center justify-center shadow-xs"
                    >
                      <span>Authorize Payment</span>
                    </button>
                  </div>
                </div>
              )}

              {gatewayStage === 'processing' && (
                <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="relative">
                    <div className="w-14 h-14 border-4 border-orange-100 border-t-orange-600 rounded-full animate-spin" />
                    <Lock className="w-5 h-5 text-orange-600 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-800 font-display uppercase tracking-wider">Processing Secure Payment</h4>
                    <p className="text-xs text-gray-400 mt-1 animate-pulse font-medium">{processingMsg}</p>
                  </div>
                </div>
              )}

              {gatewayStage === 'success' && (
                <div className="py-4 space-y-5 text-center">
                  <div className="w-16 h-16 bg-emerald-50 border-2 border-emerald-500/20 rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle className="w-10 h-10 text-emerald-500 animate-bounce" />
                  </div>
                  <div>
                    <span className="text-[9px] text-emerald-600 font-black uppercase bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">NPCI TRANSACTION SETTLED</span>
                    <h3 className="text-lg font-bold text-gray-900 font-display mt-2">Registration Secured!</h3>
                    <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto leading-normal">
                      Your entry pass has been successfully recorded in the event registration database. You can now track your check-in and scheduling details.
                    </p>
                  </div>

                  <div className="border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setRegisteringEvent(null);
                        setActiveTab('qrs');
                      }}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-colors shadow-xs"
                    >
                      View QR Code & Live Tracker
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* QR Codes Tab */}
      {activeTab === 'qrs' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white p-5 rounded-2xl border border-gray-100">
            <h2 className="text-base font-bold font-display text-gray-900 mb-1">My Digital Check-In Passes</h2>
            <p className="text-gray-500 text-xs">Present these QR passes to the BS Rock Staff at the venue gates for instant verification, medal, food, and certificate distribution.</p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {myRegistrations.map(reg => (
              <div key={reg.id} className="bg-white rounded-3xl border border-gray-100 p-5 space-y-4 shadow-xs">
                <QRCodeVisualizer registration={reg} />
                <StageTracker registration={reg} onUpdateStatus={updateRegistrationStatus} userRole="participant" />
              </div>
            ))}

            {myRegistrations.length === 0 && (
              <div className="col-span-full bg-white p-12 rounded-xl text-center border border-dashed border-gray-200">
                <QrCode className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">No Active Passes</h3>
                <p className="text-gray-400 text-[11px] mt-1">You must register for at least one event first.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Certificates Center */}
      {activeTab === 'certificates' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-bold font-display text-gray-900">Official Event Certificates</h2>
              <p className="text-gray-500 text-xs mt-0.5">Below are verified certificates issued to you by the BS ROCK Connect administration board.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {myRegistrations.map((reg, index) => {
              const certId = reg.certificateId || `CERT-BS-2026-${String(1000 + index).substr(1)}`;
              return (
                <div key={reg.id} className="bg-white rounded-2xl p-5 border border-orange-100 flex flex-col justify-between hover:shadow-md transition-shadow">
                  {/* Mock Miniature Certificate Preview */}
                  <div className="relative border-4 border-double border-amber-400 p-4 bg-orange-50/20 rounded-xl text-center flex flex-col items-center">
                    {/* Tiny certificate seal */}
                    <div className="absolute top-2.5 right-2.5 w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center shadow-md border-2 border-white">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>

                    <div className="text-[7px] tracking-widest font-bold text-[#F57C00] uppercase font-display">
                      BS ROCK CONNECT REGISTRY
                    </div>

                    <h4 className="text-xs font-serif font-bold text-gray-800 mt-2">
                      Official Event Participation Pass
                    </h4>

                    <p className="text-[8px] text-gray-500 italic mt-1.5 max-w-[200px]">
                      This is formally awarded to <strong className="text-gray-800 not-italic">{user.name}</strong> for successfully registering and completing check-in for:
                    </p>

                    <p className="text-[10px] font-bold text-gray-800 font-display mt-1.5 leading-snug">
                      {reg.eventTitle}
                    </p>

                    <div className="flex justify-between w-full mt-4 text-[7px] text-gray-400">
                      <div>
                        <span>VERIFIED RECORD AUTH:</span>
                        <p className="font-mono text-[6px] text-gray-600 font-bold">{certId}</p>
                      </div>
                      <div className="text-right">
                        <span>PRESIDENT OF BOARD:</span>
                        <p className="font-serif italic text-gray-600 text-[6px] font-bold">Sathya Sai</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs pt-3 border-t border-gray-100">
                    <span className="text-[10px] text-gray-400 font-medium">Issued: {new Date(reg.createdAt).toLocaleDateString()}</span>
                    
                    <button
                      onClick={() => {
                        const win = window.open("", "_blank");
                        if (win) {
                          win.document.write(`
                            <html>
                              <head>
                                <title>Certificate Preview - ${certId}</title>
                                <style>
                                  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Playfair+Display:ital,wght@1,500&family=Inter:wght@400;600&display=swap');
                                  body { margin: 0; padding: 40px; display: flex; justify-content: center; align-items: center; min-height: 100vh; background-color: #fcf8f2; font-family: 'Inter', sans-serif; }
                                  .cert-frame { width: 800px; height: 500px; border: 12px double #f57c00; padding: 40px; box-sizing: border-box; background: white; text-align: center; position: relative; box-shadow: 0 10px 40px rgba(0,0,0,0.1); }
                                  .cert-seal { position: absolute; bottom: 40px; right: 40px; width: 80px; height: 80px; background: #ffc107; border-radius: 50%; display: flex; justify-content: center; align-items: center; color: white; font-weight: bold; font-size: 10px; border: 4px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.15); transform: rotate(-15deg); }
                                  h1 { font-family: 'Cinzel', serif; color: #f57c00; font-size: 28px; margin: 0; letter-spacing: 2px; }
                                  h2 { font-family: 'Playfair Display', serif; font-size: 24px; color: #333; margin: 20px 0 10px 0; font-style: italic; }
                                  p { font-size: 14px; color: #666; max-width: 600px; margin: 15px auto; line-height: 1.6; }
                                  .participant-name { font-size: 28px; font-weight: bold; color: #111; border-bottom: 2px solid #ccc; display: inline-block; padding: 0 20px; margin: 10px 0; }
                                  .event-title { font-size: 18px; font-weight: bold; color: #f57c00; margin: 10px 0; }
                                  .footer-meta { display: flex; justify-content: space-between; margin-top: 50px; font-size: 11px; color: #888; }
                                  .footer-meta strong { color: #333; }
                                </style>
                              </head>
                              <body>
                                <div class="cert-frame">
                                  <div class="cert-seal">BS ROCK<br>VERIFIED</div>
                                  <h1>BS ROCK CONNECT REGISTRY</h1>
                                  <h2>Official Certificate of Participation</h2>
                                  <p>This document formally certifies that the elite event delegate</p>
                                  <div class="participant-name">${user.name}</div>
                                  <p>has successfully completed registration, paid required seat dues, and participated in:</p>
                                  <div class="event-title">${reg.eventTitle}</div>
                                  <div class="footer-meta">
                                    <div>
                                      CERTIFICATE NO:<br>
                                      <strong>${certId}</strong>
                                    </div>
                                    <div>
                                      OFFICIAL ADVISORY BOARD:<br>
                                      <strong>Sathya Sai (President)</strong>
                                    </div>
                                    <div>
                                      ISSUE DATE:<br>
                                      <strong>${new Date(reg.createdAt).toLocaleDateString()}</strong>
                                    </div>
                                  </div>
                                </div>
                                <script>window.onload = function() { window.print(); }</script>
                              </body>
                            </html>
                          `);
                        }
                      }}
                      className="bg-orange-50 hover:bg-orange-100 text-[#F57C00] text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                      id={`print-btn-${reg.id}`}
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Official Certificate</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {myRegistrations.length === 0 && (
              <div className="col-span-full bg-white p-12 rounded-xl text-center border border-dashed border-gray-200">
                <Award className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">No Certificates Yet</h3>
                <p className="text-gray-400 text-[11px] mt-1">Once you register for an event, you can view your certificates here.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Google Form Intake Tab (Users Only) */}
      {activeTab === 'form' && (
        <div className="bg-white p-6 rounded-2xl border border-orange-100 shadow-xs space-y-6 text-left">
          <div className="border-b border-gray-100 pb-4">
            <h3 className="font-black text-[#673AB7] text-sm uppercase">Google Form Intake & Registration</h3>
            <p className="text-[11px] text-gray-400">Fill in official team or challenger details. Submissions sync securely to back-office rosters.</p>
          </div>
          <GoogleFormIntake 
            onFormSubmit={onFormSubmit} 
            sheetsRecords={sheetsRecords} 
          />
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="max-w-lg mx-auto bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-fade-in">
          <div className="flex items-center gap-2 mb-6 border-b border-gray-50 pb-3">
            <User className="w-5 h-5 text-[#F57C00]" />
            <h2 className="text-base font-bold font-display text-gray-900">My Profile Configuration</h2>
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
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-[#F57C00] text-xs"
                id="profile-name-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Email Address (Immutable Auth)
              </label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full px-4 py-2 bg-gray-50 border border-gray-100 text-gray-400 rounded-xl text-xs font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Phone Number
              </label>
              <input
                type="text"
                required
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-[#F57C00] text-xs"
                id="profile-phone-input"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#F57C00] hover:bg-orange-600 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-colors"
              id="save-profile-btn"
            >
              Save Profile Modifications
            </button>
          </form>
        </div>
      )}

      {showGuidedStepper && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in">
          <div className="w-full max-w-4xl my-8">
            <RegistrationStepper
              user={user}
              events={events}
              addRegistration={addRegistration}
              onComplete={() => {
                setShowGuidedStepper(false);
                setSuccessMsg('Successfully completed guided registration with Stepper!');
                setTimeout(() => setSuccessMsg(''), 5000);
              }}
              onCancel={() => setShowGuidedStepper(false)}
            />
          </div>
        </div>
      )}

    </div>
  );
}
