import { 
  Database, Layout, BookOpen, Smartphone, Globe, FileSpreadsheet, 
  Layers, Check, RefreshCw, FileText, ArrowRight, ExternalLink, Shield, ShieldCheck, HelpCircle
} from 'lucide-react';

interface DeveloperSandboxProps {
  viewMode: 'simulator' | 'flutter_code';
  setViewMode: (mode: 'simulator' | 'flutter_code') => void;
  workflowTab: 'form' | 'sheets' | 'portal' | 'flutter';
  setWorkflowTab: (tab: 'form' | 'sheets' | 'portal' | 'flutter') => void;
  setWebsiteTab: (tab: any) => void;
  sheetsRecords: any[];
  googleUser: any;
  handleGoogleLogin: () => void;
  handleGoogleLogout: () => void;
  handleBypassGoogleLogin: () => void;
  spreadsheetId: string;
  handleCreateRealSheet: () => void;
  formId: string;
  formUrl: string;
  handleCreateRealForm: () => void;
  handleFirestoreSync: () => void;
}

export default function DeveloperSandbox({
  viewMode,
  setViewMode,
  workflowTab,
  setWorkflowTab,
  setWebsiteTab,
  sheetsRecords,
  googleUser,
  handleGoogleLogin,
  handleGoogleLogout,
  handleBypassGoogleLogin,
  spreadsheetId,
  handleCreateRealSheet,
  formId,
  formUrl,
  handleCreateRealForm,
  handleFirestoreSync
}: DeveloperSandboxProps) {
  const pendingCount = sheetsRecords.filter(r => r.approvalStatus === 'Pending Approval').length;

  return (
    <div className="space-y-8 animate-fade-in text-left">
      {/* Dashboard Brand Header */}
      <div className="bg-white dark:bg-gray-900 border border-orange-100 dark:border-gray-800 p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500 animate-pulse" />
            <span className="text-[10px] font-black tracking-widest text-[#F57C00] uppercase font-mono">GCP & Firebase Integration Suite</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white font-display tracking-tight">
            Developer Integration Sandbox
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-2xl leading-relaxed">
            Verify real-time workflows connecting public Google Forms, Google Sheets operational databases, secure Firebase Authentication role-based portals, and Flutter companion mobile interfaces.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <span className="text-[10px] font-mono text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-950 px-3 py-1.5 rounded-xl border border-gray-100 dark:border-gray-800">
            Sandbox Environment: <span className="font-bold text-emerald-600 dark:text-emerald-400">Online</span>
          </span>
        </div>
      </div>

      {/* Visual Pipeline Interactive Architecture Map */}
      <div className="space-y-3">
        <h2 className="text-xs font-black uppercase text-gray-400 tracking-widest block font-mono">
          Integrated Data & Event Pipeline
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
          {/* STEP 1: Google Form */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 shadow-xs relative flex flex-col justify-between transition-all hover:border-purple-200 dark:hover:border-purple-900 group">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-purple-50 dark:bg-purple-950/40 rounded-xl text-purple-600 dark:text-purple-400">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 px-2 py-0.5 rounded-full">Step 1</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">1. Google Form Intake</h3>
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 leading-normal">
                  Simulates public attendee enrollment. Custom input validation, verification fields, and instant save triggers.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <button
                onClick={() => {
                  setWebsiteTab('sandbox');
                  setWorkflowTab('form');
                }}
                className="w-full text-center py-2 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 dark:hover:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Launch Intake Form</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              {formId ? (
                <a
                  href={formUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] text-purple-600 dark:text-purple-400 font-bold hover:underline flex items-center justify-center gap-1"
                >
                  <span>Open Real Deployed Form</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="text-[9px] text-gray-400 block text-center italic">Google OAuth Sandbox Active</span>
              )}
            </div>
          </div>

          {/* STEP 2: Google Sheets */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 shadow-xs relative flex flex-col justify-between transition-all hover:border-emerald-200 dark:hover:border-emerald-900 group">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-emerald-600 dark:text-emerald-400">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">Step 2</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">2. Sheets Operational DB</h3>
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 leading-normal">
                  Serves as the back-office registry. Admin review logs, approve/reject triggers, and automated Gmail notifications.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <button
                onClick={() => {
                  setWebsiteTab('sandbox');
                  setWorkflowTab('sheets');
                }}
                className="w-full text-center py-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer relative"
              >
                <span>Open Sheets DB</span>
                <ArrowRight className="w-3.5 h-3.5" />
                {pendingCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white text-[9px] h-4 min-w-[16px] px-1 flex items-center justify-center rounded-full font-black animate-bounce shadow-xs">
                    {pendingCount}
                  </span>
                )}
              </button>
              {spreadsheetId ? (
                <a
                  href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold hover:underline flex items-center justify-center gap-1"
                >
                  <span>Open Real Google Sheet</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="text-[9px] text-gray-400 block text-center italic">Google Sheets Simulation Live</span>
              )}
            </div>
          </div>

          {/* STEP 3: Firebase Auth & Portals */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 shadow-xs relative flex flex-col justify-between transition-all hover:border-orange-200 dark:hover:border-orange-900 group">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-orange-50 dark:bg-orange-950/40 rounded-xl text-orange-600 dark:text-orange-400">
                  <Layers className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/40 px-2 py-0.5 rounded-full">Step 3</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">3. Firebase Role Portals</h3>
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 leading-normal">
                  Approved profiles are provisioned in Firestore. Displays custom role-specific desks for Admins, Staff, and Attendees.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <button
                onClick={() => {
                  setWebsiteTab('portal');
                  setWorkflowTab('portal');
                }}
                className="w-full text-center py-2 bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/40 dark:hover:bg-orange-900/40 text-orange-700 dark:text-orange-300 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Go to Secure Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <span className="text-[9px] text-gray-400 block text-center italic">Secure Firestore Rules Enabled</span>
            </div>
          </div>

          {/* STEP 4: Flutter Companion */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 shadow-xs relative flex flex-col justify-between transition-all hover:border-blue-200 dark:hover:border-blue-900 group">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/40 rounded-xl text-blue-600 dark:text-blue-400">
                  <Smartphone className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full">Step 4</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">4. Flutter Companion</h3>
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 leading-normal">
                  Synchronizes verified credentials onto contestant phones. Renders digital passes with offline-safe security indicators.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <button
                onClick={() => {
                  setWebsiteTab('sandbox');
                  setWorkflowTab('flutter');
                }}
                className="w-full text-center py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Launch Flutter Simulator</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <span className="text-[9px] text-gray-400 block text-center italic">Material 3 UI Framework Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Integration Panels & Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* PANEL A: Workspace Navigation & Explorer */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 shadow-xs space-y-5">
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Layout className="w-4 h-4 text-[#F57C00]" />
              <span>Workspace View Mode</span>
            </h3>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Toggle between the live interactive portal and the Flutter source code explorer representing equivalent native widget architectures.
            </p>
          </div>

          <div className="bg-orange-50/50 dark:bg-gray-950 p-1.5 rounded-2xl flex flex-col gap-1.5 border border-orange-100/30">
            <button
              onClick={() => setViewMode('simulator')}
              className={`flex items-center justify-between p-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                viewMode === 'simulator' 
                  ? 'bg-[#F57C00] text-white shadow-xs' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100/50 dark:hover:bg-gray-900/50'
              }`}
            >
              <div className="flex items-center gap-2">
                <Layout className="w-4 h-4" />
                <span className="text-left block">
                  Interactive Client App
                  <span className={`text-[8px] font-bold block ${viewMode === 'simulator' ? 'text-orange-100' : 'text-gray-400'}`}>
                    Live rendered mockup view
                  </span>
                </span>
              </div>
              {viewMode === 'simulator' && <Check className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setViewMode('flutter_code')}
              className={`flex items-center justify-between p-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                viewMode === 'flutter_code' 
                  ? 'bg-[#F57C00] text-white shadow-xs' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100/50 dark:hover:bg-gray-900/50'
              }`}
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span className="text-left block">
                  Flutter Code Explorer
                  <span className={`text-[8px] font-bold block ${viewMode === 'flutter_code' ? 'text-orange-100' : 'text-gray-400'}`}>
                    View Dart classes and structures
                  </span>
                </span>
              </div>
              {viewMode === 'flutter_code' && <Check className="w-4 h-4" />}
            </button>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800 pt-4.5">
            <h4 className="text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Simulated Data Status</h4>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div className="bg-gray-50 dark:bg-gray-950 p-2.5 rounded-xl border border-gray-100/60 dark:border-gray-800/60">
                <span className="text-gray-400 block">Total Records:</span>
                <span className="font-bold text-gray-700 dark:text-gray-300">{sheetsRecords.length} registered</span>
              </div>
              <div className="bg-gray-50 dark:bg-gray-950 p-2.5 rounded-xl border border-gray-100/60 dark:border-gray-800/60">
                <span className="text-gray-400 block">Awaiting Approval:</span>
                <span className={`font-bold ${pendingCount > 0 ? 'text-amber-600' : 'text-gray-600'}`}>{pendingCount} records</span>
              </div>
            </div>
          </div>
        </div>

        {/* PANEL B: Google Accounts & Deployments */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 shadow-xs space-y-5">
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#F57C00]" />
              <span>Google Account & Apps</span>
            </h3>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Authenticate via OAuth to deploy live, functional Google Sheet operations databases and Google Form intake interfaces.
            </p>
          </div>

          <div className="space-y-4">
            {/* Google Login Slot */}
            <div className="bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl border border-gray-100 dark:border-gray-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black uppercase tracking-wider text-gray-400 block">Google OAuth Credential</span>
                <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${googleUser ? 'bg-emerald-50 text-emerald-700 border border-emerald-100/50' : 'bg-gray-100 text-gray-400'}`}>
                  {googleUser ? 'Active Token' : 'Sandbox Mode'}
                </span>
              </div>

              {googleUser ? (
                <div className="space-y-2">
                  <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100/50 rounded-xl p-2.5 flex items-center justify-between">
                    <div className="truncate pr-2">
                      <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 block truncate">{googleUser.email}</span>
                      <span className="text-[8px] text-gray-400 block">Access scopes: Sheets, Forms, Gmail</span>
                    </div>
                  </div>
                  <button
                    onClick={handleGoogleLogout}
                    className="w-full py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold text-[10px] rounded-xl transition-all cursor-pointer"
                  >
                    Disconnect Google Account
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    onClick={handleGoogleLogin}
                    className="w-full py-2.5 bg-gradient-to-r from-[#F57C00] to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-black text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Connect Google Account</span>
                  </button>
                  <button
                    onClick={handleBypassGoogleLogin}
                    className="w-full py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 font-bold text-[9px] rounded-lg transition-all cursor-pointer"
                  >
                    Bypass Authentication (Local Sandbox)
                  </button>
                </div>
              )}
            </div>

            {/* Google Workspace Apps Status */}
            <div className="bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl border border-gray-100 dark:border-gray-800/80 space-y-3 text-[11px]">
              <span className="text-[9px] font-black uppercase tracking-wider text-gray-400 block">GCP Workspace Deployment</span>
              
              {!googleUser ? (
                <div className="bg-amber-50/40 border border-amber-100/50 rounded-xl p-3 text-[10px] text-amber-800 dark:text-amber-400 flex items-start gap-1.5 leading-normal">
                  <HelpCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-500" />
                  <span>Connect a real Google account to deploy live spreadsheets and public Google Forms dynamically.</span>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="space-y-1.5">
                    <span className="font-bold text-gray-500 block text-[10px]">Google Sheets Operations Database:</span>
                    {spreadsheetId ? (
                      <div className="flex items-center justify-between bg-emerald-50 text-emerald-800 p-2 rounded-xl border border-emerald-100">
                        <span className="font-mono text-[9px] truncate max-w-[150px]">ID: {spreadsheetId}</span>
                        <a 
                          href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}`} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="text-[9px] bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded-lg font-black shrink-0 transition-colors"
                        >
                          Open Sheet
                        </a>
                      </div>
                    ) : (
                      <button 
                        onClick={handleCreateRealSheet} 
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs transition-colors cursor-pointer"
                      >
                        Create Google Sheet
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <span className="font-bold text-gray-500 block text-[10px]">Google Form Intake Link:</span>
                    {formId ? (
                      <div className="flex items-center justify-between bg-purple-50 text-purple-800 p-2 rounded-xl border border-purple-100">
                        <span className="font-mono text-[9px] truncate max-w-[150px]">Form Active</span>
                        <a 
                          href={formUrl} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="text-[9px] bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded-lg font-black shrink-0 transition-colors"
                        >
                          View Form
                        </a>
                      </div>
                    ) : (
                      <button 
                        onClick={handleCreateRealForm} 
                        className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white font-black rounded-xl text-xs transition-colors cursor-pointer"
                      >
                        Deploy Google Form
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* PANEL C: Firebase Firestore Database Integration */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 shadow-xs space-y-5">
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-[#F57C00]" />
              <span>Production Firestore Sync</span>
            </h3>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Verify communication with Production Firestore collections. Instantly export active event schedules, registrations, and accounts.
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl border border-gray-100 dark:border-gray-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black uppercase tracking-wider text-gray-400 block">Firestore Connection</span>
                <span className="text-[8px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100/50">
                  Active Connection
                </span>
              </div>

              <div className="space-y-2 text-[10px] text-gray-500 dark:text-gray-400 leading-normal">
                <p>
                  The app is configured with an active Cloud Firestore connection. Press the sync button below to push any local modifications directly into the persistent server-side Firestore instance.
                </p>
                <div className="p-2 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100/30 text-emerald-800 dark:text-emerald-400 font-medium">
                  • Syncs users & role credentials<br />
                  • Syncs published events roster<br />
                  • Syncs attendee registrations
                </div>
              </div>

              <button
                onClick={handleFirestoreSync}
                className="w-full py-2.5 bg-gray-900 hover:bg-black dark:bg-orange-500 dark:hover:bg-orange-600 text-white dark:text-gray-950 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs hover:scale-[1.02] active:scale-[0.98]"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-400 dark:text-gray-950" />
                <span>Sync Active Firestore DB</span>
              </button>
            </div>

            <div className="bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl border border-gray-100 dark:border-gray-800/80 space-y-2 text-[10px] text-gray-400">
              <span className="font-bold text-gray-500 block uppercase text-[9px] tracking-wider">Security Rule Mandate</span>
              <p className="leading-relaxed">
                Role-Based Access Control (RBAC) is enforced at the database level. Non-authorized callers attempting to edit published events or other records will receive access exceptions.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
