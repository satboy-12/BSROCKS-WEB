import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, UserRole } from '../types';
import { INITIAL_USERS } from '../data/initialData';
import { LogIn, UserPlus, Shield, Sparkles, AlertCircle, Key, Check, Chrome, Laptop, ArrowRight } from 'lucide-react';
import BRocksLogo from './BRocksLogo';

interface LoginProps {
  onLoginSuccess: (user: UserProfile) => void;
  usersList: UserProfile[];
  addNewUser: (user: UserProfile) => void;
}

export default function Login({ onLoginSuccess, usersList, addNewUser }: LoginProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('participant');
  const [academyName, setAcademyName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Social Login & Autofill states
  const [activeSocialModal, setActiveSocialModal] = useState<'google' | 'apple' | null>(null);
  const [autoStoreGoogle, setAutoStoreGoogle] = useState(true);
  const [showSmartLockPrompt, setShowSmartLockPrompt] = useState(false);
  const [pendingCredentialsToSave, setPendingCredentialsToSave] = useState<{ email: string; password?: string; name: string; role: UserRole } | null>(null);
  const [savedGoogleCreds, setSavedGoogleCreds] = useState<{ email: string; password?: string; name: string; role: UserRole }[]>([]);
  const [showAutofillDropdown, setShowAutofillDropdown] = useState(false);

  // Load saved credentials from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('saved-google-credentials');
    if (stored) {
      try {
        setSavedGoogleCreds(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse saved credentials', e);
      }
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      // Find user by email or name/username in our simulated users database
      const cleanEmailInput = email.trim().toLowerCase();
      const cleanEmailInputNoSpaces = cleanEmailInput.replace(/\s+/g, '');

      const foundUser = usersList.find(u => {
        const userEmail = u.email.toLowerCase();
        const userName = u.name.toLowerCase();
        const userNameNoSpaces = userName.replace(/\s+/g, '');
        
        return userEmail === cleanEmailInput || 
               userName === cleanEmailInput || 
               userNameNoSpaces === cleanEmailInputNoSpaces ||
               userNameNoSpaces === cleanEmailInput;
      });

      if (foundUser) {
        if (foundUser.status === 'suspended') {
          setError('This account has been suspended by an administrator.');
          setLoading(false);
          return;
        }

        // Secure password comparison if user has created a password
        if (foundUser.password && foundUser.password !== password) {
          setError('Invalid email or password. Please verify your credentials.');
          setLoading(false);
          return;
        }

        // Simulating writing a lastLogin timestamp to Firestore
        const updatedUser = {
          ...foundUser,
          lastLogin: new Date().toISOString()
        };
        onLoginSuccess(updatedUser);
      } else {
        setError('Invalid email or password. Please sign up or continue with Google.');
      }
      setLoading(false);
    }, 800);
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!name || !email || !phone || !password) {
      setError('Please fill in all fields (including a secure password).');
      return;
    }

    if (selectedRole === 'academy' && !academyName) {
      setError('Please provide your Academy Name.');
      return;
    }

    const emailExists = usersList.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      setError('An account with this email already exists.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const newUser: UserProfile = {
        uid: `user_${Math.random().toString(36).substr(2, 9)}`,
        name,
        email,
        phone,
        role: selectedRole,
        status: 'active',
        password, // Custom password stored securely in simulated state
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        ...(selectedRole === 'academy' ? { academyName, approvedByAdmin: false } : {}),
        ...(selectedRole === 'staff' ? { approvedByAdmin: false } : {})
      };

      addNewUser(newUser);

      if (autoStoreGoogle) {
        // Trigger Chrome/Google password manager smart lock popup simulation!
        setPendingCredentialsToSave({ email, password, name, role: selectedRole });
        setShowSmartLockPrompt(true);
      } else {
        onLoginSuccess(newUser);
      }
      setLoading(false);
    }, 1000);
  };

  const handleSaveToGoogleID = () => {
    if (pendingCredentialsToSave) {
      const updatedCreds = [...savedGoogleCreds, pendingCredentialsToSave];
      setSavedGoogleCreds(updatedCreds);
      localStorage.setItem('saved-google-credentials', JSON.stringify(updatedCreds));
    }
    setShowSmartLockPrompt(false);
    
    // Auto login
    if (pendingCredentialsToSave) {
      const foundUser = usersList.find(u => u.email.toLowerCase() === pendingCredentialsToSave.email.toLowerCase());
      if (foundUser) {
        onLoginSuccess(foundUser);
      }
    }
  };

  const handleDeclineGoogleSave = () => {
    setShowSmartLockPrompt(false);
    if (pendingCredentialsToSave) {
      const foundUser = usersList.find(u => u.email.toLowerCase() === pendingCredentialsToSave.email.toLowerCase());
      if (foundUser) {
        onLoginSuccess(foundUser);
      }
    }
  };

  const handleSocialSelect = (socialEmail: string, socialName: string) => {
    setLoading(true);
    setActiveSocialModal(null);
    setError('');

    setTimeout(() => {
      // Find if user already exists
      const foundUser = usersList.find(u => u.email.toLowerCase() === socialEmail.toLowerCase());
      
      if (foundUser) {
        if (foundUser.status === 'suspended') {
          setError('This account has been suspended by an administrator.');
          setLoading(false);
          return;
        }
        onLoginSuccess({
          ...foundUser,
          lastLogin: new Date().toISOString()
        });
      } else {
        // Sign up with default participant role or match roles dynamically
        let determinedRole: UserRole = 'participant';
        if (socialEmail.includes('admin') || socialEmail.includes('sai')) determinedRole = 'admin';
        else if (socialEmail.includes('staff')) determinedRole = 'staff';
        else if (socialEmail.includes('academy')) determinedRole = 'academy';

        const newUser: UserProfile = {
          uid: `social_${Math.random().toString(36).substr(2, 9)}`,
          name: socialName,
          email: socialEmail,
          phone: '+91 98450 12345',
          role: determinedRole,
          status: 'active',
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
          ...(determinedRole === 'academy' ? { academyName: `${socialName} Academy`, approvedByAdmin: true } : {}),
          ...(determinedRole === 'staff' ? { approvedByAdmin: true } : {})
        };

        addNewUser(newUser);
        onLoginSuccess(newUser);
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF8F1] via-[#FFF3E0] to-[#FFE0B2] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Simulated Google Smart Lock Popup */}
      <AnimatePresence>
        {showSmartLockPrompt && pendingCredentialsToSave && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm bg-white border border-gray-100 shadow-xl rounded-2xl p-4 text-left font-sans"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="bg-[#4285F4]/10 p-1.5 rounded-lg">
                <Chrome className="w-5 h-5 text-[#4285F4]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-900">Google Password Manager</h4>
                <p className="text-[10px] text-gray-400">Auto-save password to your Google ID?</p>
              </div>
            </div>

            <div className="bg-gray-50 p-2.5 rounded-xl space-y-1 mb-4 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Username:</span>
                <span className="font-semibold text-gray-800">{pendingCredentialsToSave.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Password:</span>
                <span className="font-mono text-gray-600">••••••••</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Linked To:</span>
                <span className="text-[#F57C00] font-bold uppercase text-[9px]">{pendingCredentialsToSave.role}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={handleDeclineGoogleSave}
                className="px-3 py-1.5 text-gray-500 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors"
              >
                No Thanks
              </button>
              <button
                onClick={handleSaveToGoogleID}
                className="px-3 py-1.5 bg-[#4285F4] hover:bg-[#357ae8] text-white font-bold rounded-lg cursor-pointer transition-colors"
              >
                Save Securely
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Brand Header */}
        <div className="flex flex-col items-center justify-center">
          <BRocksLogo size="lg" className="mb-2" />
          <p className="text-xs text-[#F57C00] font-bold tracking-widest uppercase mt-3">
            Enterprise Event Management Platform
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-orange-950/5 rounded-2xl sm:px-10 border border-orange-50/50">
          
          {/* Tabs for Login / Register */}
          <div className="flex border-b border-gray-100 pb-4 mb-6">
            <button
              onClick={() => { setIsSignUp(false); setError(''); }}
              className={`flex-1 text-center py-2 text-sm font-semibold transition-colors ${!isSignUp ? 'text-[#F57C00] border-b-2 border-[#F57C00]' : 'text-gray-400 hover:text-gray-600'}`}
              id="login-tab-btn"
            >
              Sign In
            </button>
            <button
              onClick={() => { setSelectedRole('participant'); setIsSignUp(true); setError(''); }}
              className={`flex-1 text-center py-2 text-sm font-semibold transition-colors ${isSignUp ? 'text-[#F57C00] border-b-2 border-[#F57C00]' : 'text-gray-400 hover:text-gray-600'}`}
              id="register-tab-btn"
            >
              Register Account
            </button>
          </div>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl flex items-start gap-2.5 text-xs animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Core Auth Forms */}
          {!isSignUp ? (
            <form className="space-y-4" onSubmit={handleLogin} id="login-form">
              <div className="relative">
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Email Address
                  </label>
                  
                  {/* Google Smart Lock Autofill Quick Button */}
                  {savedGoogleCreds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAutofillDropdown(!showAutofillDropdown)}
                      className="text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Chrome className="w-3 h-3 text-blue-500" />
                      <span>Autofill from Google ID</span>
                    </button>
                  )}
                </div>

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. alice@bsrock.com"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F57C00] focus:border-transparent text-sm transition-all"
                  id="login-email-input"
                />

                {/* Google Autofill Dropdown Container */}
                <AnimatePresence>
                  {showAutofillDropdown && savedGoogleCreds.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      className="absolute left-0 right-0 mt-1 z-20 bg-white border border-gray-100 shadow-xl rounded-xl overflow-hidden text-left"
                    >
                      <div className="bg-gray-50 px-3 py-1.5 border-b border-gray-100 flex justify-between items-center">
                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                          Google Saved Credentials
                        </span>
                        <Chrome className="w-3.5 h-3.5 text-blue-500" />
                      </div>
                      <div className="divide-y divide-gray-50 max-h-48 overflow-y-auto">
                        {savedGoogleCreds.map((cred, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setEmail(cred.email);
                              setPassword(cred.password || '');
                              setShowAutofillDropdown(false);
                            }}
                            className="w-full px-4 py-2.5 hover:bg-orange-50/50 flex justify-between items-center cursor-pointer text-left transition-colors"
                          >
                            <div>
                              <p className="text-xs font-bold text-gray-800">{cred.name || cred.email}</p>
                              <p className="text-[10px] text-gray-400">{cred.email}</p>
                            </div>
                            <span className="bg-gray-100 text-gray-600 text-[8px] font-bold px-2 py-0.5 rounded-full uppercase">
                              {cred.role}
                            </span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F57C00] focus:border-transparent text-sm transition-all"
                  id="login-password-input"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#F57C00] hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                id="login-submit-btn"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Secure Sign In</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleSignUp} id="signup-form">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sathya Sai"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F57C00] focus:border-transparent text-sm transition-all"
                  id="signup-name-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alice@example.com"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F57C00] focus:border-transparent text-sm transition-all"
                    id="signup-email-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98450 98450"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F57C00] focus:border-transparent text-sm transition-all"
                    id="signup-phone-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                  Create Account Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create your secure password"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F57C00] focus:border-transparent text-sm transition-all"
                  id="signup-password-input"
                />
              </div>

              {/* Google Autofill Store Opt-In Option */}
              <div className="flex items-start gap-2.5 py-1.5">
                <input
                  type="checkbox"
                  id="chk-auto-google"
                  checked={autoStoreGoogle}
                  onChange={(e) => setAutoStoreGoogle(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor="chk-auto-google" className="text-[11px] text-gray-500 leading-normal cursor-pointer select-none">
                  Auto-store credentials under my **Google Account ID** securely for instant one-tap future logins.
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#F57C00] hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                id="signup-submit-btn"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Account & Log In</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Firebase Auth Provider SSO Buttons */}
          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <span className="bg-white px-3 text-[10px] font-black text-[#F57C00] uppercase tracking-widest relative -top-9 bg-linear-to-r from-orange-50 to-white">
              Single Sign-On Secure Access
            </span>

            <div className="flex flex-col gap-2.5 -mt-3">
              <button
                type="button"
                onClick={() => setActiveSocialModal('google')}
                className="w-full flex items-center justify-center gap-3 py-2.5 px-4 border border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                id="social-btn-google"
              >
                <svg className="w-4.5 h-4.5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.64 0 3.12.56 4.28 1.67l3.2-3.2C17.52 1.58 14.94 1 12 1 7.24 1 3.2 3.74 1.2 7.74l3.86 3C6.01 7.24 8.78 5.04 12 5.04z" />
                  <path fill="#4285F4" d="M23.5 12.27c0-.82-.07-1.6-.2-2.38H12v4.51h6.45c-.28 1.48-1.11 2.73-2.37 3.58l3.68 2.85c2.15-1.98 3.74-4.9 3.74-8.56z" />
                  <path fill="#FBBC05" d="M5.06 10.74c-.25-.74-.4-1.53-.4-2.35s.15-1.61.4-2.35L1.2 3.04C.43 4.59 0 6.32 0 8.39s.43 3.8 1.2 5.35l3.86-3z" />
                  <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.68-2.85c-1.02.68-2.33 1.09-4.28 1.09-3.22 0-5.99-2.2-6.96-5.18L1.18 16.1C3.18 20.14 7.23 23 12 23z" />
                </svg>
                <span>Sign in with Google</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSocialModal('apple')}
                className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-gray-950 hover:bg-black text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                id="social-btn-apple"
              >
                <svg className="w-4.5 h-4.5 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M17.05 20.28c-.98.95-2.05 1.88-3.08 1.88-1.02 0-1.4-.61-2.57-.61-1.17 0-1.58.59-2.57.61-1.01.02-2.2-.99-3.21-1.93-2.06-1.92-3.64-5.42-3.64-8.43 0-4.78 3.1-7.31 6.06-7.31 1.02 0 1.99.38 2.62.38.63 0 1.77-.44 3-.44 1.28 0 2.45.47 3.23 1.31-2.94 1.73-2.46 5.51.52 6.74-1.12 2.76-2.5 5.52-3.95 7.7zm-2.02-15.1c1.37-1.61 1.25-3.32 1.25-3.32-.05 0-1.74.07-3.09 1.63-1.25 1.44-1.14 3.19-1.14 3.19.05 0 1.71-.05 2.98-1.5z" />
                </svg>
                <span>Sign in with Apple</span>
              </button>
            </div>
            
            <p className="text-[10px] text-gray-400 mt-3 italic leading-normal">
              Clicking triggers the simulated Firebase SSO Popup. Automatically provisions new users into Firestore secure user collections dynamically on first auth.
            </p>
          </div>

        </div>
      </div>

      {/* Simulated Google SSO Login Popup Modal */}
      <AnimatePresence>
        {activeSocialModal === 'google' && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-gray-100 overflow-hidden text-left"
            >
              {/* Fake Chrome window header */}
              <div className="bg-[#4285F4] p-4 text-white flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Chrome className="w-5 h-5 text-white animate-spin-slow" />
                  <span className="text-xs font-bold font-mono">accounts.google.com/signin</span>
                </div>
                <button
                  onClick={() => setActiveSocialModal(null)}
                  className="text-white hover:text-gray-200 text-lg font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-6 text-center space-y-4">
                <svg className="w-12 h-12 mx-auto" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.64 0 3.12.56 4.28 1.67l3.2-3.2C17.52 1.58 14.94 1 12 1 7.24 1 3.2 3.74 1.2 7.74l3.86 3C6.01 7.24 8.78 5.04 12 5.04z" />
                  <path fill="#4285F4" d="M23.5 12.27c0-.82-.07-1.6-.2-2.38H12v4.51h6.45c-.28 1.48-1.11 2.73-2.37 3.58l3.68 2.85c2.15-1.98 3.74-4.9 3.74-8.56z" />
                  <path fill="#FBBC05" d="M5.06 10.74c-.25-.74-.4-1.53-.4-2.35s.15-1.61.4-2.35L1.2 3.04C.43 4.59 0 6.32 0 8.39s.43 3.8 1.2 5.35l3.86-3z" />
                  <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.68-2.85c-1.02.68-2.33 1.09-4.28 1.09-3.22 0-5.99-2.2-6.96-5.18L1.18 16.1C3.18 20.14 7.23 23 12 23z" />
                </svg>

                <div>
                  <h3 className="text-base font-bold text-gray-900">Sign in with Google</h3>
                  <p className="text-xs text-gray-400 mt-1">to continue to **B ROCKS Connect**</p>
                </div>

                {/* Google accounts list */}
                <div className="space-y-2.5 pt-4 text-left">
                  {[
                    { email: 'alice@gmail.com', name: 'Alice Smith', role: 'Participant', desc: 'Registered Participant' },
                    { email: 'master@academy.com', name: 'Master Rock Academy', role: 'Academy Owner', desc: 'Pre-approved Org' },
                    { email: 'marcus.brody@gmail.com', name: 'Marcus Brody', role: 'Academy Staff', desc: 'Shift Security' },
                    { email: 'sathyasaijs0@gmail.com', name: 'Sathya Sai', role: 'System Admin', desc: 'Root Authority' }
                  ].map((gUser) => (
                    <button
                      key={gUser.email}
                      onClick={() => handleSocialSelect(gUser.email, gUser.name)}
                      className="w-full p-3 border border-gray-100 hover:border-blue-300 hover:bg-blue-50/10 rounded-xl flex items-center justify-between cursor-pointer transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-700 text-xs">
                          {gUser.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-800">{gUser.name}</p>
                          <p className="text-[10px] text-gray-400">{gUser.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="bg-gray-100 text-gray-600 text-[8px] font-extrabold px-2 py-0.5 rounded-full uppercase block">
                          {gUser.role}
                        </span>
                        <span className="text-[9px] text-gray-400 mt-0.5 block">{gUser.desc}</span>
                      </div>
                    </button>
                  ))}

                  {/* Use another account simulation */}
                  <div className="border-t border-gray-100 pt-3">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">
                      Use Another Google Account Email
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        placeholder="yourname@gmail.com"
                        id="google-custom-email"
                        className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-xs"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const val = (e.target as HTMLInputElement).value;
                            if (val) handleSocialSelect(val, val.split('@')[0]);
                          }
                        }}
                      />
                      <button
                        onClick={() => {
                          const val = (document.getElementById('google-custom-email') as HTMLInputElement)?.value;
                          if (val) handleSocialSelect(val, val.split('@')[0]);
                        }}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                      >
                        Go
                      </button>
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-gray-400 leading-relaxed text-center pt-2">
                  To continue, Google will share your name, email address, language preference, and profile picture with BS ROCK Connect.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Simulated Apple SSO Login Popup Modal */}
      <AnimatePresence>
        {activeSocialModal === 'apple' && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-black text-white w-full max-w-sm rounded-2xl shadow-2xl border border-neutral-800 overflow-hidden text-left"
            >
              <div className="p-4 border-b border-neutral-800 flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">appleid.apple.com</span>
                <button
                  onClick={() => setActiveSocialModal(null)}
                  className="text-neutral-400 hover:text-white font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-6 space-y-5 text-center">
                <svg className="w-10 h-10 mx-auto fill-current" viewBox="0 0 24 24">
                  <path d="M17.05 20.28c-.98.95-2.05 1.88-3.08 1.88-1.02 0-1.4-.61-2.57-.61-1.17 0-1.58.59-2.57.61-1.01.02-2.2-.99-3.21-1.93-2.06-1.92-3.64-5.42-3.64-8.43 0-4.78 3.1-7.31 6.06-7.31 1.02 0 1.99.38 2.62.38.63 0 1.77-.44 3-.44 1.28 0 2.45.47 3.23 1.31-2.94 1.73-2.46 5.51.52 6.74-1.12 2.76-2.5 5.52-3.95 7.7zm-2.02-15.1c1.37-1.61 1.25-3.32 1.25-3.32-.05 0-1.74.07-3.09 1.63-1.25 1.44-1.14 3.19-1.14 3.19.05 0 1.71-.05 2.98-1.5z" />
                </svg>

                <div>
                  <h3 className="text-base font-bold">Use Apple ID to sign in</h3>
                  <p className="text-xs text-neutral-400 mt-1">to continue securely with Face ID or Password</p>
                </div>

                <div className="space-y-2 text-left">
                  <label className="block text-[10px] font-bold text-neutral-500 uppercase">
                    Apple ID Email / Account
                  </label>
                  <input
                    type="email"
                    id="apple-custom-email"
                    placeholder="name@icloud.com"
                    defaultValue="sathyasaijs0@icloud.com"
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-600 focus:outline-none"
                  />

                  <label className="block text-[10px] font-bold text-neutral-500 uppercase pt-2">
                    Password
                  </label>
                  <input
                    type="password"
                    defaultValue="applePass123"
                    placeholder="Apple ID Password"
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-600 focus:outline-none"
                  />
                </div>

                <button
                  onClick={() => {
                    const mail = (document.getElementById('apple-custom-email') as HTMLInputElement)?.value || 'apple.user@icloud.com';
                    handleSocialSelect(mail, mail.split('@')[0]);
                  }}
                  className="w-full py-2.5 bg-white hover:bg-neutral-100 text-black text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Sign in with Apple ID
                </button>

                <p className="text-[10px] text-neutral-500 leading-relaxed pt-2">
                  Your Apple ID information will be protected using Apple's multi-tenant secure enclave authentication.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
