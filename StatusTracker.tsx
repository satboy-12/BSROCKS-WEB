import React from 'react';
import { ParticipantRegistration } from '../types';
import { CheckCircle2, Circle, AlertCircle, Sparkles, ChevronRight } from 'lucide-react';

interface StatusTrackerProps {
  registration: ParticipantRegistration;
}

export default function StatusTracker({ registration }: StatusTrackerProps) {
  // Define steps with titles, state fields, and status descriptions
  const steps = [
    {
      label: 'Registration',
      desc: 'Completed & Secured',
      isCompleted: true,
      time: registration.createdAt ? new Date(registration.createdAt).toLocaleDateString() : 'Active'
    },
    {
      label: 'Gate Check-In',
      desc: registration.checkedIn ? 'Arrived on Premises' : 'Awaiting entry',
      isCompleted: !!registration.checkedIn,
      time: registration.checkedInAt ? new Date(registration.checkedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null
    },
    {
      label: 'Refreshments',
      desc: registration.foodDistributed ? 'Voucher Claimed' : 'Refreshment hold',
      isCompleted: !!registration.foodDistributed,
      time: registration.foodDistributedAt ? new Date(registration.foodDistributedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null
    },
    {
      label: 'Award Medal',
      desc: registration.medalDistributed ? 'Medal Distributed' : 'Awaiting record attempt',
      isCompleted: !!registration.medalDistributed,
      time: registration.medalDistributedAt ? new Date(registration.medalDistributedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null
    },
    {
      label: 'Certificate',
      desc: registration.certificateDistributed ? 'Issued physical copy' : 'Awaiting physical printout',
      isCompleted: !!registration.certificateDistributed,
      time: registration.certificateDistributedAt ? new Date(registration.certificateDistributedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null
    }
  ];

  // Calculate current progress rate
  const completedCount = steps.filter(s => s.isCompleted).length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  return (
    <div className="bg-gray-50/55 p-4 rounded-xl border border-gray-100/50 space-y-4" id={`status-tracker-card-${registration.id}`}>
      
      {/* Header bar with overall progress percentage */}
      <div className="flex justify-between items-center text-xs">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#F57C00] animate-pulse" />
          <span className="font-bold text-gray-800 uppercase tracking-wider text-[10px]">Real-Time Pass Milestones</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-gray-400 font-medium">Status Tracker:</span>
          <span className={`font-mono font-bold px-2 py-0.5 rounded-full text-[10px] ${progressPercent === 100 ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'}`}>
            {progressPercent}% Complete
          </span>
        </div>
      </div>

      {/* Fluid progress loader bar */}
      <div className="relative w-full h-1.5 bg-gray-200/70 rounded-full overflow-hidden">
        <div 
          className="bg-gradient-to-r from-orange-500 via-[#F57C00] to-amber-500 h-full rounded-full transition-all duration-700" 
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Stepper Grid timeline */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-1">
        {steps.map((step, idx) => {
          const isCurrent = (idx === completedCount) || (idx === steps.length - 1 && completedCount === steps.length);

          return (
            <div 
              key={step.label}
              className={`p-2.5 rounded-lg border transition-all ${
                step.isCompleted 
                  ? 'bg-white border-emerald-100 shadow-2xs' 
                  : isCurrent 
                  ? 'bg-white border-orange-200 shadow-sm ring-1 ring-orange-50/50' 
                  : 'bg-gray-100/40 border-gray-100'
              }`}
            >
              <div className="flex items-start justify-between">
                {/* Visual completion bullet icon */}
                {step.isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : isCurrent ? (
                  <span className="w-4 h-4 rounded-full border-2 border-orange-500 flex items-center justify-center shrink-0">
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-ping" />
                  </span>
                ) : (
                  <Circle className="w-4 h-4 text-gray-300 shrink-0" />
                )}

                {/* Micro Step indicator tag */}
                <span className={`font-mono text-[8px] font-bold px-1 py-0.2 rounded ${
                  step.isCompleted 
                    ? 'bg-emerald-50 text-emerald-600' 
                    : isCurrent 
                    ? 'bg-orange-50 text-orange-600 animate-pulse' 
                    : 'bg-gray-100 text-gray-400'
                }`}>
                  STEP {idx + 1}
                </span>
              </div>

              {/* Step details */}
              <div className="mt-2 text-left">
                <p className={`font-bold text-[11px] leading-tight ${step.isCompleted ? 'text-gray-800' : isCurrent ? 'text-orange-600' : 'text-gray-400'}`}>
                  {step.label}
                </p>
                <p className="text-[9px] text-gray-400 leading-normal mt-0.5 mt-1 line-clamp-2">
                  {step.desc}
                </p>
                
                {/* Trigger Timestamp */}
                {step.time && (
                  <span className="text-[8px] font-mono font-bold text-gray-500 block mt-1.5 bg-gray-50 px-1.5 py-0.5 rounded w-fit">
                    {step.time}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
