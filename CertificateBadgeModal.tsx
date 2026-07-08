import React from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { ParticipantRegistration } from '../types';
import { X, Printer, ShieldCheck, Award, Calendar, MapPin, Sparkles } from 'lucide-react';

interface CertificateBadgeModalProps {
  registration: ParticipantRegistration;
  onClose: () => void;
}

export default function CertificateBadgeModal({ registration, onClose }: CertificateBadgeModalProps) {
  const handlePrint = () => {
    window.print();
  };

  // Structured QR value matching the standard
  const qrValue = `${registration.userId}_${registration.eventId}_${registration.id}`;

  const certId = registration.certificateId || `CERT-${registration.id.substring(0, 8).toUpperCase()}`;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/75 backdrop-blur-xs overflow-y-auto"
      id="certificate-badge-modal-overlay"
    >
      {/* Dynamic print-override styles */}
      <style>{`
        @media print {
          /* Hide all app containers and elements */
          body * {
            visibility: hidden !important;
          }
          /* Show only the print target area */
          #badge-print-area, #badge-print-area * {
            visibility: visible !important;
          }
          /* Perfect page setup for standard paper sizes */
          #badge-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 600px !important;
            margin: 0 auto !important;
            padding: 20px !important;
            border: 2px solid #D97706 !important;
            box-shadow: none !important;
            background: #FFFFFF !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          /* Hide interactive modal buttons during printing */
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Modal Wrapper */}
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-8 animate-fade-in no-print">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500 animate-bounce" />
            <div>
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider font-display">Challenger Certi-Badge</h2>
              <p className="text-[10px] text-gray-400">Official proof of performance & verified badge</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-gray-200 text-gray-400 hover:text-gray-600 rounded-full transition-colors cursor-pointer"
            id="close-certi-modal-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scroll Content */}
        <div className="p-6 overflow-y-auto max-h-[70vh] flex flex-col items-center bg-gray-50/50">
          
          {/* Print Target Container (The Generated Badge) */}
          <div 
            id="badge-print-area" 
            className="w-full max-w-[420px] bg-white border-4 border-amber-500 rounded-2xl shadow-lg p-6 relative flex flex-col items-center text-center space-y-4"
          >
            {/* Top Security Line Accent */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-400 rounded-t-lg" />

            {/* Verification Stamp Seal */}
            <div className="absolute bottom-6 right-6 border-3 border-emerald-500 text-emerald-500 rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rotate-[-12deg] select-none pointer-events-none bg-white/90">
              ✓ VERIFIED
            </div>

            {/* Badge Brand Header */}
            <div className="space-y-0.5">
              <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest block">BS ROCK Connect</span>
              <h1 className="text-base font-black text-gray-900 tracking-tight font-display">OFFICIAL PARTICIPANT BADGE</h1>
              <span className="text-[8px] font-mono text-gray-400 uppercase tracking-widest block">SECURE REGISTRY: {certId}</span>
            </div>

            {/* Decorative Ribbon Icon */}
            <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center border border-amber-100">
              <Sparkles className="w-6 h-6 text-amber-500 animate-pulse" />
            </div>

            {/* Challenger Name & Status */}
            <div className="space-y-1">
              <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">RECOGNIZED PARTICIPANT</span>
              <h2 className="text-xl font-bold font-display text-gray-900 border-b border-gray-100 pb-1 px-4 inline-block">{registration.userName}</h2>
              <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full block w-fit mx-auto">
                VERIFIED EVENT DELEGATE
              </span>
            </div>

            {/* Event Specifics */}
            <div className="w-full bg-gray-50 rounded-xl p-3 space-y-2 border border-gray-100 text-left">
              <div>
                <span className="text-[8px] text-gray-400 uppercase font-semibold block">REGISTERED EVENT:</span>
                <span className="text-[11px] font-bold text-gray-800 line-clamp-2 leading-tight">{registration.eventTitle}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-gray-200/50 pt-2 text-[9px]">
                <div>
                  <span className="text-gray-400 block font-semibold">DATE OF EVENT</span>
                  <span className="text-gray-700 font-bold flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3 h-3 text-gray-400" />
                    <span>{new Date(registration.createdAt).toLocaleDateString()}</span>
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block font-semibold">VERIFIED SEAT ID</span>
                  <span className="text-gray-700 font-mono font-bold block mt-0.5">#{registration.id.substring(0, 8).toUpperCase()}</span>
                </div>
              </div>
            </div>

            {/* QR Verification Pass */}
            <div className="flex flex-col items-center space-y-1 pt-1">
              <div className="p-2 border border-gray-100 rounded-xl bg-white shadow-xs">
                <QRCodeCanvas 
                  value={qrValue}
                  size={100}
                  level="H"
                  includeMargin={false}
                />
              </div>
              <span className="text-[8px] font-mono text-gray-400">Scan badge to verify authenticity</span>
            </div>

            {/* Footer Signoff */}
            <div className="border-t border-gray-100 pt-3 w-full flex justify-between items-center text-[8px] text-gray-400 font-mono">
              <span>SATHYA SAI (OFFICIAL OBSERVER)</span>
              <span>VERIFIED ENTRY PASS</span>
            </div>
          </div>

        </div>

        {/* Action Button Row */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex gap-3 justify-end no-print">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
            id="certi-modal-close-btn"
          >
            Cancel
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            id="certi-modal-print-btn"
          >
            <Printer className="w-4 h-4" />
            <span>Print Badge / Certificate</span>
          </button>
        </div>

      </div>
    </div>
  );
}
