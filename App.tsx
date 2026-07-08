import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, RecordEvent, ParticipantRegistration, AcademyContestant, AuditLog, IncidentReport } from './types';
import { 
  INITIAL_USERS, INITIAL_EVENTS, INITIAL_REGISTRATIONS, 
  INITIAL_CONTESTANTS, INITIAL_AUDIT_LOGS, INITIAL_INCIDENT_REPORTS 
} from './data/initialData';

// Component imports
import Splash from './components/Splash';
import Login from './components/Login';
import ParticipantDashboard from './components/ParticipantDashboard';
import AcademyDashboard from './components/AcademyDashboard';
import StaffDashboard from './components/StaffDashboard';
import AdminDashboard from './components/AdminDashboard';
import FlutterExplorer from './components/FlutterExplorer';
import FlutterSimulator from './components/FlutterSimulator';
import FirestoreViewer from './components/FirestoreViewer';
import GoogleFormIntake from './components/GoogleFormIntake';
import GoogleSheetsDB from './components/GoogleSheetsDB';
import DeveloperSandbox from './components/DeveloperSandbox';
import { PublicLanding, PublicEvents, PublicVerify, PublicFAQ } from './components/PublicWebsite';
import Waves from './components/Waves';
import BRocksLogo from './components/BRocksLogo';

// Icon imports
import { 
  LogOut, Layout, BookOpen, User, ShieldCheck, Database, Award, 
  Sun, Moon, Smartphone, Globe, Mail, Link, AlertCircle, 
  FileSpreadsheet, KeyRound, Check, RefreshCw, Layers
} from 'lucide-react';

// Real integrations imports
import { 
  googleSignIn, 
  logoutUser, 
  getAccessToken, 
  setAccessToken,
  initAuth,
  syncUserProfileToFirestore,
  syncRegistrationToFirestore,
  syncEventToFirestore,
  syncIncidentToFirestore,
  fetchUsersFromFirestore,
  fetchRegistrationsFromFirestore,
  fetchEventsFromFirestore,
  fetchIncidentsFromFirestore
} from './lib/firebase';

import {
  createSpreadsheet,
  initializeSheetColumns,
  getSheetRecords,
  appendRegistrationToSheet,
  updateRecordInSheet,
  sendGmailNotification,
  createRegistrationForm,
  getFormResponses
} from './lib/googleApi';

