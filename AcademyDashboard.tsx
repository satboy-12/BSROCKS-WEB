import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserProfile, RecordEvent, ParticipantRegistration, AcademyContestant } from '../types';
import { 
  Building, Users, UserPlus, FileUp, CreditCard, Award, 
  BarChart3, Plus, Check, Trash2, ArrowRight, ShieldAlert, Sparkles, CheckCircle
} from 'lucide-react';

interface AcademyDashboardProps {
  user: UserProfile;
  events: RecordEvent[];
  registrations: ParticipantRegistration[];
  contestants: AcademyContestant[];
  addContestant: (contestant: Omit<AcademyContestant, 'id' | 'academyId'>) => void;
  bulkAddContestants: (contestantsList: Omit<AcademyContestant, 'id' | 'academyId'>[]) => void;
  registerContestantToEvent: (contestantId: string, eventId: string) => void;
  payAcademyDues: (contestantIds: string[]) => void;
  updateProfile?: (updated: UserProfile) => void;
}

export default function AcademyDashboard({
  user,
  events,
  registrations,
  contestants,
  addContestant,
  bulkAddContestants,
  registerContestantToEvent,
  payAcademyDues,
  updateProfile
}: AcademyDashboardProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'contestants' | 'bulk' | 'payments'>('contestants');
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cAge, setCAge] = useState(16);
  const [cGender, setCGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  
  const [academyProfileName, setAcademyProfileName] = useState(user.academyName || 'Master Rock Academy');
  const [academyContactName, setAcademyContactName] = useState(user.name);
  const [academyProfilePhone, setAcademyProfilePhone] = useState(user.phone);
  const [profileSaved, setProfileSaved] = useState(false);
  const [showSuccessMsg, setShowSuccessMsg] = useState('');

  // Local state for csv bulk simulation
  const [dragActive, setDragActive] = useState(false);
  const [csvPreview, setCsvPreview] = useState<any[]>([]);

  // Filter contestants belonging strictly to this academy
  const myContestants = contestants.filter(c => c.academyId === user.uid);

  // Filter registrations belonging to this academy's contestants
  const myContestantIds = myContestants.map(c => c.id);
  const academyRegistrations = registrations.filter(r => r.academyId === user.uid || myContestantIds.includes(r.userId));

  // Determine unpaid registrations for billing
  const unpaidRegistrations = academyRegistrations.filter(r => r.paymentStatus === 'pending');

  const handleAddContestantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName || !cEmail) return;

    addContestant({
      name: cName,
      email: cEmail,
      phone: cPhone || user.phone,
      age: Number(cAge),
      gender: cGender,
      registeredEvents: []
    });

    setCName('');
    setCEmail('');
    setCPhone('');
    setCAge(16);
    setCGender('Male');

    setShowSuccessMsg('Contestant added successfully to Firestore!');
    setTimeout(() => setShowSuccessMsg(''), 4000);
  };

  const triggerBulkSimulation = () => {
    const demoCsvList: Omit<AcademyContestant, 'id' | 'academyId'>[] = [
      { name: 'Slash Hudson Jr.', email: 'slash@academy.com', phone: '+1 (555) 911-3829', age: 14, gender: 'Male', registeredEvents: [] },
      { name: 'Joan Jett Cooper', email: 'joan@academy.com', phone: '+1 (555) 382-9911', age: 15, gender: 'Female', registeredEvents: [] },
      { name: 'Angus Young Peterson', email: 'angus@academy.com', phone: '+1 (555) 448-3921', age: 13, gender: 'Male', registeredEvents: [] },
      { name: 'Tarja Turunen Smith', email: 'tarja@academy.com', phone: '+1 (555) 192-3829', age: 17, gender: 'Female', registeredEvents: [] }
    ];
    
    setCsvPreview(demoCsvList);
  };

  const commitBulkAdd = () => {
    if (csvPreview.length === 0) return;
    bulkAddContestants(csvPreview);
    setCsvPreview([]);
    setShowSuccessMsg(`Successfully batch-imported ${csvPreview.length} contestants!`);
    setTimeout(() => setShowSuccessMsg(''), 4000);
  };

  const handleCheckEvent = (contestantId: string, eventId: string) => {
    registerContestantToEvent(contestantId, eventId);
  };

  const handlePayAllDues = () => {
    if (unpaidRegistrations.length === 0) return;
    // Collect distinct contestantIds having unpaid registrations
    const distinctContestantIds = Array.from(new Set(unpaidRegistrations.map(r => r.userId)));
    payAcademyDues(distinctContestantIds);
    setShowSuccessMsg('Academy bulk registration fee successfully cleared!');
    setTimeout(() => setShowSuccessMsg(''), 4000);
  };

  return (
    <div className="space-y-6" id="academy-dashboard-root">
      
      {/* Academy Banner */}
      <div className="bg-white rounded-2xl p-6 border border-amber-100 glow-secondary flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1">
              <Building className="w-3 h-3" />
              <span>Academy Registrar</span>
            </span>
            <span className="flex items-center gap-1 text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded-full">
              Approved Organization
            </span>
          </div>
          <h1 className="text-2xl font-bold font-display mt-2 text-gray-900">
            {academyProfileName}
          </h1>
          <p className="text-gray-500 text-xs mt-1">
            Bulk register your students for events, view participant analytics, and handle organization billing.
          </p>
        </div>

        {/* Quick academy stats */}
        <div className="flex gap-4">
          <div className="bg-amber-50/50 border border-amber-100 px-4 py-2.5 rounded-xl text-center">
            <div className="text-xs text-gray-500 font-medium">Contestants</div>
            <div className="text-xl font-bold text-amber-700" id="contestants-count">{myContestants.length}</div>
          </div>
          <div className="bg-amber-50/50 border border-amber-100 px-4 py-2.5 rounded-xl text-center">
            <div className="text-xs text-gray-500 font-medium">Unpaid Dues</div>
            <div className="text-xl font-bold text-red-600">
              ₹{unpaidRegistrations.reduce((acc, r) => acc + r.amount, 0)}
            </div>
          </div>
        </div>
      </div>

      {showSuccessMsg && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-3 text-sm font-medium"
        >
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{showSuccessMsg}</span>
        </motion.div>
      )}

      {/* Navigation tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab('contestants')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === 'contestants' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-academy-contestants"
        >
          <Users className="w-4 h-4" />
          <span>Manage Contestants</span>
        </button>

        <button
          onClick={() => setActiveTab('bulk')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === 'bulk' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-academy-bulk"
        >
          <FileUp className="w-4 h-4" />
          <span>Bulk Upload</span>
        </button>

        <button
          onClick={() => setActiveTab('payments')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === 'payments' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-academy-payments"
        >
          <CreditCard className="w-4 h-4" />
          <span>Academy Billing & Dues</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === 'profile' ? 'border-[#F57C00] text-[#F57C00]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          id="tab-academy-profile"
        >
          <Building className="w-4 h-4" />
          <span>Academy Profile</span>
        </button>
      </div>

      {/* Tab content */}
      {activeTab === 'contestants' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Add Contestant Form */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 h-fit space-y-4">
            <div className="flex items-center gap-1.5 border-b border-gray-50 pb-2.5">
              <UserPlus className="w-4 h-4 text-[#F57C00]" />
              <h3 className="text-sm font-bold font-display text-gray-900">Add Individual Cadet</h3>
            </div>

            <form onSubmit={handleAddContestantSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Contestant Full Name
                </label>
                <input
                  type="text"
                  required
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  placeholder="e.g. Jimi Hendrix Jr."
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-[#F57C00]"
                  id="cadet-name-input"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={cEmail}
                  onChange={(e) => setCEmail(e.target.value)}
                  placeholder="jimi@academy.com"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-[#F57C00]"
                  id="cadet-email-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    required
                    min={4}
                    max={99}
                    value={cAge}
                    onChange={(e) => setCAge(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-[#F57C00]"
                    id="cadet-age-input"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Gender
                  </label>
                  <select
                    value={cGender}
                    onChange={(e) => setCGender(e.target.value as any)}
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-[#F57C00] bg-white"
                    id="cadet-gender-select"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Parent/Contact Phone
                </label>
                <input
                  type="text"
                  value={cPhone}
                  onChange={(e) => setCPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-[#F57C00]"
                  id="cadet-phone-input"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#F57C00] hover:bg-orange-600 text-white text-xs font-bold py-2 rounded-xl transition-colors cursor-pointer"
                id="add-cadet-submit"
              >
                Enroll Cadet Profile
              </button>
            </form>
          </div>

          {/* Contestants and Event Registration Matrix */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-50 pb-2.5">
              <h3 className="text-sm font-bold font-display text-gray-900">Enrolled Contestants & Event Matrix</h3>
              <span className="text-xs text-gray-400 font-medium">Total: {myContestants.length}</span>
            </div>

            <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
              {myContestants.map(cadet => (
                <div key={cadet.id} className="border border-orange-50 bg-amber-50/5 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-gray-900">{cadet.name}</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        Age {cadet.age} • {cadet.gender} • {cadet.email}
                      </p>
                    </div>
                  </div>

                  {/* Register events checkboxes */}
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Record attempts registration:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {events.map(evt => {
                        const isRegistered = academyRegistrations.some(r => r.userId === cadet.id && r.eventId === evt.id);
                        const reg = academyRegistrations.find(r => r.userId === cadet.id && r.eventId === evt.id);

                        return (
                          <label 
                            key={evt.id} 
                            className={`flex items-start gap-2 p-2 border rounded-xl cursor-pointer transition-colors ${isRegistered ? 'bg-orange-50/20 border-orange-200' : 'bg-white border-gray-100 hover:bg-gray-50'}`}
                          >
                            <input
                              type="checkbox"
                              checked={isRegistered}
                              disabled={isRegistered}
                              onChange={() => handleCheckEvent(cadet.id, evt.id)}
                              className="mt-0.5 rounded text-orange-500 focus:ring-orange-500 shrink-0"
                            />
                            <div className="text-[10px]">
                              <span className="font-bold text-gray-800 block leading-tight line-clamp-1">{evt.title}</span>
                              <span className="text-gray-400 font-semibold block mt-0.5">
                                ₹{evt.fee} Fee {isRegistered && `(${reg?.paymentStatus.toUpperCase()})`}
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                </div>
              ))}

              {myContestants.length === 0 && (
                <div className="py-12 text-center border border-dashed border-gray-100 rounded-xl">
                  <Users className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-400 text-xs">No contestants registered. Enroll individual cadets or use bulk upload.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bulk Upload Tab */}
      {activeTab === 'bulk' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white p-5 rounded-2xl border border-gray-100">
            <h3 className="text-sm font-bold font-display text-gray-900 mb-1">Bulk Participant Import Tool</h3>
            <p className="text-gray-500 text-xs">Simulate importing a roster of participants via standard spreadsheet format (CSV). The system parses and registers them synchronously.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Drag and Drop Zone */}
            <div 
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => { e.preventDefault(); setDragActive(false); triggerBulkSimulation(); }}
              className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all min-h-[250px] cursor-pointer ${dragActive ? 'border-[#F57C00] bg-orange-50/20' : 'border-gray-200 bg-white hover:border-gray-300'}`}
              onClick={triggerBulkSimulation}
              id="csv-drag-zone"
            >
              <FileUp className="w-10 h-10 text-[#F57C00] mb-3" />
              <h4 className="text-xs font-bold text-gray-700">Drag & Drop CSV Roster here</h4>
              <p className="text-[11px] text-gray-400 mt-1 max-w-xs">Click here to simulate importing 4 mock contestant profiles from <code className="bg-gray-100 px-1 py-0.5 rounded">cadet_list.csv</code>.</p>
            </div>

            {/* Preview of Parsed Records */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Roster Import Preview</h4>
                
                {csvPreview.length > 0 ? (
                  <div className="space-y-2 max-h-[160px] overflow-y-auto">
                    {csvPreview.map((item, idx) => (
                      <div key={idx} className="bg-orange-50/10 border border-orange-50 p-2.5 rounded-lg flex justify-between items-center text-[11px]">
                        <div>
                          <strong className="text-gray-800 block">{item.name}</strong>
                          <span className="text-gray-400">{item.email}</span>
                        </div>
                        <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-2 py-0.5 rounded">
                          Age {item.age}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-xs py-8 text-center italic">
                    Drop a file or click the drag zone to view parsed spreadsheet results.
                  </p>
                )}
              </div>

              {csvPreview.length > 0 && (
                <button
                  onClick={commitBulkAdd}
                  className="bg-[#F57C00] hover:bg-orange-600 text-white text-xs font-bold py-2 rounded-xl transition-colors cursor-pointer w-full mt-4 flex items-center justify-center gap-1"
                  id="import-csv-submit"
                >
                  <Check className="w-4 h-4" />
                  <span>Commit {csvPreview.length} Records to Firestore</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Academy Payments Tab */}
      {activeTab === 'payments' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold font-display text-gray-900 mb-1">Academy Invoice Ledger</h3>
              <p className="text-gray-500 text-xs">Clear bulk registration fees for all enrolled cadets. Unpaid attempts remain pending until checkout.</p>
            </div>

            {unpaidRegistrations.length > 0 && (
              <button
                onClick={handlePayAllDues}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 self-start"
                id="bulk-pay-btn"
              >
                <CreditCard className="w-4 h-4" />
                <span>Simulate Bulk Transfer (₹{unpaidRegistrations.reduce((acc, r) => acc + r.amount, 0)})</span>
              </button>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-400 font-bold uppercase tracking-wider text-[10px] border-b border-gray-100">
                    <th className="p-4">Reg ID</th>
                    <th className="p-4">Student / Participant</th>
                    <th className="p-4">Registered Event</th>
                    <th className="p-4">Entry Fee</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-600">
                  {academyRegistrations.map(reg => (
                    <tr key={reg.id} className="hover:bg-gray-50">
                      <td className="p-4 font-mono font-bold text-gray-800 text-[11px]">{reg.id}</td>
                      <td className="p-4 font-medium text-gray-800">{reg.userName}</td>
                      <td className="p-4 line-clamp-1 truncate max-w-xs">{reg.eventTitle}</td>
                      <td className="p-4 font-bold font-mono text-gray-800">₹{reg.amount}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${reg.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                          {reg.paymentStatus === 'paid' ? 'Paid' : 'Unpaid Dues'}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {academyRegistrations.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-400">
                        No contestant registrations exist. Go to "Manage Contestants" to assign events.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Academy Profile Tab */}
      {activeTab === 'profile' && (
        <div className="max-w-lg mx-auto bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-fade-in text-left">
          <div className="flex items-center gap-2 mb-6 border-b border-gray-50 pb-3">
            <Building className="w-5 h-5 text-amber-600" />
            <h2 className="text-base font-bold font-display text-gray-900">Academy Profile Configuration</h2>
          </div>

          {profileSaved && (
            <div className="mb-4 bg-emerald-50 border border-emerald-100 text-emerald-700 p-3 rounded-xl flex items-center gap-2 text-xs font-medium">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Academy profile successfully updated in Firestore!</span>
            </div>
          )}

          <form onSubmit={(e) => { 
            e.preventDefault(); 
            if (updateProfile) {
              updateProfile({
                ...user,
                academyName: academyProfileName,
                name: academyContactName,
                phone: academyProfilePhone
              });
            }
            setProfileSaved(true); 
            setTimeout(() => setProfileSaved(false), 3000); 
          }} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Academy Registered Name
              </label>
              <input
                type="text"
                required
                value={academyProfileName}
                onChange={(e) => { setAcademyProfileName(e.target.value); }}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-amber-500 text-xs"
                id="academy-name-profile"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Authorized Representative (Contact Name)
              </label>
              <input
                type="text"
                required
                value={academyContactName}
                onChange={(e) => { setAcademyContactName(e.target.value); }}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-amber-500 text-xs"
                id="academy-owner-profile"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Primary Authorized Email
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
                Secondary Contact Phone
              </label>
              <input
                type="text"
                required
                value={academyProfilePhone}
                onChange={(e) => { setAcademyProfilePhone(e.target.value); }}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-amber-500 text-xs font-medium"
                id="academy-phone-profile"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#F57C00] hover:bg-orange-600 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-colors"
            >
              Update Organization Details
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
