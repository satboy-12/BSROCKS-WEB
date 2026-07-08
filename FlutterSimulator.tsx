import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, Calendar, QrCode, Award, User, Menu, ChevronRight, 
  Search, SlidersHorizontal, ArrowLeft, Bell, BellRing, Settings, 
  HelpCircle, ShieldCheck, CreditCard, ChevronDown, Sparkles, 
  Ticket, Check, CheckCircle2, AlertCircle, RefreshCw, Send, Mail, MapPin, Clock,
  LogOut, Play, Pause, Video, Lock
} from 'lucide-react';
import { RecordEvent, ParticipantRegistration, UserProfile } from '../types';

interface FlutterSimulatorProps {
  user: UserProfile | null;
  usersList?: UserProfile[];
  events: RecordEvent[];
  registrations: ParticipantRegistration[];
  addRegistration: (eventId: string, amount: number, paymentMethod: string) => void;
  onLoginSuccess?: (user: UserProfile) => void;
  onLogOut?: () => void;
  logSystemAction?: (actionName: string, details: string) => void;
}

export const SAMPLE_VIDEOS: Record<string, { url: string; title: string; duration: string }> = {
  evt_guitar_shred: {
    url: 'https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-guitarist-playing-acoustic-guitar-40156-large.mp4',
    title: 'Guitar shredding alternate picking BPM 250 technique reference',
    duration: '0:34'
  },
  evt_dance_comp: {
    url: 'https://assets.mixkit.co/videos/preview/mixkit-woman-dancing-hip-hop-in-the-city-41743-large.mp4',
    title: 'National Ultimate Dance Showdown choreography pattern',
    duration: '0:22'
  },
  evt_sing_comp: {
    url: 'https://assets.mixkit.co/videos/preview/mixkit-singer-singing-into-a-microphone-41712-large.mp4',
    title: 'Vocal warmups, breathing, and projection standard',
    duration: '0:45'
  },
  evt_draw_comp: {
    url: 'https://assets.mixkit.co/videos/preview/mixkit-artist-painting-on-canvas-with-brush-40248-large.mp4',
    title: 'Live perspective sketching, shading, and canvas preparation',
    duration: '0:28'
  },
  evt_chess_tourney: {
    url: 'https://assets.mixkit.co/videos/preview/mixkit-man-playing-chess-focused-41481-large.mp4',
    title: 'Standard Swiss chess 3+2 blitz clock & notation setup',
    duration: '0:30'
  },
  evt_yoga_record: {
    url: 'https://assets.mixkit.co/videos/preview/mixkit-woman-doing-yoga-on-a-mat-41589-large.mp4',
    title: '108 Surya Namaskar group synchronization guidelines',
    duration: '0:40'
  },
  evt_karate_champ: {
    url: 'https://assets.mixkit.co/videos/preview/mixkit-men-competing-in-a-karate-match-42125-large.mp4',
    title: 'Black belt Kumite: clean point scoring kicks & punches',
    duration: '0:25'
  }
};

export const FALLBACK_VIDEO = {
  url: 'https://assets.mixkit.co/videos/preview/mixkit-athlete-running-on-track-field-42118-large.mp4',
  title: 'Official event standard performance guidelines reference',
  duration: '0:30'
};