export default function App() {
  // Splash & Authentication
  const [showSplash, setShowSplash] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  // Day & Night Mode state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('app-theme') as 'light' | 'dark') || 'light';
  });

  // Real Google Auth, Workspace & Firestore Connection State
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [spreadsheetId, setSpreadsheetId] = useState<string>(() => localStorage.getItem('google_spreadsheet_id') || '');
  const [formId, setFormId] = useState<string>(() => localStorage.getItem('google_form_id') || '');
  const [formUrl, setFormUrl] = useState<string>(() => localStorage.getItem('google_form_url') || '');
  const [isFirestoreSynced, setIsFirestoreSynced] = useState<boolean>(false);
  const [isWorkspaceConfigOpen, setIsWorkspaceConfigOpen] = useState<boolean>(false);
  const [workspaceLoading, setWorkspaceLoading] = useState<string>('');
  const [authPopupError, setAuthPopupError] = useState<string | null>(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  // Listen to Firebase Auth Google Sign In state and load token
  useEffect(() => {
    const unsubscribe = initAuth((user, token) => {
      setGoogleUser(user);
      setAccessToken(token);
    }, () => {
      setGoogleUser(null);
      setAccessToken(null);
    });
    return () => unsubscribe();
  }, []);

  // Global Simulator Database States (Mimics active Firestore collections)
  const [users, setUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [events, setEvents] = useState<RecordEvent[]>(INITIAL_EVENTS);
  const [registrations, setRegistrations] = useState<ParticipantRegistration[]>(INITIAL_REGISTRATIONS);
  const [contestants, setContestants] = useState<AcademyContestant[]>(INITIAL_CONTESTANTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [incidentReports, setIncidentReports] = useState<IncidentReport[]>(INITIAL_INCIDENT_REPORTS);

  // General App navigation ('simulator' | 'flutter_code')
  const [viewMode, setViewMode] = useState<'simulator' | 'flutter_code'>('simulator');

  // Multi-Step Registration System Workflow State
  const [workflowTab, setWorkflowTab] = useState<'form' | 'sheets' | 'portal' | 'flutter'>('portal');

  // Public All-In-One Website Tab Selection
  const [websiteTab, setWebsiteTab] = useState<'home' | 'events' | 'verify' | 'support' | 'portal' | 'sandbox'>('home');

  // Active workflow selection states
  const [selectedWorkflowRole, setSelectedWorkflowRole] = useState<'user' | 'staff' | 'admin'>('user');
  const [staffTab, setStaffTab] = useState<'scanner' | 'categories_list' | 'cert_verifier' | 'incidents' | 'profile'>('scanner');
  const [adminTab, setAdminTab] = useState<'analytics' | 'events' | 'users' | 'payments' | 'incidents' | 'logs' | 'maintenance' | 'profile' | 'sheets_db'>('analytics');

  // Synchronize active workflow selection with current logged in user role
  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'participant') {
        setSelectedWorkflowRole('user');
      } else if (currentUser.role === 'staff') {
        setSelectedWorkflowRole('staff');
      } else if (currentUser.role === 'admin') {
        setSelectedWorkflowRole('admin');
      }
    }
  }, [currentUser]);

  // Handler for Workflow Navigator Step Clicks
  const handleWorkflowStepClick = (role: 'user' | 'staff' | 'admin', action: string) => {
    // Auto-login logic for testing convenience
    if (action === 'dashboard' || action === 'scanner' || action === 'participants' || action === 'sheets') {
      if (role === 'user' && currentUser?.role !== 'participant') {
        const alice = users.find(u => u.role === 'participant') || users[0];
        setCurrentUser(alice);
        logSystemAction('AUTHENTICATION_SUCCESS', 'Auto-logged in as Participant (Alice Smith) for user workflow testing.', alice);
      } else if (role === 'staff' && currentUser?.role !== 'staff') {
        const staff1 = users.find(u => u.uid === 'user_staff_1') || users.find(u => u.role === 'staff') || users[2];
        setCurrentUser(staff1);
        logSystemAction('AUTHENTICATION_SUCCESS', 'Auto-logged in as Staff 1 (Marcus Brody) for staff workflow testing.', staff1);
      } else if (role === 'admin' && currentUser?.role !== 'admin') {
        const admin = users.find(u => u.role === 'admin') || users[users.length - 1];
        setCurrentUser(admin);
        logSystemAction('AUTHENTICATION_SUCCESS', 'Auto-logged in as Admin (BSROCKSEVENTS) for admin workflow testing.', admin);
      }
    }

    // Tab and state mapping
    if (action === 'home') {
      setWebsiteTab('home');
      setWorkflowTab('portal');
    } else if (action === 'login') {
      handleLogOut(); // Signs out so login screen is visible
      setWebsiteTab('portal');
      setWorkflowTab('portal');
    } else if (action === 'form') {
      setWorkflowTab('form');
    } else if (action === 'dashboard') {
      setWebsiteTab('portal');
      setWorkflowTab('portal');
      if (role === 'staff') setStaffTab('profile');
      if (role === 'admin') setAdminTab('analytics');
    } else if (action === 'events') {
      setWebsiteTab('events');
      setWorkflowTab('portal');
    } else if (action === 'verify') {
      setWebsiteTab('verify');
      setWorkflowTab('portal');
    } else if (action === 'support') {
      setWebsiteTab('support');
      setWorkflowTab('portal');
    } else if (action === 'scanner') {
      setWebsiteTab('portal');
      setWorkflowTab('portal');
      setStaffTab('scanner');
    } else if (action === 'participants') {
      setWebsiteTab('portal');
      setWorkflowTab('portal');
      setStaffTab('categories_list');
    } else if (action === 'sheets') {
      setWebsiteTab('portal');
      setWorkflowTab('portal');
      setAdminTab('sheets_db');
    }
  };

  // Controls visibility of the floating Developer sandbox panel
  const [showDevPanel, setShowDevPanel] = useState<boolean>(false);

  // Pre-seeded Google Sheets database records simulation
  const [sheetsRecords, setSheetsRecords] = useState<any[]>(() => [
    {
      registrationId: 'BS_REG_2026_88319',
      registrationDate: '2026-06-28',
      registrationTime: '11:23:45 AM',
      approvalStatus: 'Pending Approval',
      paymentStatus: 'paid',
      qrStatus: 'Pending Sync',
      certificateStatus: 'Awaiting Run',
      participantType: 'Individual',
      eventName: 'Fastest Guitar Shredding (16th notes at 250 BPM)',
      category: 'Instrumental Speed',
      subCategory: 'Guitar Shredding',
      fullName: 'John Doe',
      guardianName: 'Richard Doe',
      dateOfBirth: '2001-05-15',
      age: 25,
      gender: 'Male',
      mobileNumber: '+91 98765 43210',
      whatsapp: '+91 98765 43210',
      email: 'johndoe@gmail.com',
      country: 'India',
      state: 'Karnataka',
      district: 'Bengaluru',
      city: 'Whitefield',
      address: '123, Lotus Layout',
      pinCode: '560066',
      academyName: 'None',
      coachName: 'None',
      emergencyContact: 'Richard Doe',
      emergencyPhone: '+91 98765 43211',
      medicalNotes: 'No critical history reported',
      documentVerification: 'Uploaded - Pending Review',
      termsAccepted: 'Yes',
      firebaseUid: '',
      assignedSlot: 'Not Assigned',
      attendanceStatus: 'Absent',
      certificateNumber: '',
      remarks: 'Awaiting admin sheet verification'
    },
    {
      registrationId: 'BS_REG_2026_14820',
      registrationDate: '2026-06-27',
      registrationTime: '02:15:30 PM',
      approvalStatus: 'Approved',
      paymentStatus: 'paid',
      qrStatus: 'Synced',
      certificateStatus: 'Generated',
      participantType: 'Individual',
      eventName: 'Most Single Stroke Drum Rolls in 60 Seconds',
      category: 'Percussion Speed',
      subCategory: 'Drum Rolling',
      fullName: 'Alice Smith',
      guardianName: 'George Smith',
      dateOfBirth: '2005-09-20',
      age: 20,
      gender: 'Female',
      mobileNumber: '+1 (555) 019-2834',
      whatsapp: '+1 (555) 019-2834',
      email: 'alice@bsrock.com',
      country: 'India',
      state: 'Tamil Nadu',
      district: 'Chennai',
      city: 'Adyar',
      address: '456, Marine Drive',
      pinCode: '600020',
      academyName: 'None',
      coachName: 'None',
      emergencyContact: 'George Smith',
      emergencyPhone: '+1 (555) 019-2835',
      medicalNotes: 'No critical history reported',
      documentVerification: 'Verified - Valid ID',
      termsAccepted: 'Yes',
      firebaseUid: 'user_participant',
      assignedSlot: 'Stage B - Slot 102',
      attendanceStatus: 'Absent',
      certificateNumber: '',
      remarks: 'Direct portal bypass sync'
    }
  ]);

  // Real Workspace Integration Handlers
  const handleGoogleLogin = async () => {
    setWorkspaceLoading('Signing in...');
    setAuthPopupError(null);
    try {
      const res = await googleSignIn();
      if (res) {
        setGoogleUser(res.user);
        setAccessToken(res.accessToken);
        logSystemAction('GOOGLE_AUTH_LOGIN', `Google account ${res.user.email} signed in and workspace permissions loaded.`);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/popup-blocked' || err.message?.includes('popup-blocked') || err.code === 'auth/popup-closed-by-user' || err.message?.includes('popup-closed-by-user')) {
        setAuthPopupError(err.code || 'popup-blocked');
      } else {
        alert('Google Sign-In failed: ' + err.message);
      }
    } finally {
      setWorkspaceLoading('');
    }
  };

  const handleBypassGoogleLogin = () => {
    const mockUser = {
      uid: 'simulated_workspace_user_123',
      email: 'sathyasaijs0@gmail.com',
      displayName: 'Sathya Sai',
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'
    };
    const mockToken = 'mock-google-workspace-access-token-sandbox-123';
    setGoogleUser(mockUser);
    setAccessToken(mockToken);
    setAuthPopupError(null);
    logSystemAction('GOOGLE_AUTH_LOGIN', `Simulated Google account ${mockUser.email} connected via Sandbox bypass.`);
  };

  const handleGoogleLogout = async () => {
    try {
      await logoutUser();
      setGoogleUser(null);
      setAccessToken(null);
      logSystemAction('GOOGLE_AUTH_LOGOUT', `Google integration session closed.`);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleCreateRealSheet = async () => {
    if (!accessToken) return;
    setWorkspaceLoading('Creating Google Sheet...');
    try {
      const sheetId = await createSpreadsheet(accessToken, 'BS ROCK CONNECT MASTER');
      await initializeSheetColumns(accessToken, sheetId);
      setSpreadsheetId(sheetId);
      localStorage.setItem('google_spreadsheet_id', sheetId);
      logSystemAction('GOOGLE_SHEETS_CREATED', `Created a real Google Sheet: "BS ROCK CONNECT MASTER" (ID: ${sheetId})`);
      
      // Sync current records into the real Google Sheet
      for (const record of sheetsRecords) {
        await appendRegistrationToSheet(accessToken, sheetId, record);
      }
      alert('Spreadsheet created and initialized in your Google Drive! Pre-seeded rows synchronized successfully.');
    } catch (err: any) {
      console.error(err);
      alert('Failed to create sheet: ' + err.message);
    } finally {
      setWorkspaceLoading('');
    }
  };

  const handleLinkRealSheet = async (id: string) => {
    if (!accessToken || !id) return;
    setWorkspaceLoading('Linking Google Sheet...');
    try {
      const records = await getSheetRecords(accessToken, id);
      setSpreadsheetId(id);
      localStorage.setItem('google_spreadsheet_id', id);
      if (records.length > 0) {
        setSheetsRecords(records);
      }
      logSystemAction('GOOGLE_SHEETS_LINKED', `Linked real Google Sheet with ID: ${id}`);
      alert(`Google Sheet linked successfully! Loaded ${records.length} rows.`);
    } catch (err: any) {
      console.error(err);
      alert('Failed to link sheet: ' + err.message);
    } finally {
      setWorkspaceLoading('');
    }
  };

  const handleRefreshSheetData = async () => {
    if (!accessToken || !spreadsheetId) return;
    setWorkspaceLoading('Refreshing Sheet...');
    try {
      const records = await getSheetRecords(accessToken, spreadsheetId);
      if (records.length > 0) {
        setSheetsRecords(records);
        logSystemAction('GOOGLE_SHEETS_REFRESH', `Synchronized ${records.length} records from real Google Sheet DB.`);
        alert(`Refreshed! Loaded ${records.length} records from the Google Sheet.`);
      } else {
        alert('Sheet is empty or no valid rows found (besides header).');
      }
    } catch (err: any) {
      console.error(err);
      alert('Failed to refresh sheet: ' + err.message);
    } finally {
      setWorkspaceLoading('');
    }
  };

  const handleCreateRealForm = async () => {
    if (!accessToken) return;
    setWorkspaceLoading('Creating Google Form...');
    try {
      const formInfo = await createRegistrationForm(accessToken, 'BS ROCK Connect Intake Form');
      setFormId(formInfo.formId);
      setFormUrl(formInfo.responderUri);
      localStorage.setItem('google_form_id', formInfo.formId);
      localStorage.setItem('google_form_url', formInfo.responderUri);
      logSystemAction('GOOGLE_FORMS_DEPLOYED', `Deployed a real Google Form: "BS ROCK Connect Intake Form" (ID: ${formInfo.formId})`);
      alert(`Google Form deployed successfully!\nYou can share and collect responses at:\n\n${formInfo.responderUri}`);
    } catch (err: any) {
      console.error(err);
      alert('Failed to deploy form: ' + err.message);
    } finally {
      setWorkspaceLoading('');
    }
  };

  const handleFetchFormResponses = async () => {
    if (!accessToken || !formId) return;
    setWorkspaceLoading('Fetching Form Responses...');
    try {
      const responses = await getFormResponses(accessToken, formId);
      logSystemAction('GOOGLE_FORMS_FETCH', `Fetched ${responses.length} responses from Google Forms API.`);
      alert(`Fetched ${responses.length} raw responses from the Google Forms API.`);
    } catch (err: any) {
      console.error(err);
      alert('Failed to fetch form responses: ' + err.message);
    } finally {
      setWorkspaceLoading('');
    }
  };

  const handleFirestoreSync = async () => {
    setWorkspaceLoading('Syncing Firestore DB...');
    try {
      // Sync users
      for (const u of users) {
        await syncUserProfileToFirestore(u.uid, u);
      }
      // Sync events
      for (const e of events) {
        await syncEventToFirestore(e.id, e);
      }
      // Sync registrations
      for (const r of registrations) {
        await syncRegistrationToFirestore(r.id, r);
      }
      // Sync incidents
      for (const i of incidentReports) {
        await syncIncidentToFirestore(i.id, i);
      }
      setIsFirestoreSynced(true);
      logSystemAction('FIRESTORE_FULL_SYNC', `Durable Cloud Firestore Database successfully synchronized across all collections.`);
      alert('All users, events, registrations, and incident reports successfully synchronized to Cloud Firestore!');
    } catch (err: any) {
      console.error(err);
      alert('Firestore synchronization failed. Check if security rules are deployed.');
    } finally {
      setWorkspaceLoading('');
    }
  };

  // Integrated sync action: Approve and Synchronize to Firebase Simulator State & Real Google Workspace
  const handleApproveRecord = (registrationId: string, customSlot: string) => {
    setSheetsRecords(prev => prev.map(rec => {
      if (rec.registrationId === registrationId) {
        // Create matching user account in Firestore simulation state if not exists
        const userEmail = rec.email;
        const existingUser = users.find(u => u.email.toLowerCase() === userEmail.toLowerCase());
        let newUid = existingUser?.uid || `social_${Math.random().toString(36).substr(2, 9)}`;

        const newUser: UserProfile = existingUser || {
          uid: newUid,
          name: rec.fullName,
          email: rec.email,
          phone: rec.mobileNumber,
          role: 'participant',
          status: 'active',
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString()
        };

        if (!existingUser) {
          setUsers(prevUsers => [...prevUsers, newUser]);
          syncUserProfileToFirestore(newUid, newUser).catch(console.error);
        }

        // Create matching participant registration in Firebase simulator state!
        const eventMatch = events.find(e => e.title.toLowerCase().includes(rec.eventName.toLowerCase())) || events[0];
        
        const newReg: ParticipantRegistration = {
          id: `reg_${String(Math.floor(Math.random() * 89999 + 10000))}`,
          eventId: eventMatch.id,
          eventTitle: eventMatch.title,
          userId: newUid,
          userName: rec.fullName,
          userEmail: rec.email,
          phone: rec.mobileNumber,
          roleType: 'individual',
          paymentStatus: 'paid',
          amount: eventMatch.fee,
          paymentMethod: 'Google Sheets Live Sync',
          qrCodeUrl: `bsrock_qr_reg_${Math.random().toString(36).substr(2, 6)}`,
          checkedIn: false,
          foodDistributed: false,
          medalDistributed: false,
          certificateDistributed: false,
          createdAt: new Date().toISOString(),
          assignedSlot: customSlot
        };

        setRegistrations(prevReg => {
          const exists = prevReg.some(r => r.userEmail === rec.email && r.eventId === eventMatch.id);
          if (exists) return prevReg;
          return [...prevReg, newReg];
        });

        // Sync registration to real Firestore
        syncRegistrationToFirestore(newReg.id, newReg).catch(console.error);

        // Increment event registration slot
        setEvents(prevEvents => prevEvents.map(e => e.id === eventMatch.id ? { ...e, registeredCount: e.registeredCount + 1 } : e));

        logSystemAction('SHEETS_RECORD_APPROVED', `Admin approved ${rec.fullName} on Sheets. Synced credentials & Pass ${newReg.id} directly to Live Firestore Collections!`);

        // Real Google Sheets Update & Gmail send if spreadsheetId and token are active
        if (spreadsheetId && accessToken) {
          updateRecordInSheet(accessToken, spreadsheetId, registrationId, {
            approvalStatus: 'Approved',
            assignedSlot: customSlot,
            remarks: 'Approved by admin via portal'
          }).then(() => {
            logSystemAction('REAL_SHEETS_SYNC', `Successfully synchronized approved status to Google Spreadsheet row: ${registrationId}`);
          }).catch(err => {
            console.error('Real spreadsheet update failed:', err);
          });

          // Send real email via Gmail API
          const subject = `Congratulations! Your BS ROCK Event Registration is Approved!`;
          const emailBody = `
            <div style="font-family: sans-serif; padding: 25px; color: #222; background-color: #FAFAFA; border-radius: 12px; border: 1px solid #EAEAEA; max-width: 600px; margin: auto;">
              <h2 style="color: #F57C00; border-bottom: 2px solid #FFE0B2; padding-bottom: 12px;">BS ROCK CONNECT</h2>
              <p>Dear <strong>${rec.fullName}</strong>,</p>
              <p>We are thrilled to inform you that your registration for the <strong>${rec.eventName}</strong> has been <strong>APPROVED</strong>!</p>
              <div style="background-color: #FFF8F1; padding: 18px; border-radius: 10px; border-left: 5px solid #F57C00; margin: 20px 0;">
                <p style="margin: 5px 0;"><strong>Registration ID:</strong> ${registrationId}</p>
                <p style="margin: 5px 0;"><strong>Assigned Slot:</strong> ${customSlot}</p>
                <p style="margin: 5px 0;"><strong>Venue Status:</strong> Stage Access Confirmed</p>
              </div>
              <p>Your digital participant pass is now active on your profile. Please keep your QR code ready for check-in at the gate on your phone.</p>
              <br/>
              <p style="color: #666; font-size: 11px;">Best regards,<br/><strong>Sathya Sai</strong><br/>Master Coordinator, BS ROCK Connect</p>
            </div>
          `;
          sendGmailNotification(accessToken, rec.email, subject, emailBody).then(() => {
            logSystemAction('GMAIL_SENT', `Sent real event approval email to participant: ${rec.email}`);
          }).catch(err => {
            console.error('Gmail send failed:', err);
          });
        }

        return {
          ...rec,
          approvalStatus: 'Approved',
          qrStatus: 'Synced',
          certificateStatus: 'Awaiting Run',
          assignedSlot: customSlot,
          firebaseUid: newUid
        };
      }
      return rec;
    }));
  };

  const handleRejectRecord = (registrationId: string, remarks: string) => {
    setSheetsRecords(prev => prev.map(rec => {
      if (rec.registrationId === registrationId) {
        logSystemAction('SHEETS_RECORD_REJECTED', `Admin rejected registration ${registrationId} on Sheets. Remarks: ${remarks}`);

        // Real Google Sheets Update & Gmail send if spreadsheetId and token are active
        if (spreadsheetId && accessToken) {
          updateRecordInSheet(accessToken, spreadsheetId, registrationId, {
            approvalStatus: 'Rejected',
            remarks: remarks
          }).then(() => {
            logSystemAction('REAL_SHEETS_SYNC', `Successfully synced rejection status to Google Spreadsheet row: ${registrationId}`);
          }).catch(err => {
            console.error('Real spreadsheet update failed:', err);
          });

          // Send real rejection email via Gmail API
          const subject = `Update on your BS ROCK Event Registration`;
          const emailBody = `
            <div style="font-family: sans-serif; padding: 25px; color: #222; background-color: #FAFAFA; border-radius: 12px; border: 1px solid #EAEAEA; max-width: 600px; margin: auto;">
              <h2 style="color: #EF4444; border-bottom: 2px solid #FEE2E2; padding-bottom: 12px;">BS ROCK CONNECT</h2>
              <p>Dear <strong>${rec.fullName}</strong>,</p>
              <p>Thank you for submitting your application for the event session.</p>
              <p>After reviewing your documents, your registration status has been set to <strong>Rejected</strong> for the following reason:</p>
              <p style="background-color: #FEE2E2; padding: 15px; border-radius: 10px; color: #991B1B; font-weight: bold; border-left: 5px solid #EF4444; margin: 15px 0;">
                ${remarks}
              </p>
              <p>Please log in to your portal to re-upload clear government documents or contact the coordinator for clarifications.</p>
              <br/>
              <p style="color: #666; font-size: 11px;">Best regards,<br/><strong>Sathya Sai</strong><br/>Master Coordinator, BS ROCK Connect</p>
            </div>
          `;
          sendGmailNotification(accessToken, rec.email, subject, emailBody).then(() => {
            logSystemAction('GMAIL_SENT', `Sent real event rejection notification to participant: ${rec.email}`);
          }).catch(err => {
            console.error('Gmail send failed:', err);
          });
        }

        return {
          ...rec,
          approvalStatus: 'Rejected',
          remarks
        };
      }
      return rec;
    }));
  };

  const handleFormSubmitToSheets = (newRecord: any) => {
    setSheetsRecords(prev => [newRecord, ...prev]);
    logSystemAction('GOOGLE_FORM_INTAKE', `New public response appended to Google Sheets row. ID: ${newRecord.registrationId}`);

    // If real spreadsheet is linked, append row in real-time
    if (spreadsheetId && accessToken) {
      appendRegistrationToSheet(accessToken, spreadsheetId, newRecord).then(() => {
        logSystemAction('REAL_SHEETS_SYNC', `Successfully appended new form registration directly to real Google Spreadsheet (ID: ${newRecord.registrationId})`);
      }).catch(err => {
        console.error('Real Google Sheet append failed:', err);
      });
    }
  };

  // Helper: Append to chronological audit logs
  const logSystemAction = (actionName: string, details: string, profile: UserProfile | null = currentUser) => {
    const newLog: AuditLog = {
      id: `log_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      userId: profile?.uid || 'guest_client',
      userName: profile?.name || 'Guest / Visitor',
      userRole: profile?.role || 'participant',
      action: actionName,
      details,
      ipAddress: '192.168.1.1' + Math.floor(Math.random() * 90 + 10)
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // State Trigger: Add custom registered user (sign-up flow)
  const addNewUser = (newUser: UserProfile) => {
    setUsers((prev) => [...prev, newUser]);
    logSystemAction('USER_SIGNUP', `Registered new role account for email ${newUser.email}`, newUser);
  };

  // State Trigger: Participant logs in
  const handleLoginSuccess = (userProfile: UserProfile) => {
    setCurrentUser(userProfile);
    logSystemAction('AUTHENTICATION_SUCCESS', `User signed in successfully via Firebase Auth popup.`, userProfile);
  };

  // State Trigger: Participant logs out
  const handleLogOut = () => {
    if (currentUser) {
      logSystemAction('AUTHENTICATION_LOGOUT', `User terminated session correctly.`, currentUser);
    }
    setCurrentUser(null);
  };

  // State Trigger: Register for record attempt (individual)
  const addRegistration = (eventId: string, amount: number, paymentMethod: string) => {
    if (!currentUser) return;

    const event = events.find(e => e.id === eventId);
    if (!event) return;

    const newReg: ParticipantRegistration = {
      id: `reg_${String(Math.floor(Math.random() * 89999 + 10000))}`,
      eventId,
      eventTitle: event.title,
      userId: currentUser.uid,
      userName: currentUser.name,
      userEmail: currentUser.email,
      phone: currentUser.phone,
      roleType: 'individual',
      paymentStatus: 'paid', // Automatically cleared upon simulator checkout success
      amount,
      paymentMethod,
      qrCodeUrl: `bsrock_qr_reg_${Math.random().toString(36).substr(2, 6)}`,
      checkedIn: false,
      foodDistributed: false,
      medalDistributed: false,
      certificateDistributed: false,
      createdAt: new Date().toISOString()
    };

    setRegistrations((prev) => [...prev, newReg]);
    
    // Increment event registration slot
    setEvents((prev) => prev.map(e => e.id === eventId ? { ...e, registeredCount: e.registeredCount + 1 } : e));
    
    logSystemAction('REGISTRATION_CREATE', `Registered individually for event ${event.title} (Pass: ${newReg.id})`);
  };

  // State Trigger: Academy adds contestant
  const addContestant = (contestantDetails: Omit<AcademyContestant, 'id' | 'academyId'>) => {
    if (!currentUser) return;
    const newContestant: AcademyContestant = {
      ...contestantDetails,
      id: `cont_${Math.random().toString(36).substr(2, 9)}`,
      academyId: currentUser.uid
    };
    setContestants((prev) => [...prev, newContestant]);
    logSystemAction('ACADEMY_CONTESTANT_ADD', `Added contestant cadet ${newContestant.name} to Firestore academy profile.`);
  };

  // State Trigger: Academy bulk-loads contestant roster (CSV upload simulator)
  const bulkAddContestants = (contestantsList: Omit<AcademyContestant, 'id' | 'academyId'>[]) => {
    if (!currentUser) return;
    const newRoster = contestantsList.map(item => ({
      ...item,
      id: `cont_${Math.random().toString(36).substr(2, 9)}`,
      academyId: currentUser.uid
    }));
    setContestants((prev) => [...prev, ...newRoster]);
    logSystemAction('ACADEMY_BULK_CSV_IMPORT', `Batch-imported ${newRoster.length} contestant profiles from CSV file.`);
  };

  // State Trigger: Academy registers a cadet contestant for a record attempt
  const registerContestantToEvent = (contestantId: string, eventId: string) => {
    if (!currentUser) return;
    const cadet = contestants.find(c => c.id === contestantId);
    const event = events.find(e => e.id === eventId);
    if (!cadet || !event) return;

    // Check if already registered
    const exists = registrations.some(r => r.userId === contestantId && r.eventId === eventId);
    if (exists) return;

    const newReg: ParticipantRegistration = {
      id: `reg_academy_${String(Math.floor(Math.random() * 89999 + 10000))}`,
      eventId,
      eventTitle: event.title,
      userId: contestantId,
      userName: cadet.name,
      userEmail: cadet.email,
      phone: cadet.phone,
      roleType: 'academy_contestant',
      academyId: currentUser.uid,
      academyName: currentUser.academyName || currentUser.name,
      paymentStatus: 'pending', // Pending payment until academy bulk checkout clears dues
      amount: event.fee,
      qrCodeUrl: `bsrock_qr_reg_academy_${Math.random().toString(36).substr(2, 6)}`,
      checkedIn: false,
      foodDistributed: false,
      medalDistributed: false,
      certificateDistributed: false,
      createdAt: new Date().toISOString()
    };

    setRegistrations((prev) => [...prev, newReg]);

    // Update local contestants array to track target events
    setContestants(prev => prev.map(c => c.id === contestantId ? { ...c, registeredEvents: [...c.registeredEvents, eventId] } : c));
    
    // Increment slots filled
    setEvents(prev => prev.map(e => e.id === eventId ? { ...e, registeredCount: e.registeredCount + 1 } : e));

    logSystemAction('ACADEMY_CADET_REGISTER', `Enrolled cadet "${cadet.name}" into record attempt "${event.title}" (Pass: ${newReg.id})`);
  };

  // State Trigger: Academy clears bulk dues
  const payAcademyDues = (contestantIds: string[]) => {
    if (!currentUser) return;
    
    setRegistrations(prev => prev.map(r => {
      if (r.academyId === currentUser.uid && r.paymentStatus === 'pending') {
        return {
          ...r,
          paymentStatus: 'paid',
          paymentMethod: 'Academy Bulk Transfer'
        };
      }
      return r;
    }));

    logSystemAction('ACADEMY_BILLING_CLEARED', `Bulk clearing billing dues of $${registrations.filter(r => r.academyId === currentUser.uid && r.paymentStatus === 'pending').reduce((sum, r) => sum + r.amount, 0)}.00 via Bank Wire.`);
  };

  // State Trigger: Participant check-in (Staff action)
  const markCheckedIn = (regId: string) => {
    setRegistrations(prev => prev.map(r => r.id === regId ? { ...r, checkedIn: true, checkedInAt: new Date().toISOString() } : r));
    const reg = registrations.find(r => r.id === regId);
    logSystemAction('STAFF_GATE_CHECKIN', `Marked attendance/checked-in participant "${reg?.userName}" at gate (Pass ID: ${regId})`);
  };

  // State Trigger: Refreshment claimed (Staff action)
  const distributeFood = (regId: string) => {
    setRegistrations(prev => prev.map(r => r.id === regId ? { ...r, foodDistributed: true, foodDistributedAt: new Date().toISOString() } : r));
    const reg = registrations.find(r => r.id === regId);
    logSystemAction('STAFF_FOOD_HANDOVER', `Marked food ticket distributed for participant "${reg?.userName}"`);
  };

  // State Trigger: Award physical medal (Staff action)
  const distributeMedal = (regId: string) => {
    setRegistrations(prev => prev.map(r => r.id === regId ? { ...r, medalDistributed: true, medalDistributedAt: new Date().toISOString() } : r));
    const reg = registrations.find(r => r.id === regId);
    logSystemAction('STAFF_MEDAL_AWARD', `Officially awarded record medal to participant "${reg?.userName}"`);
  };

  // State Trigger: Handover certificate (Staff action)
  const distributeCertificate = (regId: string) => {
    const certNumber = `CERT-BS-2026-${String(Math.floor(Math.random() * 89999 + 10000))}`;
    setRegistrations(prev => prev.map(r => r.id === regId ? { 
      ...r, 
      certificateDistributed: true, 
      certificateDistributedAt: new Date().toISOString(),
      certificateId: certNumber
    } : r));
    const reg = registrations.find(r => r.id === regId);
    logSystemAction('STAFF_CERTIFICATE_ISSUANCE', `Handed over physical record certificate ${certNumber} to participant "${reg?.userName}"`);
  };

  // State Trigger: Log Incident report (Staff action)
  const addIncidentReport = (reportDetails: Omit<IncidentReport, 'id' | 'timestamp'>) => {
    const newReport: IncidentReport = {
      ...reportDetails,
      id: `inc_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString()
    };
    setIncidentReports(prev => [newReport, ...prev]);
    logSystemAction('INCIDENT_FILED', `Staff reported conflict type "${newReport.issueType}" on participant "${newReport.participantName}"`);
  };

  // State Trigger: Add record event (Admin action)
  const addEvent = (eventDetails: Omit<RecordEvent, 'id' | 'registeredCount'>) => {
    const newEvent: RecordEvent = {
      ...eventDetails,
      id: `evt_${Math.random().toString(36).substr(2, 9)}`,
      registeredCount: 0
    };
    setEvents(prev => [...prev, newEvent]);
    logSystemAction('ADMIN_EVENT_CREATE', `Created new World Record attempt event: ${newEvent.title}`);
  };

  // State Trigger: Delete record event (Admin action)
  const deleteEvent = (eventId: string) => {
    const match = events.find(e => e.id === eventId);
    setEvents(prev => prev.filter(e => e.id !== eventId));
    logSystemAction('ADMIN_EVENT_DELETE', `Deleted World Record attempt event: ${match?.title}`);
  };

  // State Trigger: Toggle participant suspension status (Admin action)
  const toggleUserStatus = (uid: string) => {
    setUsers(prev => prev.map(u => {
      if (u.uid === uid) {
        const nextStatus = u.status === 'active' ? 'suspended' : 'active';
        return { ...u, status: nextStatus };
      }
      return u;
    }));

    const profile = users.find(u => u.uid === uid);
    if (profile) {
      logSystemAction('ADMIN_USER_STATUS_TOGGLE', `Toggled roster status of ${profile.name} to: ${profile.status === 'active' ? 'suspended' : 'active'}`);
      
      // Force log-out if the suspended user is current session
      if (profile.uid === currentUser?.uid && profile.status === 'active') {
        setCurrentUser(null);
      }
    }
  };

  // State Trigger: Approve pending staff/academy profiles (Admin action)
  const approveStaff = (uid: string) => {
    setUsers(prev => prev.map(u => u.uid === uid ? { ...u, approvedByAdmin: true } : u));
    const profile = users.find(u => u.uid === uid);
    logSystemAction('ADMIN_PROFILE_APPROVE', `Approved pending profile authorization for ${profile?.name} (${profile?.role.toUpperCase()})`);
  };

  // State Trigger: Assign duty checkpoint to staff (Admin action)
  const assignStaffDuty = (uid: string, eventId: string) => {
    setUsers(prev => prev.map(u => u.uid === uid ? { ...u, assignedEventId: eventId } : u));
    const targetStaff = users.find(u => u.uid === uid);
    const targetEvent = events.find(e => e.id === eventId);
    logSystemAction('ADMIN_STAFF_DISPATCH', `Dispatched staff officer "${targetStaff?.name}" to monitor checkpoint: "${targetEvent?.title}"`);
  };

  // State Trigger: Refund customer registration payment (Admin action)
  const triggerRefund = (regId: string) => {
    setRegistrations(prev => prev.map(r => r.id === regId ? { ...r, paymentStatus: 'refunded' } : r));
    const reg = registrations.find(r => r.id === regId);
    if (reg) {
      // Decrement event slot count
      setEvents(prev => prev.map(e => e.id === reg.eventId ? { ...e, registeredCount: Math.max(0, e.registeredCount - 1) } : e));
    }
    logSystemAction('ADMIN_PAYMENT_REFUND', `Issued secure stripe chargeback/refund to participant "${reg?.userName}" for registration ${regId}`);
  };

  // State Trigger: Mark Incident as resolved (Admin action)
  const resolveIncident = (incId: string) => {
    setIncidentReports(prev => prev.map(r => r.id === incId ? { ...r, status: 'resolved' } : r));
    const inc = incidentReports.find(i => i.id === incId);
    logSystemAction('ADMIN_INCIDENT_RESOLVE', `Marked venue incident report resolved: ${inc?.participantName} (${inc?.issueType})`);
  };

  // State Trigger: Disaster recovery - manual backup snapshot
  const triggerDatabaseBackup = () => {
    logSystemAction('SYSTEM_BACKUP', 'Manual cold-snapshot database backup successfully performed by system admin.');
  };

  // State Trigger: Reset environment database variables
  const triggerDatabaseRestore = () => {
    setUsers(INITIAL_USERS);
    setEvents(INITIAL_EVENTS);
    setRegistrations(INITIAL_REGISTRATIONS);
    setContestants(INITIAL_CONTESTANTS);
    setIncidentReports(INITIAL_INCIDENT_REPORTS);
    
    const restoreLog: AuditLog = {
      id: 'log_restore',
      timestamp: new Date().toISOString(),
      userId: 'system_core',
      userName: 'Sathya Sai (Master Admin)',
      userRole: 'admin',
      action: 'SYSTEM_RESTORE',
      details: 'Entire database collections rolled back to pristine pre-seeded state constants.',
      ipAddress: '127.0.0.1'
    };
    setAuditLogs([restoreLog, ...INITIAL_AUDIT_LOGS]);
  };

  const updateProfile = (updatedProfile: UserProfile) => {
    setUsers(prev => prev.map(u => u.uid === updatedProfile.uid ? updatedProfile : u));
    setCurrentUser(updatedProfile);
    logSystemAction('USER_PROFILE_UPDATE', `Updated user profile attributes on Firestore.`);
  };

  const updateRegistrationStatus = (
    regId: string, 
    statusField: 'paymentStatus' | 'checkedIn' | 'foodDistributed' | 'medalDistributed' | 'certificateDistributed', 
    newValue: any
  ) => {
    setRegistrations(prev => prev.map(r => {
      if (r.id === regId) {
        const updated = { ...r, [statusField]: newValue };
        if (statusField === 'checkedIn' && newValue === true) {
          updated.checkedInAt = new Date().toISOString();
        }
        if (statusField === 'foodDistributed' && newValue === true) {
          updated.foodDistributedAt = new Date().toISOString();
        }
        if (statusField === 'medalDistributed' && newValue === true) {
          updated.medalDistributedAt = new Date().toISOString();
        }
        if (statusField === 'certificateDistributed' && newValue === true) {
          updated.certificateDistributedAt = new Date().toISOString();
          updated.certificateId = r.certificateId || `CERT-BS-2026-${String(Math.floor(Math.random() * 89999 + 10000))}`;
        }
        return updated;
      }
      return r;
    }));
    logSystemAction('REGISTRATION_STAGE_UPDATE', `Updated Pass ${regId} attribute "${statusField}" to: ${newValue}`);
  };

  const renderFirebasePortal = () => {
    return (
      <div className="space-y-6">
        {!currentUser ? (
          // Authentication Entry
          <Login 
            onLoginSuccess={handleLoginSuccess} 
            usersList={users} 
            addNewUser={addNewUser} 
          />
        ) : isPendingApproval ? (
          // Safe Check: Prevent pending staff/academy from accessing dashboards before admin clearance
          <div className="max-w-md mx-auto bg-white p-8 rounded-2xl border border-amber-200 shadow-xl text-center space-y-4">
            <ShieldCheck className="w-12 h-12 text-amber-500 mx-auto animate-pulse" />
            <h2 className="text-lg font-bold text-gray-900 font-display">Awaiting Administrative Clearance</h2>
            <p className="text-xs text-gray-500 leading-relaxed">
              Hello, <strong>{currentUser.name}</strong>. Your account registration as an authorized <strong>{currentUser.role.toUpperCase()}</strong> has been submitted to the Firestore.
            </p>
            <p className="text-xs text-gray-400 bg-amber-50 border border-amber-100/50 p-3 rounded-xl italic">
              "Please sign in with the Admin Preset account above to approve your pending profile."
            </p>
            <button
              onClick={handleLogOut}
              className="w-full bg-[#F57C00] hover:bg-orange-600 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-colors"
            >
              Return to Login Screen
            </button>
          </div>
        ) : (
          // Authorized Portals matching corresponding RBAC roles automatically
          <div className="animate-fade-in">
            {currentUser.role === 'participant' && (
              <ParticipantDashboard
                user={currentUser}
                events={events}
                registrations={registrations}
                sheetsRecords={sheetsRecords}
                onFormSubmit={handleFormSubmitToSheets}
                addRegistration={addRegistration}
                updateProfile={updateProfile}
                updateRegistrationStatus={updateRegistrationStatus}
              />
            )}

            {currentUser.role === 'academy' && (
              <AcademyDashboard
                user={currentUser}
                events={events}
                registrations={registrations}
                contestants={contestants}
                addContestant={addContestant}
                bulkAddContestants={bulkAddContestants}
                registerContestantToEvent={registerContestantToEvent}
                payAcademyDues={payAcademyDues}
                updateProfile={updateProfile}
              />
            )}

            {currentUser.role === 'staff' && (
              <StaffDashboard
                user={currentUser}
                events={events}
                registrations={registrations}
                incidentReports={incidentReports}
                markCheckedIn={markCheckedIn}
                distributeFood={distributeFood}
                distributeMedal={distributeMedal}
                distributeCertificate={distributeCertificate}
                addIncidentReport={addIncidentReport}
                updateRegistrationStatus={updateRegistrationStatus}
                updateProfile={updateProfile}
                activeTab={staffTab}
                onTabChange={setStaffTab}
              />
            )}

            {currentUser.role === 'admin' && (
              <AdminDashboard
                user={currentUser}
                events={events}
                registrations={registrations}
                usersList={users}
                auditLogs={auditLogs}
                incidentReports={incidentReports}
                sheetsRecords={sheetsRecords}
                onApproveRecord={handleApproveRecord}
                onRejectRecord={handleRejectRecord}
                onBulkAction={() => {}}
                addEvent={addEvent}
                deleteEvent={deleteEvent}
                toggleUserStatus={toggleUserStatus}
                approveStaff={approveStaff}
                assignStaffDuty={assignStaffDuty}
                triggerRefund={triggerRefund}
                resolveIncident={resolveIncident}
                triggerDatabaseBackup={triggerDatabaseBackup}
                triggerDatabaseRestore={triggerDatabaseRestore}
                updateProfile={updateProfile}
                activeTab={adminTab}
                onTabChange={setAdminTab}
              />
            )}
          </div>
        )}
      </div>
    );
  };

  if (showSplash) {
    return <Splash onComplete={() => setShowSplash(false)} />;
  }

  // Check if staff/academy requires admin approval to access portals
  const isPendingApproval = currentUser && 
                            (currentUser.role === 'staff' || currentUser.role === 'academy') && 
                            !currentUser.approvedByAdmin;

  return (
    <div className="min-h-screen relative flex flex-col justify-between">
      
      {/* Dynamic Background Waves Layer */}
      <div className="fixed inset-0 -z-10 w-full h-full">
        <Waves
          lineColor="#EAB308"
          backgroundColor="#F97316"
          waveSpeedX={0.03}
          waveSpeedY={0.03}
          waveAmpX={25}
          waveAmpY={25}
          friction={0.62}
          tension={0.02}
          maxCursorMove={80}
          xGap={6}
          yGap={18}
        />
      </div>
      
      {/* Universal Head Navigation Bar */}
      <header className="bg-white border-b border-orange-100 py-3.5 px-4 sm:px-6 shadow-xs sticky top-0 z-30 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo brand */}
          <div className="flex items-center justify-between md:justify-start gap-4">
            <div className="flex items-center gap-2">
              <BRocksLogo size="md" />
            </div>
          </div>

          {/* Public Website Navigation Menu */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {[
              { id: 'home', label: 'Home' },
              { id: 'events', label: 'Events' },
              { id: 'verify', label: 'Verify Ticket' },
              { id: 'support', label: 'Help Center' }
            ].map((tab) => {
              const isActive = websiteTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setWebsiteTab(tab.id as any);
                    setWorkflowTab('portal');
                    setViewMode('simulator');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isActive 
                      ? 'bg-orange-50 text-[#F57C00] border border-orange-100/50' 
                      : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Right Controls Area */}
          <div className="flex items-center justify-end gap-3 shrink-0">
            {/* CTA Button: Sign In / My Dashboard */}
            <button
              onClick={() => {
                setWebsiteTab('portal');
                setWorkflowTab('portal');
                setViewMode('simulator');
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                websiteTab === 'portal'
                  ? 'bg-[#F57C00] text-white shadow-md shadow-orange-500/20 hover:bg-orange-600'
                  : 'bg-orange-50 text-[#F57C00] border border-orange-100/50 hover:bg-orange-100'
              }`}
            >
              {currentUser ? 'My Dashboard' : 'Sign In'}
            </button>

            {/* Day / Night Theme Toggle */}
            <button
              onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
              className="p-2 bg-orange-50 border border-orange-100/50 rounded-xl hover:bg-orange-100 text-gray-600 dark:text-gray-300 transition-all cursor-pointer flex items-center justify-center"
              title={theme === 'light' ? "Switch to Night Mode" : "Switch to Day Mode"}
              id="theme-toggle-btn"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-[#F57C00]" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500 animate-pulse" />
              )}
            </button>

            {/* Logged in state dropdown */}
            {currentUser && (
              <div className="flex items-center gap-2 border-l border-gray-100 pl-3">
                <div className="hidden sm:block text-right">
                  <span className="text-xs font-bold text-gray-800 block leading-tight">{currentUser.name}</span>
                  <span className="text-[9px] bg-orange-100 text-[#F57C00] px-2 py-0.2 rounded-full font-bold uppercase block mt-0.5 w-fit ml-auto">
                    {currentUser.role}
                  </span>
                </div>
                
                <button
                  onClick={handleLogOut}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 p-2 rounded-xl transition-all cursor-pointer"
                  title="Sign Out of Firestore"
                  id="navbar-logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Main Workspace Body */}
      {/* Main Workspace Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <AnimatePresence mode="wait">
          {viewMode === 'flutter_code' ? (
            <motion.div
              key="code-explorer"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <FlutterExplorer />
            </motion.div>
          ) : (
            <motion.div
              key="app-simulator"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* RENDER ACTIVE INTEGRATION WORKFLOW OR PUBLIC WEBSITE TAB */}
              {workflowTab === 'form' ? (
                <div className="animate-fade-in bg-white p-6 rounded-2xl border border-orange-100 shadow-xs">
                  <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
                    <div>
                      <h3 className="font-black text-[#673AB7] text-sm uppercase">1. Public Google Form Intake</h3>
                      <p className="text-[11px] text-gray-400">Simulating public competitor registration fields syncing to Sheets database.</p>
                    </div>
                    <button 
                      onClick={() => setWorkflowTab('portal')} 
                      className="px-3 py-1 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-lg text-[10px] font-bold"
                    >
                      ✕ Close Sandbox Mode
                    </button>
                  </div>
                  <GoogleFormIntake 
                    onFormSubmit={handleFormSubmitToSheets} 
                    sheetsRecords={sheetsRecords} 
                  />
                </div>
              ) : workflowTab === 'sheets' ? (
                <div className="animate-fade-in bg-white p-6 rounded-2xl border border-orange-100 shadow-xs">
                  <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
                    <div>
                      <h3 className="font-black text-emerald-800 text-sm uppercase">2. Google Sheets Operational Database</h3>
                      <p className="text-[11px] text-gray-400">Simulating back-office row administrative approvals and Firestore triggers.</p>
                    </div>
                    <button 
                      onClick={() => setWorkflowTab('portal')} 
                      className="px-3 py-1 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-lg text-[10px] font-bold"
                    >
                      ✕ Close Sandbox Mode
                    </button>
                  </div>
                  <GoogleSheetsDB 
                    records={sheetsRecords} 
                    onApproveRecord={handleApproveRecord} 
                    onRejectRecord={handleRejectRecord} 
                    onBulkAction={() => {}} 
                  />
                </div>
              ) : workflowTab === 'flutter' ? (
                <div className="animate-fade-in bg-white p-6 rounded-2xl border border-orange-100 shadow-xs">
                  <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
                    <div>
                      <h3 className="font-black text-blue-700 text-sm uppercase">4. Flutter Mobile App Code Simulator</h3>
                      <p className="text-[11px] text-gray-400">Simulating the live Android/iOS companion interface for challenger status trackers.</p>
                    </div>
                    <button 
                      onClick={() => setWorkflowTab('portal')} 
                      className="px-3 py-1 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-lg text-[10px] font-bold"
                    >
                      ✕ Close Sandbox Mode
                    </button>
                  </div>
                  <FlutterSimulator 
                    user={currentUser || users.find(u => u.role === 'participant') || users[1]} 
                    events={events}
                    registrations={registrations}
                    addRegistration={(eventId, amount, paymentMethod) => {
                      addRegistration(eventId, amount, paymentMethod);
                    }}
                  />
                </div>
              ) : (
                /* MAIN WEBSITE ROUTING PANEL */
                <div className="animate-fade-in space-y-12">
                  {websiteTab === 'home' && (
                    <div className="space-y-12">
                      <PublicLanding 
                        onNavigate={(tab) => {
                          setWebsiteTab(tab);
                        }}
                        eventsCount={events.length}
                        registrationsCount={registrations.length}
                      />
                      
                      {/* Integrated Firebase Portal - Infused in Home */}
                      <div className="border-t border-orange-100/60 pt-10" id="home-firebase-portal-section">
                        <div className="text-center max-w-xl mx-auto mb-8">
                          <span className="bg-[#673AB7]/10 text-[#673AB7] text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
                            Firebase Operational Portal
                          </span>
                          <h2 className="text-xl font-black font-display text-gray-900 uppercase mt-2">
                            Secure Participant & Officer Sign In
                          </h2>
                          <p className="text-xs text-gray-400 mt-1">
                            Access secure role-based workspaces synced to Cloud Firestore in real-time.
                          </p>
                        </div>
                        
                        <div className="bg-white/50 p-6 rounded-3xl border border-orange-100/50 backdrop-blur-xs shadow-sm">
                          {renderFirebasePortal()}
                        </div>
                      </div>
                    </div>
                  )}

                  {websiteTab === 'events' && (
                    <PublicEvents 
                      events={events}
                      registrations={registrations}
                      isLoggedIn={!!currentUser}
                      onRegisterClick={(evt) => {
                        setWebsiteTab('portal');
                      }}
                      onPromptLogin={(evt) => {
                        setWebsiteTab('portal');
                      }}
                      onNavigate={(tab) => {
                        setWebsiteTab(tab);
                      }}
                    />
                  )}

                  {websiteTab === 'verify' && (
                    <PublicVerify 
                      registrations={registrations}
                      onNavigate={(tab) => {
                        setWebsiteTab(tab);
                      }}
                    />
                  )}

                  {websiteTab === 'support' && (
                    <PublicFAQ 
                      onSubmitTicket={(ticket) => {
                        addIncidentReport({
                          staffId: 'PUBLIC',
                          staffName: ticket.name,
                          participantName: ticket.name,
                          registrationId: 'PUBLIC_FORM',
                          issueType: ticket.type as any,
                          description: ticket.desc,
                          status: 'open'
                        });
                      }}
                    />
                  )}

                  {websiteTab === 'portal' && (
                    <div className="space-y-6">
                      <div className="text-center max-w-xl mx-auto mb-4">
                        <span className="bg-orange-100 text-[#F57C00] text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
                          Back-Office Workspace
                        </span>
                        <h2 className="text-xl font-black font-display text-gray-900 uppercase mt-2">
                          Firebase Portal
                        </h2>
                      </div>
                      {renderFirebasePortal()}
                    </div>
                  )}

                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Main Sandbox content has been merged directly into the website navigation and pages as the dedicated "Sandbox Hub" tab. */}

      {/* Human-Centered Brand Footer */}
      <footer className="bg-white border-t border-orange-50 py-4 px-4 text-center text-xs text-gray-400 shrink-0 font-medium">
        <p>© 2026 B ROCKS Connect. Connecting People. Creating Experiences. All rights reserved.</p>
      </footer>

    </div>
  );
}
