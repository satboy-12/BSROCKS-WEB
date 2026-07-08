import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ParticipantRegistration } from '../types';
import { 
  CheckCircle, Clock, QrCode, ShieldCheck, Sparkles, Smartphone, 
  Award, ShieldAlert, Zap, Lock, CreditCard, ChevronRight, Check, Printer
} from 'lucide-react';

interface StageTrackerProps {
  registration: ParticipantRegistration;
  onUpdateStatus: (
    regId: string, 
    statusField: 'paymentStatus' | 'checkedIn' | 'foodDistributed' | 'medalDistributed' | 'certificateDistributed', 
    newValue: any
  ) => void;
  userRole?: 'participant' | 'staff' | 'admin' | 'academy';
}

export default function StageTracker({ registration, onUpdateStatus, userRole = 'participant' }: StageTrackerProps) {
  const [showScanner, setShowScanner] = useState(false);
  const [selectedCheckpoint, setSelectedCheckpoint] = useState<'gate' | 'refreshment' | 'medal' | 'certificate'>('gate');
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');
  const [scanMessage, setScanMessage] = useState('');

  // Define steps for Stage Tracker
  const stages = [
    {
      id: 'registration',
      label: '1. Registration',
      statusText: 'Completed',
      isCompleted: true,
      icon: CheckCircle,
      colorClass: 'text-emerald-500 bg-emerald-50 border-emerald-100',
    },
    {
      id: 'payment',
      label: '2. Payment Secure',
      statusText: registration.paymentStatus === 'paid' ? 'Paid (INR)' : 'Pending Pay',
      isCompleted: registration.paymentStatus === 'paid',
      icon: CreditCard,
      colorClass: registration.paymentStatus === 'paid' ? 'text-emerald-500 bg-emerald-50 border-emerald-100' : 'text-amber-500 bg-amber-50 border-amber-100',
    },
    {
      id: 'checkedIn',
      label: '3. Venue Check-In',
      statusText: registration.checkedIn ? 'Checked-In' : 'Awaiting Gate',
      isCompleted: !!registration.checkedIn,
      icon: Smartphone,
      colorClass: registration.checkedIn ? 'text-indigo-500 bg-indigo-50 border-indigo-100' : 'text-gray-400 bg-gray-50 border-gray-100',
    },
    {
      id: 'awards',
      label: '4. Award & Print',
      statusText: (registration.medalDistributed && registration.certificateDistributed) 
        ? 'Completed' 
        : registration.medalDistributed 
        ? 'Medal Distributed' 
        : 'Awaiting Ceremony',
      isCompleted: !!registration.medalDistributed && !!registration.certificateDistributed,
      icon: Award,
      colorClass: (registration.medalDistributed && registration.certificateDistributed)
        ? 'text-purple-500 bg-purple-50 border-purple-100'
        : registration.medalDistributed
        ? 'text-orange-500 bg-orange-50 border-orange-100'
        : 'text-gray-400 bg-gray-50 border-gray-100',
    }
  ];

  const handleSimulateScan = () => {
    setScanState('scanning');
    setScanMessage('Calibrating laser focus & establishing SSL tunnel...');
    
    setTimeout(() => {
      setScanMessage('Analyzing physical QR security signatures...');
      setTimeout(() => {
        // Trigger status updates on the registration record based on the checkpoint scanned
        if (selectedCheckpoint === 'gate') {
          onUpdateStatus(registration.id, 'checkedIn', true);
          setScanState('success');
          setScanMessage('Checked-In successfully updated on the secure ledger!');
        } else if (selectedCheckpoint === 'refreshment') {
          onUpdateStatus(registration.id, 'foodDistributed', true);
          setScanState('success');
          setScanMessage('Refreshment voucher verified & cleared!');
        } else if (selectedCheckpoint === 'medal') {
          onUpdateStatus(registration.id, 'medalDistributed', true);
          setScanState('success');
          setScanMessage('Record breaker Medal distribution authorized!');
        } else if (selectedCheckpoint === 'certificate') {
          onUpdateStatus(registration.id, 'certificateDistributed', true);
          setScanState('success');
          setScanMessage('Record certificate issued & queued for physical print!');
        }
      }, 1000);
    }, 1200);
  };

  const resetScanner = () => {
    setScanState('idle');
    setScanMessage('');
    setShowScanner(false);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs relative overflow-hidden" id={`stage-tracker-${registration.id}`}>
      
      {/* Visual background accents */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50/20 rounded-full blur-3xl -z-10" />

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-gray-50 pb-4 mb-4">
        <div>
          <span className="text-[9px] font-black text-orange-600 bg-orange-50 border border-orange-100/50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Checkpoint Milestones
          </span>
          <h3 className="text-sm font-extrabold text-gray-900 mt-1 font-display">
            Pass Stage Tracker: <span className="font-mono text-xs text-gray-500 font-bold">{registration.id}</span>
          </h3>
          <p className="text-[10px] text-gray-400 font-medium">Verify step-by-step physical clearance at the records arena.</p>
        </div>

        {/* Action button to trigger the scanner simulator */}
        <button
          onClick={() => {
            setShowScanner(true);
            setScanState('idle');
          }}
          className="flex items-center justify-center gap-1.5 bg-gray-900 hover:bg-black text-white text-[11px] font-bold px-3.5 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
          id={`btn-open-scanner-${registration.id}`}
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>Simulate Checkpoint Scanner</span>
        </button>
      </div>

      {/* Progress timeline row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stages.map((stage, idx) => {
          const IconComponent = stage.icon;
          return (
            <div 
              key={stage.id}
              className={`p-3 rounded-xl border transition-all ${
                stage.isCompleted 
                  ? 'bg-emerald-50/15 border-emerald-100' 
                  : 'bg-gray-50/40 border-gray-100'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-bold text-gray-400 font-mono">0{idx + 1}</span>
                {stage.isCompleted ? (
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <Clock className="w-4 h-4 text-gray-300 shrink-0 animate-pulse" />
                )}
              </div>

              <div className="mt-2.5 text-left">
                <p className={`text-xs font-bold leading-tight ${stage.isCompleted ? 'text-gray-800' : 'text-gray-400'}`}>
                  {stage.label}
                </p>
                <span className={`inline-block text-[9px] font-black px-1.5 py-0.2 rounded mt-1.5 border uppercase ${stage.colorClass}`}>
                  {stage.statusText}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Checkpoint scanner drawer/modal simulator */}
      {showScanner && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-100 relative text-left"
          >
            {/* Header branding */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-6 py-4 text-white flex justify-between items-center">
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest font-mono">CHECKPOINT SCANNERS v2.4</h3>
                <p className="text-[10px] text-gray-300">Simulate physical hardware lasers on-site</p>
              </div>
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                ONLINE
              </span>
            </div>

            <div className="p-6 space-y-4">
              {scanState === 'idle' && (
                <>
                  <div>
                    <h3 className="text-base font-bold text-gray-900 font-display">Target Physical Checkpoint</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Select which hardware checkpoint kiosk you are scanning at.</p>
                  </div>

                  {/* Kiosk Selection options */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { id: 'gate', label: 'Gate Entrance Check-In', desc: 'Scan pass QR to record arrival at the venue.' },
                      { id: 'refreshment', label: 'Food & Drink Voucher', desc: 'Simulate claim checklist validation.' },
                      { id: 'medal', label: 'Record Arena Medal', desc: 'Certify medal delivery status on site.' },
                      { id: 'certificate', label: 'Official Printout', desc: 'Approve physical records certification.' }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedCheckpoint(item.id as any)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          selectedCheckpoint === item.id 
                            ? 'bg-orange-50 border-orange-500 text-orange-950 shadow-2xs ring-1 ring-orange-500/25' 
                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-xs font-bold block">{item.label}</span>
                        <span className="text-[9px] text-gray-400 mt-0.5 block leading-normal">{item.desc}</span>
                      </button>
                    ))}
                  </div>

                  {/* Laser Scanning Screen frame mock */}
                  <div className="relative border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50 p-4 flex flex-col items-center justify-center text-center space-y-3">
                    <div className="w-32 h-32 border-2 border-orange-500/30 rounded-xl relative overflow-hidden bg-white p-2 flex items-center justify-center shadow-2xs">
                      {/* Interactive scanner guide corners */}
                      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-orange-500" />
                      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-orange-500" />
                      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-orange-500" />
                      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-orange-500" />

                      {/* Moving laser scan lines animation */}
                      <div className="absolute left-0 right-0 h-0.5 bg-red-500 shadow-md shadow-red-500/50 top-1/2 animate-[bounce_2s_infinite]" />

                      <QrCode className="w-16 h-16 text-gray-400" />
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wide">Target Pass UID</span>
                      <span className="text-xs font-mono font-extrabold text-gray-800">{registration.id}</span>
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setShowScanner(false)}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={handleSimulateScan}
                      className="flex-1 bg-gray-900 hover:bg-black text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
                      <span>Trigger Laser Scan</span>
                    </button>
                  </div>
                </>
              )}

              {scanState === 'scanning' && (
                <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-orange-100 border-t-orange-600 rounded-full animate-spin" />
                    <QrCode className="w-6 h-6 text-orange-600 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-800 font-display uppercase tracking-wider">Simulating Laser Hardware Scan</h4>
                    <p className="text-xs text-gray-400 mt-1 animate-pulse font-medium">{scanMessage}</p>
                  </div>
                </div>
              )}

              {scanState === 'success' && (
                <div className="py-4 space-y-4 text-center">
                  <div className="w-14 h-14 bg-emerald-50 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <Check className="w-8 h-8 text-emerald-500 animate-bounce" />
                  </div>
                  <div>
                    <span className="text-[9px] text-emerald-600 font-black uppercase bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">CHECKPOINT HANDSHAKE RESOLVED</span>
                    <h3 className="text-base font-bold text-gray-900 font-display mt-2">Kiosk Verify Confirmed!</h3>
                    <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto leading-normal">
                      {scanMessage}
                    </p>
                  </div>

                  <div className="border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={resetScanner}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-colors shadow-xs"
                    >
                      Perfect, Continue
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