export default function FlutterSimulator({
  user,
  usersList = [],
  events,
  registrations,
  addRegistration,
  onLoginSuccess,
  onLogOut,
  logSystemAction
}: FlutterSimulatorProps) {
  const currentUser = user;

  // Navigation stack (Simulated GoRouter)
  const [routeHistory, setRouteHistory] = useState<string[]>(['/home']);
  const currentRoute = routeHistory[routeHistory.length - 1];

  // UI state controllers
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedRegId, setSelectedRegId] = useState<string | null>(null);

  // Settings mock state
  const [hapticFeedback, setHapticFeedback] = useState(true);
  const [offlineSync, setOfflineSync] = useState(true);
  const [firebaseCache, setFirebaseCache] = useState(true);

  // Help Center support ticket mock
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSubmitted, setSupportSubmitted] = useState(false);

  // Active notifications state
  const [notifications, setNotifications] = useState([
    { id: '1', title: 'Registration Verified', body: 'Your Surya Namaskar entry is approved! Check-In QR synced.', time: '10 mins ago', read: false },
    { id: '2', title: 'World Record Slot Assigned', body: 'Fastest Guitar Shredding: Assigned to Stage A - Slot 102.', time: '2 hrs ago', read: true },
    { id: '3', title: 'Welcome to BS ROCK!', body: 'Complete your profile to participate in multi-category contests.', time: '1 day ago', read: true }
  ]);

  // Local login state inside Flutter Simulator
  const [loginTab, setLoginTab] = useState<'signin' | 'signup'>('signin');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginName, setLoginName] = useState('');
  const [loginPhone, setLoginPhone] = useState('');
  const [loginRole, setLoginRole] = useState<'participant' | 'academy' | 'staff' | 'admin'>('participant');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const renderLoginScreen = () => {
    return (
      <div className="flex flex-col justify-between p-5 bg-slate-50 rounded-2xl border border-gray-150 min-h-[460px]" id="simulated-login-form">
        <div className="space-y-4 my-auto">
          <div className="text-center space-y-1">
            <div className="w-11 h-11 bg-[#F57C00] rounded-xl mx-auto flex items-center justify-center shadow-xs">
              <Sparkles className="w-5.5 h-5.5 text-white" />
            </div>
            <h3 className="text-xs font-black text-gray-900 tracking-tight uppercase">BS ROCK Mobile</h3>
            <p className="text-[9px] text-gray-400">Firebase Auth Sandbox Portal</p>
          </div>

          <div className="bg-white border border-gray-150 rounded-2xl p-4 shadow-3xs space-y-3">
            <div className="flex border-b border-gray-100 pb-2 mb-2">
              <button
                onClick={() => { setLoginTab('signin'); setLoginError(''); }}
                className={`flex-1 text-center pb-1.5 text-[10px] font-black uppercase tracking-wider cursor-pointer ${loginTab === 'signin' ? 'text-[#F57C00] border-b-2 border-[#F57C00]' : 'text-gray-400 hover:text-gray-600'}`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setLoginTab('signup'); setLoginError(''); }}
                className={`flex-1 text-center pb-1.5 text-[10px] font-black uppercase tracking-wider cursor-pointer ${loginTab === 'signup' ? 'text-[#F57C00] border-b-2 border-[#F57C00]' : 'text-gray-400 hover:text-gray-600'}`}
              >
                Sign Up
              </button>
            </div>

            {loginError && (
              <div className="bg-red-50 text-red-700 p-2 rounded-xl text-[9px] font-bold flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            {loginTab === 'signin' ? (
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[8px] font-black text-gray-400 uppercase mb-1">Email address</label>
                  <input
                    type="email"
                    placeholder="e.g. alice@bsrock.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full border border-gray-200 px-2.5 py-1.5 text-[11px] rounded-lg focus:outline-hidden focus:border-[#F57C00]"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-black text-gray-400 uppercase mb-1">Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full border border-gray-200 px-2.5 py-1.5 text-[11px] rounded-lg focus:outline-hidden focus:border-[#F57C00]"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div>
                  <label className="block text-[8px] font-black text-gray-400 uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Sathya Sai"
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    className="w-full border border-gray-200 px-2.5 py-1 text-[11px] rounded-lg focus:outline-hidden focus:border-[#F57C00]"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-black text-gray-400 uppercase mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full border border-gray-200 px-2.5 py-1 text-[11px] rounded-lg focus:outline-hidden focus:border-[#F57C00]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="block text-[8px] font-black text-gray-400 uppercase mb-1">Phone</label>
                    <input
                      type="text"
                      placeholder="Phone"
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value)}
                      className="w-full border border-gray-200 px-2 py-1 text-[11px] rounded-lg focus:outline-hidden focus:border-[#F57C00]"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-black text-gray-400 uppercase mb-1">Role</label>
                    <select
                      value={loginRole}
                      onChange={(e: any) => setLoginRole(e.target.value)}
                      className="w-full border border-gray-200 px-2 py-1 text-[11px] rounded-lg bg-white focus:outline-hidden"
                    >
                      <option value="participant">Participant</option>
                      <option value="academy">Academy</option>
                      <option value="staff">Staff</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={() => {
                if (loginTab === 'signin') {
                  if (!loginEmail) {
                    setLoginError('Please enter your email.');
                    return;
                  }
                  setIsLoggingIn(true);
                  setTimeout(() => {
                    // Look for user in list
                    const matchedUser = usersList.find(u => u.email.toLowerCase() === loginEmail.toLowerCase());
                    if (matchedUser) {
                      if (onLoginSuccess) {
                        onLoginSuccess(matchedUser);
                      }
                      if (logSystemAction) {
                        logSystemAction('FLUTTER_AUTH_SUCCESS', `Successfully logged in inside mobile simulator as ${matchedUser.name}`);
                      }
                    } else {
                      // Create a temporary mock user
                      const tempUser: UserProfile = {
                        uid: `temp_${Math.random().toString(36).substring(2, 9)}`,
                        name: loginEmail.split('@')[0],
                        email: loginEmail,
                        phone: '+91 98765 43210',
                        role: 'participant',
                        status: 'active',
                        createdAt: new Date().toISOString(),
                        lastLogin: new Date().toISOString()
                      };
                      if (onLoginSuccess) {
                        onLoginSuccess(tempUser);
                      }
                    }
                    setIsLoggingIn(false);
                    navigateTo('/home');
                  }, 600);
                } else {
                  if (!loginEmail || !loginName) {
                    setLoginError('Please fill name and email.');
                    return;
                  }
                  setIsLoggingIn(true);
                  setTimeout(() => {
                    const newUser: UserProfile = {
                      uid: `user_${Math.random().toString(36).substring(2, 9)}`,
                      name: loginName,
                      email: loginEmail,
                      phone: loginPhone || '+91 98450 12345',
                      role: loginRole,
                      status: 'active',
                      createdAt: new Date().toISOString(),
                      lastLogin: new Date().toISOString()
                    };
                    if (onLoginSuccess) {
                      onLoginSuccess(newUser);
                    }
                    setIsLoggingIn(false);
                    navigateTo('/home');
                  }, 800);
                }
              }}
              className="w-full bg-[#F57C00] hover:bg-orange-600 text-white font-black py-2 rounded-xl text-[11px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs mt-1"
            >
              {isLoggingIn ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Mail className="w-3.5 h-3.5" />
                  <span>{loginTab === 'signin' ? 'Sign In' : 'Register'}</span>
                </>
              )}
            </button>
          </div>

          {/* Preset Buttons */}
          <div className="space-y-1.5">
            <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest block text-center">Quick Access Sandbox Presets</span>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { email: 'alice@bsrock.com', label: 'Alice (User)', role: 'participant' },
                { email: 'sathyasaijs0@gmail.com', label: 'Sai (Admin)', role: 'admin' },
                { email: 'marcus@bsrock.com', label: 'Marcus (Staff)', role: 'staff' }
              ].map((preset) => (
                <button
                  key={preset.email}
                  onClick={() => {
                    setLoginEmail(preset.email);
                    setLoginPassword('preset123');
                    setLoginTab('signin');
                    // auto login instantly
                    setIsLoggingIn(true);
                    setTimeout(() => {
                      const matched = usersList.find(u => u.email.toLowerCase() === preset.email.toLowerCase());
                      if (matched) {
                        if (onLoginSuccess) onLoginSuccess(matched);
                      } else {
                        const newUser: UserProfile = {
                          uid: preset.email.split('@')[0],
                          name: preset.label.split(' ')[0],
                          email: preset.email,
                          phone: '+91 98765 43210',
                          role: preset.role as any,
                          status: 'active',
                          createdAt: new Date().toISOString(),
                          lastLogin: new Date().toISOString()
                        };
                        if (onLoginSuccess) onLoginSuccess(newUser);
                      }
                      setIsLoggingIn(false);
                      navigateTo('/home');
                    }, 500);
                  }}
                  className="bg-white hover:bg-orange-50 border border-gray-150 hover:border-orange-200 py-1.5 px-0.5 rounded-xl text-[9px] font-bold text-gray-600 truncate cursor-pointer text-center"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="text-[8px] text-gray-400 text-center leading-normal mt-2">
          Secure offline sandboxed simulation of real Firebase SDK Auth flows.
        </p>
      </div>
    );
  };

  // Navigate helper (Simulated GoRouter .go() and .push())
  const navigateTo = (route: string) => {
    setRouteHistory(prev => [...prev, route]);
    setDrawerOpen(false);
  };

  const navigateBack = () => {
    if (routeHistory.length > 1) {
      setRouteHistory(prev => prev.slice(0, -1));
    }
  };

  // Extract route parameters
  const currentPath = useMemo(() => {
    if (currentRoute.startsWith('/event-details/')) {
      return '/event-details';
    }
    if (currentRoute.startsWith('/my-tickets/')) {
      return '/my-tickets';
    }
    return currentRoute;
  }, [currentRoute]);

  // Sync route param helpers
  const activeEvent = useMemo(() => {
    if (currentRoute.startsWith('/event-details/')) {
      const id = currentRoute.split('/').pop();
      return events.find(e => e.id === id) || null;
    }
    return null;
  }, [currentRoute, events]);

  const activeTicket = useMemo(() => {
    if (currentRoute.startsWith('/my-tickets/')) {
      const id = currentRoute.split('/').pop();
      return registrations.find(r => r.id === id) || null;
    }
    return null;
  }, [currentRoute, registrations]);

  // Filtered events
  const filteredEvents = useMemo(() => {
    return events.filter(e => {
      const matchesSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            e.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            e.venue.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory ? e.category === selectedCategory : true;
      return matchesSearch && matchesCategory;
    });
  }, [events, searchQuery, selectedCategory]);

  // Popular categories list
  const categories = useMemo(() => {
    const list = Array.from(new Set(events.map(e => e.category)));
    return list.map(cat => ({
      name: cat,
      count: events.filter(e => e.category === cat).length
    }));
  }, [events]);

  // Active user's registrations list
  const userRegistrations = useMemo(() => {
    if (!currentUser) return [];
    return registrations.filter(r => r.userEmail.toLowerCase() === currentUser.email.toLowerCase());
  }, [registrations, currentUser]);

  // Handle live simulation registration
  const handleSimulatedRegister = (eventId: string) => {
    if (!currentUser) {
      alert('Please sign in to the Firebase Portal first!');
      return;
    }
    const targetEvent = events.find(e => e.id === eventId);
    const amount = targetEvent ? targetEvent.fee : 0;
    addRegistration(eventId, amount, 'UPI / GPay');
    if (logSystemAction) {
      logSystemAction('FLUTTER_APP_REGISTER', `Registered to event ${eventId} in Flutter Simulator device.`);
    }
    // Navigate to registration success page
    navigateTo('/my-registrations');
  };

  return (
    <div className="flex flex-col items-center justify-center p-2" id="flutter-simulator-root">
      
      {/* Decorative smartphone frame */}
      <div className="relative w-full max-w-[380px] h-[780px] bg-slate-950 rounded-[48px] border-[12px] border-slate-900 shadow-2xl overflow-hidden flex flex-col ring-8 ring-slate-800/20">
        
        {/* Notch / Speaker bar */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 h-6 w-32 bg-slate-900 rounded-b-2xl z-50 flex items-center justify-center">
          <div className="w-12 h-1 bg-slate-800 rounded-full mb-1"></div>
          <div className="w-2.5 h-2.5 bg-slate-950 rounded-full mb-1 ml-3 border border-slate-800"></div>
        </div>

        {/* Dynamic status bar */}
        <div className="bg-white border-b border-gray-100/30 px-6 pt-7 pb-1 text-[11px] font-bold text-gray-700 flex justify-between items-center select-none z-40 shrink-0">
          <span>09:41 AM</span>
          <div className="flex items-center gap-1.5 text-gray-500">
            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
              <path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 19.4c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0l1.9-1.9C9.22 19.58 10.57 20 12 20c4.97 0 9-4.03 9-9s-4.03-9-9-9zm0 15c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z" />
            </svg>
            <span className="text-[10px]">5G</span>
            <div className="w-5 h-2.5 border border-gray-500 rounded-xs p-0.5 flex items-center">
              <div className="bg-gray-700 h-full w-4 rounded-3xs"></div>
            </div>
          </div>
        </div>

        {/* Active virtual screen container */}
        <div className="flex-1 bg-[#FFF8F1] overflow-hidden relative flex flex-col">
          
          {/* Drawer menu overlay */}
          <AnimatePresence>
            {drawerOpen && (
              <>
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.4 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setDrawerOpen(false)}
                  className="absolute inset-0 bg-black z-40"
                />
                <motion.div 
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                  className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-2xl z-50 flex flex-col justify-between"
                >
                  <div className="p-5">
                    {/* Drawer Header matching Material 3 specification */}
                    <div className="border-b border-gray-100 pb-5 mb-5 flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#F57C00] rounded-xl flex items-center justify-center text-white font-black text-lg shadow-sm">
                        BS
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-gray-900 leading-tight">BS ROCK Registry</h3>
                        <p className="text-[10px] text-[#F57C00] font-black tracking-widest uppercase mt-0.5">Material Design 3</p>
                      </div>
                    </div>

                    {/* Drawer Items */}
                    <div className="space-y-1">
                      <span className="text-[9px] font-extrabold text-gray-400 uppercase tracking-widest px-3 block mb-2">Main Navigation</span>
                      {[
                        { route: '/home', label: 'Dashboard', icon: Home },
                        { route: '/events', label: 'Events Hub', icon: Calendar },
                        { route: '/my-registrations', label: 'My Registrations', icon: Ticket },
                        { route: '/payment-history', label: 'Payments history', icon: CreditCard },
                        { route: '/certificates', label: 'Certificates Hub', icon: Award },
                        { route: '/notifications', label: 'Notifications', icon: Bell },
                        { route: '/help', label: 'Support & Help', icon: HelpCircle },
                        { route: '/settings', label: 'Settings', icon: Settings }
                      ].map((item) => (
                        <button
                          key={item.route}
                          onClick={() => navigateTo(item.route)}
                          className={`w-full flex items-center gap-3.5 py-3 px-3.5 rounded-xl text-xs font-bold transition-all ${currentPath === item.route ? 'bg-orange-50 text-[#F57C00]' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                          <item.icon className={`w-4.5 h-4.5 ${currentPath === item.route ? 'text-[#F57C00]' : 'text-gray-400'}`} />
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Drawer Footer */}
                  <div className="p-4 border-t border-gray-100 bg-gray-50">
                    <div className="flex items-center gap-2.5 mb-3">
                      <div className="w-8 h-8 rounded-full bg-orange-100 text-[#F57C00] flex items-center justify-center font-bold text-xs uppercase border border-orange-200">
                        {currentUser?.name.charAt(0) || 'P'}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold text-gray-800 truncate">{currentUser?.name || 'Simulator User'}</p>
                        <p className="text-[9px] text-gray-400 truncate">{currentUser?.email || 'participant@bsrock.com'}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => navigateTo('/home')}
                      className="w-full bg-[#F57C00]/10 hover:bg-[#F57C00]/15 text-[#F57C00] py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Reset Simulator Router
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Scaffold Header App Bar */}
          <div className="bg-white px-4 py-3 border-b border-orange-100/50 flex justify-between items-center shrink-0 shadow-xs z-30">
            <div className="flex items-center gap-2.5">
              {routeHistory.length > 1 ? (
                <button 
                  onClick={navigateBack}
                  className="p-1.5 hover:bg-gray-50 rounded-lg text-gray-600"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-700" />
                </button>
              ) : (
                <button 
                  onClick={() => setDrawerOpen(true)}
                  className="p-1.5 hover:bg-gray-50 rounded-lg text-gray-600"
                >
                  <Menu className="w-5 h-5 text-gray-700" />
                </button>
              )}
              
              <h2 className="text-sm font-black text-gray-900 font-display truncate max-w-[180px]">
                {currentPath === '/home' && 'Home Dashboard'}
                {currentPath === '/events' && 'Events'}
                {currentPath === '/event-details' && 'Event Specification'}
                {currentPath === '/categories' && 'Categories'}
                {currentPath === '/my-registrations' && 'My Registrations'}
                {currentPath === '/my-tickets' && 'Record Entry ticket'}
                {currentPath === '/qr' && 'Check-In Pass'}
                {currentPath === '/certificates' && 'Award Certificates'}
                {currentPath === '/notifications' && 'System Notifications'}
                {currentPath === '/payment-history' && 'Receipts & Payments'}
                {currentPath === '/profile' && 'Contestant Profile'}
                {currentPath === '/settings' && 'M3 Configurations'}
                {currentPath === '/help' && 'Support Helpdesk'}
              </h2>
            </div>

            {/* Header Quick Notification Badge */}
            <button 
              onClick={() => navigateTo('/notifications')}
              className="relative p-1.5 hover:bg-orange-50 rounded-xl transition-all"
            >
              <Bell className="w-4.5 h-4.5 text-gray-600" />
              {notifications.some(n => !n.read) && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
              )}
            </button>
          </div>

          {/* Main Simulated Screen View (Scrollable contents) */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            <AnimatePresence mode="wait">
              <motion.div
                key={currentRoute}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >

                {!currentUser && ['/my-registrations', '/my-tickets', '/payment-history', '/profile', '/qr', '/certificates'].includes(currentPath) ? (
                  renderLoginScreen()
                ) : (
                  <>
                    {/* 1. HOME DASHBOARD PAGE */}
                    {currentPath === '/home' && (
                  <div className="space-y-4">
                    {/* Welcome Header */}
                    {!currentUser ? (
                      <div className="bg-gradient-to-r from-slate-800 to-slate-700 text-white p-4.5 rounded-2xl shadow-sm space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9px] bg-orange-500 text-white font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                              Firebase Auth Guest
                            </span>
                            <h3 className="text-base font-black font-display mt-1.5 leading-tight">
                              Welcome, Guest Runner!
                            </h3>
                          </div>
                          <Lock className="w-5 h-5 text-orange-400" />
                        </div>
                        <p className="text-[10px] text-gray-300 leading-relaxed">
                          Sign in to your participant account to register for competitive stages, track your passes, and unlock premium reference videos.
                        </p>
                        <button 
                          onClick={() => navigateTo('/profile')}
                          className="w-full bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-black py-2 rounded-xl transition-colors mt-1 cursor-pointer"
                        >
                          Sign In / Register Now
                        </button>
                      </div>
                    ) : (
                      <div className="bg-linear-to-r from-orange-500 to-amber-500 text-white p-4.5 rounded-2xl shadow-sm space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9px] bg-white/20 text-white font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                              World Record Pass
                            </span>
                            <h3 className="text-base font-black font-display mt-1 leading-tight">
                              Hi, {currentUser?.name || 'Contestant'}!
                            </h3>
                          </div>
                          <Sparkles className="w-5 h-5 text-amber-200 animate-pulse" />
                        </div>
                        <p className="text-[10px] text-white/90 leading-relaxed">
                          Ready to establish your official record? Browse the latest open world records, sign up instantly, and get your QR check-in ticket immediately.
                        </p>
                        
                        {userRegistrations.length > 0 && (
                          <div className="pt-2 border-t border-white/20 flex justify-between items-center text-[10px]">
                            <span>Active Registered Attempts: <strong>{userRegistrations.length}</strong></span>
                            <button 
                              onClick={() => navigateTo('/my-registrations')}
                              className="text-white bg-white/20 px-2 py-0.5 rounded font-bold hover:bg-white/30"
                            >
                              View Passes
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Quick Action Grid */}
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { label: 'Register', icon: Calendar, route: '/events', color: 'bg-orange-100 text-[#F57C00]' },
                        { label: 'Categories', icon: SlidersHorizontal, route: '/categories', color: 'bg-blue-100 text-blue-700' },
                        { label: 'My Pass', icon: QrCode, route: '/qr', color: 'bg-purple-100 text-purple-700' },
                        { label: 'Awards', icon: Award, route: '/certificates', color: 'bg-yellow-100 text-yellow-700' }
                      ].map((act, idx) => (
                        <button
                          key={idx}
                          onClick={() => navigateTo(act.route)}
                          className="flex flex-col items-center justify-center p-2.5 bg-white rounded-xl border border-orange-100/50 hover:bg-orange-50/20 shadow-2xs cursor-pointer text-center space-y-1.5"
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${act.color}`}>
                            <act.icon className="w-4.5 h-4.5" />
                          </div>
                          <span className="text-[9px] font-black text-gray-700 leading-none truncate w-full">{act.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Featured Events (Carousel-like Preview) */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center px-1">
                        <h4 className="text-xs font-black text-gray-800 uppercase tracking-wider">Featured Events</h4>
                        <button 
                          onClick={() => navigateTo('/events')}
                          className="text-[10px] text-[#F57C00] font-bold hover:underline"
                        >
                          See All
                        </button>
                      </div>

                      <div className="flex gap-3 overflow-x-auto pb-1 select-none scrollbar-none snap-x">
                        {events.slice(0, 3).map((evt) => (
                          <div 
                            key={evt.id}
                            onClick={() => navigateTo(`/event-details/${evt.id}`)}
                            className="min-w-[220px] w-[220px] bg-white rounded-xl border border-orange-100 overflow-hidden shadow-2xs snap-start hover:border-orange-200 cursor-pointer flex flex-col justify-between"
                          >
                            <img 
                              src={evt.eventBanner || 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=800&q=80'} 
                              alt={evt.title}
                              className="w-full h-24 object-cover referrerPolicy"
                              referrerPolicy="no-referrer"
                            />
                            <div className="p-2.5 space-y-1">
                              <span className="text-[9px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.2 rounded">
                                {evt.category}
                              </span>
                              <h5 className="text-[11px] font-bold text-gray-900 leading-tight truncate-2-lines h-8 mt-1">
                                {evt.title}
                              </h5>
                              <div className="flex items-center gap-1 text-[9px] text-gray-400 mt-1">
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span className="truncate">{evt.venue}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Popular Categories */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-black text-gray-800 uppercase tracking-wider px-1">Popular Categories</h4>
                      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                        {categories.slice(0, 5).map((cat, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setSelectedCategory(cat.name);
                              navigateTo('/events');
                            }}
                            className="bg-white border border-gray-150 px-3 py-1.5 rounded-full text-[10px] font-bold text-gray-700 hover:border-orange-300 hover:text-[#F57C00] shrink-0 flex items-center gap-1.5"
                          >
                            <span>{cat.name}</span>
                            <span className="bg-gray-100 text-gray-500 text-[8px] font-bold px-1 rounded-full">{cat.count}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Upcoming Schedule / Timeline */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-black text-gray-800 uppercase tracking-wider px-1">Upcoming Schedule</h4>
                      <div className="space-y-2">
                        {events.slice(3, 5).map((evt) => (
                          <div 
                            key={evt.id}
                            onClick={() => navigateTo(`/event-details/${evt.id}`)}
                            className="bg-white border border-orange-50 p-3 rounded-xl shadow-3xs flex items-center justify-between gap-3 hover:border-orange-100 cursor-pointer"
                          >
                            <div className="bg-orange-50 text-[#F57C00] px-2.5 py-1.5 rounded-lg text-center shrink-0">
                              <span className="text-[10px] font-black uppercase block">{evt.date.split('-')[1]}/{evt.date.split('-')[2]}</span>
                              <span className="text-[8px] text-gray-400 font-bold block">{evt.date.split('-')[0]}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="text-[11px] font-bold text-gray-800 truncate leading-tight">{evt.title}</h5>
                              <p className="text-[9px] text-gray-400 mt-0.5 truncate">{evt.venue} • {evt.timeSlot}</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-gray-300" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent Announcements */}
                    <div className="bg-blue-50/50 border border-blue-100 p-3 rounded-xl space-y-1">
                      <div className="flex items-center gap-1 text-[10px] text-blue-700 font-bold">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Recent Announcement</span>
                      </div>
                      <p className="text-[10px] text-gray-600 leading-normal italic">
                        "Attendance verification closes 15 minutes before the allotted slot time. Food token queues are adjacent to Stage A."
                      </p>
                    </div>

                    {/* Latest Notification Strip */}
                    {notifications.slice(0, 1).map((notif) => (
                      <div 
                        key={notif.id}
                        onClick={() => navigateTo('/notifications')}
                        className="bg-white border border-l-4 border-l-orange-500 border-gray-100 p-2.5 rounded-xl flex justify-between items-center text-[10px] cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <BellRing className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                          <span className="font-bold text-gray-800 truncate max-w-[200px]">{notif.title}: {notif.body}</span>
                        </div>
                        <span className="text-[8px] text-gray-400 shrink-0">{notif.time}</span>
                      </div>
                    ))}

                  </div>
                )}


                {/* 2. EVENTS LISTING PAGE */}
                {currentPath === '/events' && (
                  <div className="space-y-4">
                    {/* Search & Category Filter */}
                    <div className="space-y-2">
                      <div className="relative">
                        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search world record events..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-white border border-gray-150 pl-9 pr-3 py-2 rounded-xl text-xs focus:outline-hidden focus:border-[#F57C00]"
                        />
                      </div>

                      {/* Category Pills inside screen */}
                      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                        <button
                          onClick={() => setSelectedCategory(null)}
                          className={`px-3 py-1.5 rounded-full text-[10px] font-bold shrink-0 transition-colors ${!selectedCategory ? 'bg-[#F57C00] text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
                        >
                          All Categories
                        </button>
                        {categories.map((cat, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedCategory(cat.name)}
                            className={`px-3 py-1.5 rounded-full text-[10px] font-bold shrink-0 transition-colors ${selectedCategory === cat.name ? 'bg-[#F57C00] text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Events count */}
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">
                      Available Records ({filteredEvents.length})
                    </p>

                    {/* Cards */}
                    <div className="space-y-3">
                      {filteredEvents.map((evt) => {
                        const isRegistered = userRegistrations.some(r => r.eventId === evt.id);
                        return (
                          <div 
                            key={evt.id}
                            className="bg-white border border-gray-150 rounded-xl overflow-hidden shadow-2xs hover:border-orange-200 flex flex-col"
                          >
                            <div className="relative">
                              <img 
                                src={evt.eventBanner || 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=800&q=80'} 
                                alt={evt.title}
                                className="w-full h-32 object-cover referrerPolicy"
                                referrerPolicy="no-referrer"
                              />
                              <span className="absolute top-2.5 right-2.5 bg-black/50 text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs">
                                ₹{evt.fee}
                              </span>
                              <span className="absolute bottom-2.5 left-2.5 bg-[#F57C00] text-white text-[9px] font-bold px-2 py-0.5 rounded-md">
                                {evt.category}
                              </span>
                            </div>

                            <div className="p-3 space-y-2">
                              <h4 className="text-[12px] font-bold text-gray-900 leading-snug">
                                {evt.title}
                              </h4>
                              <p className="text-[10px] text-gray-500 leading-relaxed truncate-2-lines">
                                {evt.description}
                              </p>

                              <div className="pt-2.5 border-t border-orange-50 flex justify-between items-center text-[9px] text-gray-400">
                                <div>
                                  <span className="block font-semibold text-gray-700">Slots: {evt.maxParticipants - evt.registeredCount} Left</span>
                                  <span className="block mt-0.5">{evt.date} • {evt.timeSlot}</span>
                                </div>
                                
                                <div className="flex gap-1.5">
                                  <button
                                    onClick={() => navigateTo(`/event-details/${evt.id}`)}
                                    className="bg-gray-150 hover:bg-gray-200 text-gray-700 font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                                  >
                                    Details
                                  </button>
                                  {isRegistered ? (
                                    <span className="bg-emerald-50 text-emerald-700 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1">
                                      <Check className="w-3 h-3" /> Registered
                                    </span>
                                  ) : (
                                    <button
                                      onClick={() => handleSimulatedRegister(evt.id)}
                                      className="bg-[#F57C00] hover:bg-orange-600 text-white font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                                    >
                                      Register
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}


                {/* 3. EVENT DETAILS PAGE */}
                {currentPath === '/event-details' && activeEvent && (
                  <div className="space-y-4">
                    {/* Event Banner */}
                    <div className="relative rounded-2xl overflow-hidden shadow-xs">
                      <img 
                        src={activeEvent.eventBanner || 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=800&q=80'} 
                        alt={activeEvent.title}
                        className="w-full h-44 object-cover referrerPolicy"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent flex flex-col justify-end p-4">
                        <span className="bg-[#F57C00] text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full w-fit">
                          {activeEvent.category}
                        </span>
                        <h3 className="text-sm font-black text-white mt-1.5 font-display leading-tight">
                          {activeEvent.title}
                        </h3>
                      </div>
                    </div>

                    {/* Registration status panel */}
                    <div className="bg-white border border-orange-100 p-3 rounded-2xl flex justify-between items-center">
                      <div>
                        <span className="text-[10px] text-gray-400 font-bold block uppercase">Registration Fee</span>
                        <span className="text-sm font-black text-[#F57C00]">₹{activeEvent.fee}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-gray-400 font-bold block uppercase">Available Slots</span>
                        <span className="text-xs font-bold text-gray-800">{activeEvent.maxParticipants - activeEvent.registeredCount} / {activeEvent.maxParticipants} Left</span>
                      </div>
                    </div>

                    {/* Detailed info */}
                    <div className="bg-white border border-gray-150 p-4 rounded-2xl space-y-3">
                      <div>
                        <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Description</h4>
                        <p className="text-xs text-gray-600 leading-relaxed">
                          {activeEvent.description}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2.5 border-t border-gray-100 text-xs">
                        <div className="flex items-start gap-2.5">
                          <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-gray-800 block">Venue Location</span>
                            <span className="text-gray-500 text-[11px]">{activeEvent.venue}</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <Clock className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-gray-800 block">Allotted Time Window</span>
                            <span className="text-gray-500 text-[11px]">{activeEvent.date} @ {activeEvent.timeSlot}</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <User className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-gray-800 block">Event Organizer</span>
                            <span className="text-gray-500 text-[11px]">{activeEvent.organizer || 'BS ROCK Authority'}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SAMPLE PERFORMANCE VIDEO SECTION */}
                    {userRegistrations.some(r => r.eventId === activeEvent.id) ? (
                      <div className="bg-white border border-gray-150 p-4 rounded-2xl space-y-3">
                        <div className="flex justify-between items-center pb-2 border-b border-gray-150">
                          <h4 className="text-[11px] font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1">
                            <span className="text-emerald-500">🔓</span> Unlocked: Sample Video
                          </h4>
                          <span className="bg-emerald-50 text-emerald-700 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">
                            Paid & Verified
                          </span>
                        </div>
                        
                        <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex flex-col justify-center items-center shadow-3xs group">
                          <video 
                            src={SAMPLE_VIDEOS[activeEvent.id]?.url || FALLBACK_VIDEO.url}
                            className="w-full h-full object-cover"
                            controls
                            playsInline
                            loop
                          />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-800">{SAMPLE_VIDEOS[activeEvent.id]?.title || FALLBACK_VIDEO.title}</p>
                          <p className="text-[9px] text-gray-400 mt-0.5">Please study this standard demonstration carefully. Your attempt must strictly meet these rules.</p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white border border-gray-150 p-4 rounded-2xl space-y-3">
                        <div className="flex justify-between items-center pb-2 border-b border-gray-150">
                          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                            <span>🔒</span> Reference Sample Video
                          </h4>
                          <span className="bg-red-50 text-red-700 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">
                            Locked
                          </span>
                        </div>
                        
                        <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video flex flex-col justify-center items-center p-4 text-center space-y-2">
                          <div 
                            className="absolute inset-0 bg-cover bg-center opacity-30 blur-xs"
                            style={{ backgroundImage: `url(${activeEvent.eventBanner})` }}
                          />
                          <div className="relative z-10 w-9 h-9 rounded-full bg-white/15 backdrop-blur-md text-white flex items-center justify-center border border-white/20 shadow-xs">
                            <Lock className="w-4.5 h-4.5 text-orange-400" />
                          </div>
                          <div className="relative z-10">
                            <p className="text-[10px] font-bold text-white uppercase tracking-wider">Tutorial Video Locked</p>
                            <p className="text-[8px] text-gray-300 leading-normal max-w-[200px] mx-auto mt-1">
                              Unlock this official sample performance video by registering and completing the payment of ₹{activeEvent.fee}.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Booking trigger action button */}
                    {userRegistrations.some(r => r.eventId === activeEvent.id) ? (
                      <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl text-center space-y-1">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto" />
                        <h4 className="text-xs font-bold text-emerald-800">You are Registered!</h4>
                        <p className="text-[10px] text-emerald-600">Your pass is active. Go to QR Codes to scan at the gate.</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleSimulatedRegister(activeEvent.id)}
                        className="w-full bg-[#F57C00] hover:bg-orange-600 text-white font-bold py-3 rounded-xl cursor-pointer text-xs transition-colors shadow-xs flex items-center justify-center gap-2"
                      >
                        <Ticket className="w-4 h-4" />
                        <span>Register Now (₹{activeEvent.fee})</span>
                      </button>
                    )}

                  </div>
                )}


                {/* 4. CATEGORIES HUB */}
                {currentPath === '/categories' && (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-500 leading-relaxed px-1">
                      Browse world record classes and competitive stages grouped dynamically. Select a class to discover matching attempt slots.
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      {categories.map((cat, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setSelectedCategory(cat.name);
                            navigateTo('/events');
                          }}
                          className="bg-white border border-orange-100/50 hover:bg-orange-50/10 p-3.5 rounded-2xl text-left shadow-2xs cursor-pointer flex flex-col justify-between h-24 transition-all"
                        >
                          <div className="w-8 h-8 rounded-lg bg-orange-50 text-[#F57C00] flex items-center justify-center">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-[11px] font-extrabold text-gray-800 leading-tight block">{cat.name}</h4>
                            <span className="text-[9px] text-gray-400 font-bold block mt-1">{cat.count} Live Slots</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}


                {/* 5. MY REGISTRATIONS PAGE */}
                {currentPath === '/my-registrations' && (
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">
                      Your Registered Records ({userRegistrations.length})
                    </p>

                    {userRegistrations.length === 0 ? (
                      <div className="bg-white border border-gray-100 p-8 rounded-2xl text-center space-y-3">
                        <Ticket className="w-8 h-8 text-gray-300 mx-auto" />
                        <h4 className="text-xs font-bold text-gray-700">No registrations found</h4>
                        <p className="text-[10px] text-gray-500 leading-relaxed">
                          You haven't signed up for any world records or tournaments yet. Head over to the Events hub to browse slots.
                        </p>
                        <button
                          onClick={() => navigateTo('/events')}
                          className="bg-[#F57C00] text-white text-[10px] font-black px-4 py-2 rounded-lg"
                        >
                          Find Events
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {userRegistrations.map((reg) => (
                          <div 
                            key={reg.id}
                            className="bg-white border border-orange-100 rounded-xl p-3 shadow-2xs space-y-2.5"
                          >
                            <div className="flex justify-between items-start border-b border-orange-50 pb-2">
                              <div>
                                <span className="text-[9px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.2 rounded">
                                  ID: {reg.id}
                                </span>
                                <h4 className="text-[11px] font-bold text-gray-900 leading-tight mt-1">
                                  {reg.eventTitle}
                                </h4>
                              </div>
                              <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${reg.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                {reg.paymentStatus}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-500">
                              <div>
                                <span className="block font-semibold text-gray-400">Assigned Slot:</span>
                                <span className="font-bold text-gray-700 truncate block">{reg.assignedSlot || 'Awaiting Sync'}</span>
                              </div>
                              <div>
                                <span className="block font-semibold text-gray-400">Attendance:</span>
                                <span className={`font-bold block ${reg.checkedIn ? 'text-emerald-600' : 'text-amber-500'}`}>
                                  {reg.checkedIn ? 'Checked-In' : 'Absent'}
                                </span>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-orange-50 flex justify-end gap-1.5">
                              <button
                                onClick={() => navigateTo(`/my-tickets/${reg.id}`)}
                                className="bg-orange-50 hover:bg-orange-100 text-[#F57C00] text-[9px] font-bold py-1.5 px-3 rounded-md flex items-center gap-1 cursor-pointer"
                              >
                                <QrCode className="w-3.5 h-3.5" /> View Ticket
                              </button>

                              {reg.certificateDistributed && (
                                <button
                                  onClick={() => navigateTo('/certificates')}
                                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[9px] font-bold py-1.5 px-3 rounded-md flex items-center gap-1 cursor-pointer"
                                >
                                  <Award className="w-3.5 h-3.5" /> Certificate
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}


                {/* 6. MY TICKETS VIEW */}
                {currentPath === '/my-tickets' && activeTicket && (
                  <div className="space-y-4">
                    <div className="bg-white border border-orange-150 rounded-2xl overflow-hidden shadow-md">
                      
                      {/* Ticket header badge */}
                      <div className="bg-gradient-to-r from-[#F57C00] to-orange-600 text-white p-4 text-center space-y-1">
                        <span className="text-[9px] font-black tracking-widest uppercase bg-white/25 px-2.5 py-0.5 rounded-full w-fit mx-auto block">
                          Official Attendance Pass
                        </span>
                        <h4 className="text-xs font-bold font-display mt-1.5 truncate">
                          {activeTicket.eventTitle}
                        </h4>
                      </div>

                      {/* Barcode/QR body */}
                      <div className="p-6 text-center space-y-4 flex flex-col items-center">
                        <div className="bg-slate-50 border border-orange-100 p-4 rounded-xl">
                          <img 
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${activeTicket.qrCodeUrl}`} 
                            alt="Verification QR Code"
                            className="w-40 h-40"
                          />
                        </div>
                        
                        <div>
                          <span className="font-mono text-xs font-black text-gray-700">PASS ID: {activeTicket.id}</span>
                          <p className="text-[10px] text-gray-400 mt-1 leading-normal max-w-[200px] mx-auto">
                            Present this secure token to the venue registrar at Stage gates. Single-use QR token.
                          </p>
                        </div>
                      </div>

                      {/* Participant info metadata */}
                      <div className="bg-orange-50/40 border-t border-orange-100 p-4 grid grid-cols-2 gap-3 text-[10px]">
                        <div>
                          <span className="block text-gray-400 font-bold uppercase">Contestant Name</span>
                          <span className="font-black text-gray-800 block truncate">{activeTicket.userName}</span>
                        </div>
                        <div>
                          <span className="block text-gray-400 font-bold uppercase">Allotted Slot</span>
                          <span className="font-black text-gray-800 block truncate">{activeTicket.assignedSlot || 'Not Assigned'}</span>
                        </div>
                        <div>
                          <span className="block text-gray-400 font-bold uppercase">Payment Status</span>
                          <span className="font-black text-emerald-700 block uppercase font-mono">{activeTicket.paymentStatus}</span>
                        </div>
                        <div>
                          <span className="block text-gray-400 font-bold uppercase">Check-In gate</span>
                          <span className="font-black text-gray-800 block">Gate B Verified</span>
                        </div>
                      </div>

                    </div>
                  </div>
                )}


                {/* 7. QUICK GATE CHECK-IN PASS */}
                {currentPath === '/qr' && (
                  <div className="space-y-4 text-center">
                    <p className="text-xs text-gray-500 leading-normal px-2">
                      Scan this universal check-in token at the main terminal gate. It lists your authorized attendee role.
                    </p>

                    <div className="bg-white border border-gray-150 p-6 rounded-2xl shadow-sm max-w-[280px] mx-auto space-y-4 flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-orange-100 text-[#F57C00] flex items-center justify-center">
                        <QrCode className="w-6 h-6" />
                      </div>
                      
                      <div className="bg-slate-50 border border-gray-100 p-3 rounded-lg">
                        <img 
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=bsrock_user_${currentUser?.uid || 'temp'}`} 
                          alt="Primary Pass"
                          className="w-36 h-36"
                        />
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-gray-900">{currentUser?.name || 'Simulator User'}</h4>
                        <span className="bg-orange-50 text-[#F57C00] text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase mt-1 inline-block">
                          {currentUser?.role || 'PARTICIPANT'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}


                {/* 8. CERTIFICATES VIEW */}
                {currentPath === '/certificates' && (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-500 leading-normal px-1">
                      Approved, validated world records are eligible for certified diploma downloads dynamically linked below.
                    </p>

                    {userRegistrations.filter(r => r.certificateDistributed).length === 0 ? (
                      <div className="bg-white border border-gray-150 p-6 rounded-2xl text-center space-y-3">
                        <Award className="w-8 h-8 text-gray-300 mx-auto" />
                        <h4 className="text-xs font-bold text-gray-700">No Certificates Available Yet</h4>
                        <p className="text-[10px] text-gray-400 leading-relaxed">
                          Your records haven't been completed or certified by the administrative board. A notification will arrive once signed.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {userRegistrations.filter(r => r.certificateDistributed).map((reg) => (
                          <div 
                            key={reg.id}
                            className="bg-white border border-yellow-200 rounded-xl overflow-hidden shadow-2xs"
                          >
                            <div className="bg-linear-to-r from-amber-500 to-yellow-600 text-white p-3 text-center">
                              <span className="text-[8px] font-black uppercase tracking-wider block">Official Achievement Award</span>
                              <h4 className="text-[10px] font-bold leading-tight mt-1">WORLD RECORD REGISTRY</h4>
                            </div>

                            <div className="p-4 text-center space-y-2">
                              <span className="text-[8px] font-mono text-gray-400 block">Certificate ID: {reg.certificateId}</span>
                              <h5 className="text-[11px] font-bold text-gray-800">{reg.userName}</h5>
                              <p className="text-[9px] text-gray-500 leading-normal">
                                Successfully performed and registered the record attempt for:
                                <strong className="block text-gray-800 mt-1">{reg.eventTitle}</strong>
                              </p>

                              <div className="pt-2 border-t border-gray-150 flex justify-between items-center text-[9px] text-gray-400">
                                <span>Issued: {reg.certificateDistributedAt?.split('T')[0] || '2026-06-28'}</span>
                                <span className="text-yellow-600 font-extrabold flex items-center gap-1">
                                  <ShieldCheck className="w-3.5 h-3.5" /> Certified
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}


                {/* 9. NOTIFICATIONS LIST */}
                {currentPath === '/notifications' && (
                  <div className="space-y-3">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">
                      Recent System Notifications
                    </p>

                    <div className="space-y-2">
                      {notifications.map((notif) => (
                        <div 
                          key={notif.id}
                          onClick={() => {
                            setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
                          }}
                          className={`bg-white border p-3 rounded-xl shadow-3xs flex gap-3 transition-colors ${!notif.read ? 'border-l-4 border-l-orange-500 border-orange-100' : 'border-gray-150'}`}
                        >
                          <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${!notif.read ? 'bg-orange-50 text-orange-600' : 'bg-gray-100 text-gray-500'}`}>
                            <Bell className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                              <h4 className="text-[11px] font-bold text-gray-800 truncate">{notif.title}</h4>
                              <span className="text-[8px] text-gray-400">{notif.time}</span>
                            </div>
                            <p className="text-[10px] text-gray-500 mt-0.5 leading-normal">{notif.body}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}


                {/* 10. PAYMENT HISTORY */}
                {currentPath === '/payment-history' && (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-500 leading-normal px-1">
                      Complete transactional ledger of all registered record fees paid under this account.
                    </p>

                    {userRegistrations.length === 0 ? (
                      <div className="bg-white border border-gray-150 p-6 rounded-2xl text-center text-gray-400">
                        No transactions registered.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {userRegistrations.map((reg) => (
                          <div 
                            key={reg.id}
                            className="bg-white border border-gray-150 p-3 rounded-xl flex justify-between items-center gap-3 shadow-3xs"
                          >
                            <div className="min-w-0">
                              <h5 className="text-[11px] font-bold text-gray-800 truncate leading-tight">{reg.eventTitle}</h5>
                              <span className="text-[8px] text-gray-400 font-semibold block mt-0.5">
                                Ref ID: {reg.id} • {reg.paymentMethod || 'Direct Gateway'}
                              </span>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-[11px] font-black text-gray-900 block">₹{reg.amount}</span>
                              <span className="text-[9px] text-emerald-600 font-extrabold uppercase mt-0.5 block">SUCCESS</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}


                {/* 11. PROFILE SCREEN */}
                {currentPath === '/profile' && (
                  <div className="space-y-4">
                    <div className="bg-white border border-orange-100 p-4 rounded-2xl shadow-2xs text-center space-y-3">
                      <div className="w-16 h-16 rounded-full bg-orange-100 text-[#F57C00] mx-auto flex items-center justify-center font-black text-2xl border-2 border-orange-200 shadow-xs uppercase">
                        {currentUser?.name.charAt(0) || 'P'}
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-bold text-gray-900">{currentUser?.name || 'Participant Profile'}</h4>
                        <span className="bg-orange-50 text-[#F57C00] text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase mt-1 inline-block">
                          {currentUser?.role || 'Contestant'}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white border border-gray-150 p-4 rounded-2xl space-y-3">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-2">Contestant Credentials</h4>
                      
                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="block text-gray-400 font-bold text-[10px] uppercase">Registered Email</span>
                          <span className="font-bold text-gray-800">{currentUser?.email || 'johndoe@gmail.com'}</span>
                        </div>
                        <div>
                          <span className="block text-gray-400 font-bold text-[10px] uppercase">Mobile Number</span>
                          <span className="font-bold text-gray-800">{currentUser?.phone || '+91 98765 43210'}</span>
                        </div>
                        <div>
                          <span className="block text-gray-400 font-bold text-[10px] uppercase">Academy/Team association</span>
                          <span className="font-bold text-gray-800">{currentUser?.academyName || 'None (Individual)'}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (onLogOut) {
                          onLogOut();
                        }
                      }}
                      className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2.5 rounded-xl cursor-pointer text-xs transition-colors flex items-center justify-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out from Firebase</span>
                    </button>
                  </div>
                )}


                {/* 12. SETTINGS PAGE */}
                {currentPath === '/settings' && (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-500 leading-normal px-1">
                      Customize local Dart runtime options for haptics, state persistence, and Firebase offline queues.
                    </p>

                    <div className="bg-white border border-gray-150 rounded-2xl overflow-hidden divide-y divide-gray-100">
                      <div className="p-3.5 flex justify-between items-center text-xs">
                        <div>
                          <span className="font-bold text-gray-800 block">Haptic Feedback</span>
                          <span className="text-[10px] text-gray-400">Vibrate on transaction confirm</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={hapticFeedback}
                          onChange={(e) => setHapticFeedback(e.target.checked)}
                          className="accent-[#F57C00] cursor-pointer"
                        />
                      </div>

                      <div className="p-3.5 flex justify-between items-center text-xs">
                        <div>
                          <span className="font-bold text-gray-800 block">Offline Synchronization</span>
                          <span className="text-[10px] text-gray-400">Cache offline Firestore logs</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={offlineSync}
                          onChange={(e) => setOfflineSync(e.target.checked)}
                          className="accent-[#F57C00] cursor-pointer"
                        />
                      </div>

                      <div className="p-3.5 flex justify-between items-center text-xs">
                        <div>
                          <span className="font-bold text-gray-800 block">Firebase Document Cache</span>
                          <span className="text-[10px] text-gray-400">Keep pre-seeded assets</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={firebaseCache}
                          onChange={(e) => setFirebaseCache(e.target.checked)}
                          className="accent-[#F57C00] cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                )}


                {/* 13. HELP CENTER & SUPPORT */}
                {currentPath === '/help' && (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-500 leading-normal px-1">
                      Need help regarding your record validation or slot schedules? Lodge a live ticket below to alert administrators.
                    </p>

                    {/* FAQ accordion mock */}
                    <div className="bg-white border border-gray-150 p-3 rounded-xl space-y-2.5">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Frequently Asked Questions</h4>
                      <div className="space-y-1.5 text-[11px] leading-relaxed text-gray-600">
                        <details className="cursor-pointer hover:text-[#F57C00]">
                          <summary className="font-bold text-gray-800">How do I print my world record certificate?</summary>
                          <p className="pl-3 text-[10px] text-gray-500 mt-0.5">
                            Once approved, a "Certificate" button appears on your registration record block under My Registrations. Click it to view a print-ready certified PDF document.
                          </p>
                        </details>
                        <details className="cursor-pointer hover:text-[#F57C00]">
                          <summary className="font-bold text-gray-800">What if my ticket check-in fails at the gate?</summary>
                          <p className="pl-3 text-[10px] text-gray-500 mt-0.5">
                            Locate the nearest Help desk. Staff members can manually override the check-in status from their dedicated dashboards on the spot.
                          </p>
                        </details>
                      </div>
                    </div>

                    {/* Support message intake form */}
                    <div className="bg-white border border-gray-150 p-4 rounded-xl space-y-3">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Lodge Support Ticket</h4>
                      
                      {supportSubmitted ? (
                        <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg text-center text-xs space-y-1">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto" />
                          <span className="font-bold">Ticket Submitted Successfully!</span>
                          <p className="text-[10px]">Administrators will resolve this shortly.</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <textarea
                            placeholder="Detail your query or issue (e.g., Change allotted guitar shred slot to Stage B)..."
                            value={supportMessage}
                            onChange={(e) => setSupportMessage(e.target.value)}
                            rows={3}
                            className="w-full border border-gray-200 p-2 text-xs rounded-xl focus:outline-hidden focus:border-[#F57C00]"
                          />
                          <button
                            onClick={() => {
                              if (supportMessage.trim()) {
                                setSupportSubmitted(true);
                                if (logSystemAction) {
                                  logSystemAction('SUPPORT_TICKET_SUBMIT', `User lodged support ticket: ${supportMessage}`);
                                }
                              }
                            }}
                            className="w-full bg-[#F57C00] text-white py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-orange-600 transition-colors"
                          >
                            <Send className="w-4 h-4" />
                            <span>Send Support Ticket</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                  </>
                )}

              </motion.div>
            </AnimatePresence>

          </div>

          {/* Bottom Navigation Bar */}
          <div className="bg-white border-t border-orange-100 py-2.5 px-4 flex justify-around items-center shrink-0 shadow-sm z-30">
            {[
              { route: '/home', label: 'Home', icon: Home },
              { route: '/events', label: 'Events', icon: Calendar },
              { route: '/qr', label: 'Pass', icon: QrCode },
              { route: '/certificates', label: 'Awards', icon: Award },
              { route: '/profile', label: 'Profile', icon: User }
            ].map((nav) => (
              <button
                key={nav.route}
                onClick={() => navigateTo(nav.route)}
                className="flex flex-col items-center gap-1 cursor-pointer group"
              >
                <div className={`p-1 rounded-xl transition-all ${currentPath === nav.route ? 'bg-orange-50 text-[#F57C00]' : 'text-gray-400 group-hover:text-gray-600'}`}>
                  <nav.icon className="w-5 h-5" />
                </div>
                <span className={`text-[8px] font-bold ${currentPath === nav.route ? 'text-[#F57C00]' : 'text-gray-400'}`}>
                  {nav.label}
                </span>
              </button>
            ))}
          </div>

        </div>

        {/* Home indicator bar (Simulated iOS/Android style) */}
        <div className="absolute bottom-1.5 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-slate-800 rounded-full z-50"></div>

      </div>

      <p className="text-[10px] text-gray-400 italic text-center mt-3 leading-normal max-w-[320px]">
        This high-fidelity Material Design 3 simulator demonstrates go_router state updates, real-time Firestore synchronization, dynamic QR check-ins, and support ticket management.
      </p>

    </div>
  );
}
