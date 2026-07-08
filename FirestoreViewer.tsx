import { useState } from 'react';
import { motion } from 'motion/react';
import { UserProfile, RecordEvent, ParticipantRegistration, IncidentReport } from '../types';
import { Database, ShieldCheck, Eye, EyeOff, Code, Layers, FileCode } from 'lucide-react';

interface FirestoreViewerProps {
  users: UserProfile[];
  events: RecordEvent[];
  registrations: ParticipantRegistration[];
  incidentReports: IncidentReport[];
}

export default function FirestoreViewer({
  users,
  events,
  registrations,
  incidentReports
}: FirestoreViewerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCollection, setActiveCollection] = useState<'users' | 'registrations' | 'incidents' | 'rules'>('users');

  return (
    <div className="fixed bottom-4 right-4 z-40" id="firestore-live-viewer-component">
      {/* Drawer trigger button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-[#212121] hover:bg-black text-white px-4 py-2.5 rounded-full flex items-center gap-2 shadow-xl border border-gray-800 cursor-pointer font-semibold text-xs font-display tracking-wide transition-all"
        id="toggle-database-drawer"
      >
        <Database className="w-4 h-4 text-[#FFC107] animate-pulse" />
        <span>{isOpen ? 'Close DB Inspector' : 'Live Firestore DB Inspector'}</span>
      </button>

      {/* Slide-out drawer content */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="absolute bottom-14 right-0 bg-white rounded-2xl w-[350px] sm:w-[480px] h-[550px] shadow-2xl border border-gray-100 flex flex-col justify-between overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gray-900 text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-amber-500" />
              <div>
                <h4 className="text-xs font-bold font-display">Cloud Firestore Simulator</h4>
                <p className="text-[9px] text-gray-400 mt-0.5">Live JSON Collections & ABAC Security Rules</p>
              </div>
            </div>
            
            <div className="flex items-center gap-1.5 text-[9px] text-emerald-400 font-bold uppercase bg-emerald-950/50 border border-emerald-900/50 px-2.5 py-0.5 rounded-full font-mono">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
              <span>SYNC LIVE</span>
            </div>
          </div>

          {/* Collection Tab Selector */}
          <div className="flex border-b border-gray-100 bg-gray-50 text-[10px] font-bold uppercase tracking-wider overflow-x-auto shrink-0">
            {[
              { id: 'users', label: 'users/{uid}' },
              { id: 'registrations', label: 'registrations/' },
              { id: 'incidents', label: 'incidents/' },
              { id: 'rules', label: 'firestore.rules', icon: ShieldCheck }
            ].map(col => (
              <button
                key={col.id}
                onClick={() => setActiveCollection(col.id as any)}
                className={`flex-1 text-center py-3.5 px-2 transition-colors cursor-pointer border-b-2 ${activeCollection === col.id ? 'border-orange-500 text-orange-600 bg-white font-bold' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                id={`db-viewer-tab-${col.id}`}
              >
                {col.label}
              </button>
            ))}
          </div>

          {/* Code Viewer Workspace */}
          <div className="flex-1 bg-gray-950 p-4 overflow-y-auto text-[10px] font-mono text-gray-300 leading-relaxed scrollbar">
            {activeCollection === 'users' && (
              <pre><code>{JSON.stringify(users, null, 2)}</code></pre>
            )}

            {activeCollection === 'registrations' && (
              <pre><code>{JSON.stringify(registrations, null, 2)}</code></pre>
            )}

            {activeCollection === 'incidents' && (
              <pre><code>{JSON.stringify(incidentReports, null, 2)}</code></pre>
            )}

            {activeCollection === 'rules' && (
              <pre className="text-gray-400 whitespace-pre-wrap leading-relaxed"><code>{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Global Safety default-deny net
    match /{document=**} {
      allow read, write: if false;
    }
    
    // Core User Profiles Collection
    match /users/{uid} {
      allow get: if isSignedIn();
      allow list: if isSignedIn() && resource.data.uid == request.auth.uid;
      
      allow create: if isSignedIn() 
        && request.auth.uid == uid 
        && isValidUserProfile(incoming())
        // Forbid self-assigning high roles on signup
        && incoming().role == 'participant';
        
      allow update: if isSignedIn() 
        && request.auth.uid == uid 
        && isValidUserProfile(incoming())
        // Immutable field guards (Pillar 12)
        && incoming().createdAt == existing().createdAt
        // Forbid privilege escalation to Admin/Staff/Academy
        && !incoming().diff(existing()).affectedKeys().hasAny(['role', 'approvedByAdmin']);
    }
    
    // Core Registrations Collection
    match /registrations/{regId} {
      allow get: if isSignedIn() && (isOwner(resource.data.userId) || isStaff() || isAdmin());
      allow list: if isSignedIn() && (
        resource.data.userId == request.auth.uid 
        || isStaff() 
        || isAdmin()
      );
      
      allow create: if isSignedIn() 
        && isOwner(incoming().userId)
        && isValidRegistration(incoming())
        && incoming().paymentStatus == 'pending'
        && exists(/databases/$(database)/documents/events/$(incoming().eventId));
        
      allow update: if isSignedIn() && (
        // Action: Self update fields (e.g. phone)
        (isOwner(existing().userId) && incoming().diff(existing()).affectedKeys().hasOnly(['phone'])) ||
        // Action: Staff checkin checklists (Pillar 4)
        (isStaff() && incoming().diff(existing()).affectedKeys().hasOnly([
          'checkedIn', 'checkedInAt', 'foodDistributed', 'foodDistributedAt',
          'medalDistributed', 'medalDistributedAt', 'certificateDistributed', 'certificateDistributedAt'
        ])) ||
        // Action: Admin full correction
        isAdmin()
      );
    }

    // Security Predicates
    function isSignedIn() { return request.auth != null; }
    function isOwner(uid) { return request.auth.uid == uid; }
    function isStaff() { return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'staff'; }
    function isAdmin() { return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'; }
    
    function isValidUserProfile(data) {
      return data.uid is string && data.uid.size() <= 128
        && data.name is string && data.name.size() <= 100
        && data.email is string && data.email.size() <= 100
        && data.role in ['participant', 'academy', 'staff', 'admin']
        && data.status in ['active', 'suspended'];
    }
    
    function isValidRegistration(data) {
      return data.id is string && data.id.size() <= 128
        && data.eventId is string && data.eventId.size() <= 128
        && data.userId is string && data.userId.size() <= 128
        && data.amount is number && data.amount >= 0;
    }
  }
}`}</code></pre>
            )}
          </div>

          {/* Footer information bar */}
          <div className="bg-gray-50 border-t border-gray-100 p-3.5 flex items-center justify-between text-[11px] text-gray-500 shrink-0">
            <span className="flex items-center gap-1.5 font-semibold text-[#F57C00]">
              <Database className="w-3.5 h-3.5 animate-pulse" />
              <span>Real-time Active State</span>
            </span>
            <span className="font-mono text-gray-400">Memory Engine v2.0.4</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}
