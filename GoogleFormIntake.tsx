import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, User, MapPin, ShieldCheck, Building, Calendar, 
  PhoneCall, CheckCircle, Save, AlertCircle, Upload, ArrowRight, ArrowLeft 
} from 'lucide-react';

interface GoogleFormIntakeProps {
  onFormSubmit: (formData: any) => void;
  sheetsRecords: any[];
}

export default function GoogleFormIntake({ onFormSubmit, sheetsRecords }: GoogleFormIntakeProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [autosaveTime, setAutosaveTime] = useState<string>('');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [newRegId, setNewRegId] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Form State
  const [form, setForm] = useState({
    // Section 1: Participant Type & Event
    participantType: 'Individual',
    eventCategory: 'Instrumental Speed',
    eventSubCategory: 'Guitar Shredding',
    languagePreference: 'English',

    // Section 2: Personal Information
    fullName: '',
    guardianName: '',
    dob: '',
    age: '',
    gender: 'Male',
    mobileNumber: '',
    whatsappNumber: '',
    emailAddress: '',
    profilePhoto: null as File | null,
    profilePhotoName: '',

    // Section 3: Address
    country: 'India',
    state: '',
    district: '',
    city: '',
    pinCode: '',
    completeAddress: '',

    // Section 4: Identity Verification
    aadhaarNumber: '',
    govIdFile: null as File | null,
    govIdFileName: '',
    studentId: '',
    academyIdInput: '',

    // Section 5: Academy Information
    academyName: '',
    academyCode: '',
    coachName: '',
    coordinatorName: '',
    academyContactNumber: '',

    // Section 6: Event Details
    eventName: 'Fastest Guitar Shredding (16th notes at 250 BPM)',
    preferredTimeSlot: '09:00 AM - 12:00 PM',
    previousParticipation: 'No',
    specialRequirements: '',

    // Section 7: Emergency Contact
    emergencyName: '',
    emergencyRelationship: 'Father',
    emergencyPhone: '',
    medicalConditions: '',

    // Section 8: Declaration
    termsAccepted: false,
    privacyAccepted: false,
    photoConsentAccepted: false,
    conductAccepted: false
  });

  // Autosave Draft to Local Storage
  useEffect(() => {
    const draft = localStorage.getItem('google-form-draft');
    if (draft) {
      try {
        const parsedDraft = JSON.parse(draft);
        // Omit file handles but restore string values
        setForm(prev => ({ ...prev, ...parsedDraft }));
        const now = new Date();
        setAutosaveTime(now.toLocaleTimeString());
      } catch (e) {
        console.error('Failed to parse draft', e);
      }
    }
  }, []);

  const saveDraft = (updatedForm: typeof form) => {
    const { profilePhoto, govIdFile, ...serializableForm } = updatedForm;
    localStorage.setItem('google-form-draft', JSON.stringify(serializableForm));
    const now = new Date();
    setAutosaveTime(now.toLocaleTimeString());
  };

  const handleInputChange = (field: keyof typeof form, value: any) => {
    const updatedForm = { ...form, [field]: value };
    
    // Auto-calculate age from DOB if DOB is changed
    if (field === 'dob') {
      const birthDate = new Date(value);
      if (!isNaN(birthDate.getTime())) {
        const diff = Date.now() - birthDate.getTime();
        const ageDate = new Date(diff);
        const calculatedAge = Math.abs(ageDate.getUTCFullYear() - 1970);
        updatedForm.age = calculatedAge.toString();
      }
    }

    setForm(updatedForm);
    saveDraft(updatedForm);

    // Clear validation error when user edits
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  // Simulated File Upload handler
  const handleFileUpload = (field: 'profilePhoto' | 'govIdFile', file: File | null) => {
    if (!file) return;

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert(`File "${file.name}" is too large. Maximum allowed size is 5MB.`);
      return;
    }

    // Validate accepted formats
    const acceptedImageTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    const acceptedDocTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    const isImage = acceptedImageTypes.includes(file.type);
    const isDoc = acceptedDocTypes.includes(file.type);

    if (field === 'profilePhoto' && !isImage) {
      alert('Only JPEG, JPG, and PNG images are accepted for Profile Photo.');
      return;
    }
    if (field === 'govIdFile' && !isDoc) {
      alert('Only JPEG, JPG, PNG, and PDF files are accepted for Government ID.');
      return;
    }

    const updatedForm = {
      ...form,
      [field]: file,
      [`${field}Name`]: file.name
    };
    setForm(updatedForm);
    saveDraft(updatedForm);
  };

  // Validations per Section
  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      // Step 1 check
      if (!form.participantType) errors.participantType = 'Please select participant type.';
    }

    if (step === 2) {
      // Step 2: Personal Details
      if (!form.fullName.trim()) errors.fullName = 'Full Name is required.';
      if (!form.dob) errors.dob = 'Date of Birth is required.';
      if (!form.age || parseInt(form.age) <= 0) errors.age = 'A valid positive age is required.';
      if (parseInt(form.age) < 5 || parseInt(form.age) > 85) {
        errors.age = 'Age must be between 5 and 85 years for World Record attempts.';
      }
      if (!form.mobileNumber.trim()) errors.mobileNumber = 'Mobile Number is required.';
      else if (!/^\+?[0-9\s-]{10,15}$/.test(form.mobileNumber)) {
        errors.mobileNumber = 'Enter a valid 10-15 digit Mobile Number.';
      }
      
      // Email validation
      if (!form.emailAddress.trim()) errors.emailAddress = 'Email Address is required.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.emailAddress)) {
        errors.emailAddress = 'Enter a valid Email Address.';
      }

      // Check Duplicates in Sheets database simulation
      const duplicateEmail = sheetsRecords.some(r => r.email?.toLowerCase() === form.emailAddress.toLowerCase());
      const duplicateMobile = sheetsRecords.some(r => r.mobileNumber === form.mobileNumber || r.whatsapp === form.mobileNumber);
      if (duplicateEmail) errors.emailAddress = 'This Email is already registered in Google Sheets Database.';
      if (duplicateMobile) errors.mobileNumber = 'This Mobile Number is already registered.';
    }

    if (step === 3) {
      // Step 3: Address
      if (!form.state.trim()) errors.state = 'State is required.';
      if (!form.district.trim()) errors.district = 'District is required.';
      if (!form.city.trim()) errors.city = 'City is required.';
      if (!form.pinCode.trim()) errors.pinCode = 'PIN Code is required.';
      else if (!/^\d{5,6}$/.test(form.pinCode)) errors.pinCode = 'Enter a valid 5 or 6 digit PIN Code.';
      if (!form.completeAddress.trim()) errors.completeAddress = 'Complete Address is required.';
    }

    if (step === 4) {
      // Step 4: ID verification (Optional aadhaar but validate if provided)
      if (form.aadhaarNumber.trim() && !/^\d{12}$/.test(form.aadhaarNumber.trim())) {
        errors.aadhaarNumber = 'Aadhaar Number must be exactly 12 digits.';
      }
      if (form.aadhaarNumber.trim()) {
        const duplicateAadhaar = sheetsRecords.some(r => r.aadhaarNumber === form.aadhaarNumber);
        if (duplicateAadhaar) errors.aadhaarNumber = 'This Aadhaar Number is already registered.';
      }
    }

    if (step === 5) {
      // Step 5: Academy Information (Only if Academy role chosen or participantType is Academy)
      if (form.participantType === 'Academy') {
        if (!form.academyName.trim()) errors.academyName = 'Academy Name is required.';
        if (!form.academyCode.trim()) errors.academyCode = 'Academy Code is required.';
        if (!form.coachName.trim()) errors.coachName = 'Coach Name is required.';
        if (!form.academyContactNumber.trim()) errors.academyContactNumber = 'Academy Contact is required.';
      }
    }

    if (step === 7) {
      // Step 7: Emergency Contact
      if (!form.emergencyName.trim()) errors.emergencyName = 'Emergency Contact Name is required.';
      if (!form.emergencyPhone.trim()) errors.emergencyPhone = 'Emergency Phone Number is required.';
    }

    if (step === 8) {
      // Step 8: Declaration checkboxes
      if (!form.termsAccepted) errors.termsAccepted = 'You must accept the Terms and Conditions.';
      if (!form.privacyAccepted) errors.privacyAccepted = 'You must accept the Privacy Policy.';
      if (!form.photoConsentAccepted) errors.photoConsentAccepted = 'Photo & Video Consent is mandatory.';
      if (!form.conductAccepted) errors.conductAccepted = 'You must agree to the Code of Conduct.';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(8)) return;

    // Generate simulated registration ID: BS_REG_2026_XXXX
    const randomSuffix = Math.floor(10000 + Math.random() * 90000).toString();
    const regId = `BS_REG_2026_${randomSuffix}`;
    setNewRegId(regId);

    // Create the record payload for sheets
    const timestamp = new Date();
    const dateStr = timestamp.toLocaleDateString();
    const timeStr = timestamp.toLocaleTimeString();

    const newRecord = {
      registrationId: regId,
      registrationDate: dateStr,
      registrationTime: timeStr,
      approvalStatus: 'Pending Approval',
      paymentStatus: 'pending',
      qrStatus: 'Pending Sync',
      certificateStatus: 'Awaiting Run',
      participantType: form.participantType,
      eventName: form.eventName,
      category: form.eventCategory,
      subCategory: form.eventSubCategory,
      fullName: form.fullName,
      guardianName: form.guardianName,
      dateOfBirth: form.dob,
      age: parseInt(form.age) || 0,
      gender: form.gender,
      mobileNumber: form.mobileNumber,
      whatsapp: form.whatsappNumber || form.mobileNumber,
      email: form.emailAddress,
      country: form.country,
      state: form.state,
      district: form.district,
      city: form.city,
      address: form.completeAddress,
      pinCode: form.pinCode,
      academyName: form.academyName || 'None',
      coachName: form.coachName || 'None',
      emergencyContact: form.emergencyName,
      emergencyPhone: form.emergencyPhone,
      medicalNotes: form.medicalConditions || 'No critical history reported',
      documentVerification: form.govIdFileName ? 'Uploaded - Pending Review' : 'Missing Government ID',
      termsAccepted: 'Yes',
      firebaseUid: '', // Not synced until approved
      assignedSlot: 'Not Assigned',
      attendanceStatus: 'Absent',
      certificateNumber: '',
      remarks: 'Awaiting admin sheet verification'
    };

    onFormSubmit(newRecord);
    setFormSubmitted(true);
    localStorage.removeItem('google-form-draft'); // Clear draft after success
  };

  const handleResetForm = () => {
    setForm({
      participantType: 'Individual',
      eventCategory: 'Instrumental Speed',
      eventSubCategory: 'Guitar Shredding',
      languagePreference: 'English',
      fullName: '',
      guardianName: '',
      dob: '',
      age: '',
      gender: 'Male',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      profilePhoto: null,
      profilePhotoName: '',
      country: 'India',
      state: '',
      district: '',
      city: '',
      pinCode: '',
      completeAddress: '',
      aadhaarNumber: '',
      govIdFile: null,
      govIdFileName: '',
      studentId: '',
      academyIdInput: '',
      academyName: '',
      academyCode: '',
      coachName: '',
      coordinatorName: '',
      academyContactNumber: '',
      eventName: 'Fastest Guitar Shredding (16th notes at 250 BPM)',
      preferredTimeSlot: '09:00 AM - 12:00 PM',
      previousParticipation: 'No',
      specialRequirements: '',
      emergencyName: '',
      emergencyRelationship: 'Father',
      emergencyPhone: '',
      medicalConditions: '',
      termsAccepted: false,
      privacyAccepted: false,
      photoConsentAccepted: false,
      conductAccepted: false
    });
    setFormSubmitted(false);
    setCurrentStep(1);
  };

  const stepIcons = [
    <FileText className="w-4 h-4" />,
    <User className="w-4 h-4" />,
    <MapPin className="w-4 h-4" />,
    <ShieldCheck className="w-4 h-4" />,
    <Building className="w-4 h-4" />,
    <Calendar className="w-4 h-4" />,
    <PhoneCall className="w-4 h-4" />,
    <FileText className="w-4 h-4" />
  ];

  const stepTitles = [
    "Participant Type",
    "Personal Info",
    "Address Details",
    "Identity & Verif",
    "Academy Info",
    "Event Details",
    "Emergency Contact",
    "Declaration"
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6" id="google-form-intake-root">
      
      {/* Google Forms Header Mockup */}
      <div className="bg-[#673AB7] rounded-2xl h-3 relative overflow-hidden shadow-xs shrink-0" />

      {/* Form Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6 text-left relative">
        
        {/* Autosave Banner */}
        <div className="flex justify-between items-center bg-[#F3E5F5] border border-[#E1BEE7] px-4 py-2 rounded-xl text-xs text-[#4A148C]">
          <div className="flex items-center gap-1.5 font-semibold">
            <Save className="w-3.5 h-3.5" />
            <span>Google Forms Portal</span>
          </div>
          {autosaveTime ? (
            <span className="italic text-[10px]">Draft autosaved at {autosaveTime}</span>
          ) : (
            <span className="text-[10px]">Autosave enabled</span>
          )}
        </div>

        {!formSubmitted ? (
          <div className="space-y-6">
            
            {/* Title Block */}
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#212121] tracking-tight">
                BS ROCK Connect Registration Form
              </h1>
              <p className="text-gray-500 text-xs mt-1 leading-relaxed">
                Official intake platform for participants and academy delegations. Submissions are dynamically logged to the **Google Sheets Operations Database** for review. Approved participants will sync directly to the Live production Firebase database.
              </p>
            </div>

            {/* Stepper Progress Grid */}
            <div className="hidden md:grid grid-cols-8 gap-1.5 pt-2">
              {stepTitles.map((title, idx) => {
                const stepNum = idx + 1;
                const isActive = currentStep === stepNum;
                const isCompleted = currentStep > stepNum;
                return (
                  <div key={idx} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${isActive ? 'bg-[#673AB7] border-transparent text-white ring-2 ring-purple-100' : isCompleted ? 'bg-purple-100 border-transparent text-[#673AB7]' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                        {stepIcons[idx]}
                      </div>
                      {idx < 7 && <div className={`flex-1 h-0.5 ${isCompleted ? 'bg-purple-100' : 'bg-gray-50'}`} />}
                    </div>
                    <span className={`block text-[8px] font-bold tracking-wider uppercase truncate ${isActive ? 'text-[#673AB7]' : 'text-gray-400'}`}>
                      {title}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Mobile step progress indicator */}
            <div className="md:hidden flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-100">
              <span className="text-xs font-bold text-gray-700">Section {currentStep} of 8: <span className="text-[#673AB7]">{stepTitles[currentStep-1]}</span></span>
              <span className="text-xs text-gray-400 font-mono font-bold">{Math.round((currentStep / 8) * 100)}%</span>
            </div>

            {/* STEP CONTENT SWITCHER */}
            <div className="pt-4 border-t border-gray-100 min-h-[350px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  
                  {/* STEP 1: Participant Type & Event Selection */}
                  {currentStep === 1 && (
                    <div className="space-y-4">
                      <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100/30">
                        <h3 className="text-xs font-bold text-[#673AB7] uppercase tracking-wider mb-1">Step 1: Configuration</h3>
                        <p className="text-gray-500 text-[11px]">Select your category options below. These define validation schemas dynamically.</p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-2">Participant Type *</label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {['Individual', 'Academy', 'Group'].map(type => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => handleInputChange('participantType', type)}
                              className={`p-4 rounded-xl border text-left transition-all ${form.participantType === type ? 'bg-purple-50/50 border-[#673AB7] ring-1 ring-purple-100' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
                            >
                              <div className="text-xs font-bold text-gray-800">{type} Registration</div>
                              <span className="text-[10px] text-gray-400 block mt-1">Register as {type.toLowerCase()} roster candidate.</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-2">Record Category *</label>
                          <select
                            value={form.eventCategory}
                            onChange={(e) => handleInputChange('eventCategory', e.target.value)}
                            className="w-full p-2.5 border border-gray-200 rounded-xl text-xs bg-white focus:ring-1 focus:ring-purple-500"
                          >
                            <option value="Instrumental Speed">Instrumental Speed</option>
                            <option value="Percussion Speed">Percussion Speed</option>
                            <option value="Endurance & Stamina">Endurance & Stamina</option>
                            <option value="Vocal Performance">Vocal Performance</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-2">Sub Category *</label>
                          <select
                            value={form.eventSubCategory}
                            onChange={(e) => handleInputChange('eventSubCategory', e.target.value)}
                            className="w-full p-2.5 border border-gray-200 rounded-xl text-xs bg-white focus:ring-1 focus:ring-purple-500"
                          >
                            <option value="Guitar Shredding">Guitar Shredding</option>
                            <option value="Drum Rolling">Drum Rolling</option>
                            <option value="Endurance Headbang">Endurance Headbang</option>
                            <option value="Scream & Growl Vocal">Scream & Growl Vocal</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-2">Language Preference *</label>
                        <div className="flex gap-4">
                          {['English', 'Hindi', 'Tamil', 'Telugu'].map(lang => (
                            <label key={lang} className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                              <input
                                type="radio"
                                name="langPref"
                                checked={form.languagePreference === lang}
                                onChange={() => handleInputChange('languagePreference', lang)}
                                className="w-4 h-4 text-purple-600 focus:ring-purple-500 border-gray-300"
                              />
                              <span>{lang}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 2: Personal Information */}
                  {currentStep === 2 && (
                    <div className="space-y-4">
                      <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100/30">
                        <h3 className="text-xs font-bold text-[#673AB7] uppercase tracking-wider mb-1">Step 2: Personal Identification</h3>
                        <p className="text-gray-500 text-[11px]">Inputs are run against duplicate filters inside Google Sheets records immediately.</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Candidate Full Name *</label>
                          <input
                            type="text"
                            required
                            value={form.fullName}
                            onChange={(e) => handleInputChange('fullName', e.target.value)}
                            placeholder="Same as Government ID document"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.fullName && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.fullName}</p>}
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Father / Guardian Name *</label>
                          <input
                            type="text"
                            required
                            value={form.guardianName}
                            onChange={(e) => handleInputChange('guardianName', e.target.value)}
                            placeholder="Full name of Father/Guardian"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Date of Birth *</label>
                          <input
                            type="date"
                            required
                            value={form.dob}
                            onChange={(e) => handleInputChange('dob', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.dob && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.dob}</p>}
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Calculated Age (Yrs)</label>
                          <input
                            type="number"
                            readOnly
                            disabled
                            value={form.age}
                            placeholder="Calculated automatically"
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs text-gray-500 font-bold"
                          />
                          {validationErrors.age && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.age}</p>}
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Gender *</label>
                          <select
                            value={form.gender}
                            onChange={(e) => handleInputChange('gender', e.target.value)}
                            className="w-full p-2 border border-gray-200 rounded-xl text-xs bg-white focus:ring-1 focus:ring-purple-500"
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Mobile Number (Duplicate Checked) *</label>
                          <input
                            type="text"
                            required
                            value={form.mobileNumber}
                            onChange={(e) => handleInputChange('mobileNumber', e.target.value)}
                            placeholder="e.g. +91 98450 12345"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.mobileNumber && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.mobileNumber}</p>}
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">WhatsApp Number (Optional)</label>
                          <input
                            type="text"
                            value={form.whatsappNumber}
                            onChange={(e) => handleInputChange('whatsappNumber', e.target.value)}
                            placeholder="Same as Mobile if left blank"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Email (Duplicate Checked) *</label>
                          <input
                            type="email"
                            required
                            value={form.emailAddress}
                            onChange={(e) => handleInputChange('emailAddress', e.target.value)}
                            placeholder="e.g. challenger@gmail.com"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.emailAddress && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.emailAddress}</p>}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Profile Photo Upload (Max 5MB - JPEG/PNG) *</label>
                        <div className="border-2 border-dashed border-gray-200 hover:border-purple-300 rounded-xl p-4 text-center cursor-pointer transition-colors bg-gray-50/30">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUpload('profilePhoto', e.target.files ? e.target.files[0] : null)}
                            className="hidden"
                            id="profile-upload"
                          />
                          <label htmlFor="profile-upload" className="cursor-pointer space-y-1.5 block">
                            <Upload className="w-5 h-5 text-gray-400 mx-auto" />
                            <p className="text-xs font-bold text-gray-700">
                              {form.profilePhotoName ? form.profilePhotoName : "Choose Photo or Drag here"}
                            </p>
                            <p className="text-[10px] text-gray-400">Supported types: JPG, JPEG, PNG. Max 5MB.</p>
                          </label>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 3: Address Information */}
                  {currentStep === 3 && (
                    <div className="space-y-4">
                      <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100/30">
                        <h3 className="text-xs font-bold text-[#673AB7] uppercase tracking-wider mb-1">Step 3: Location Details</h3>
                        <p className="text-gray-500 text-[11px]">Enter details for logistic slot allocation and certificate postage.</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Country *</label>
                          <input
                            type="text"
                            required
                            disabled
                            value={form.country}
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 text-gray-400 rounded-xl text-xs font-medium"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">State *</label>
                          <input
                            type="text"
                            required
                            value={form.state}
                            onChange={(e) => handleInputChange('state', e.target.value)}
                            placeholder="e.g. Karnataka"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.state && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.state}</p>}
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">District *</label>
                          <input
                            type="text"
                            required
                            value={form.district}
                            onChange={(e) => handleInputChange('district', e.target.value)}
                            placeholder="e.g. Bengaluru Urban"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.district && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.district}</p>}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">City / Town *</label>
                          <input
                            type="text"
                            required
                            value={form.city}
                            onChange={(e) => handleInputChange('city', e.target.value)}
                            placeholder="e.g. Whitefield"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.city && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.city}</p>}
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">PIN / Postal Code *</label>
                          <input
                            type="text"
                            required
                            value={form.pinCode}
                            onChange={(e) => handleInputChange('pinCode', e.target.value)}
                            placeholder="6-digit postal code"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.pinCode && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.pinCode}</p>}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Complete Delivery Address *</label>
                        <textarea
                          required
                          value={form.completeAddress}
                          onChange={(e) => handleInputChange('completeAddress', e.target.value)}
                          placeholder="Include door number, street name, landmarks"
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs h-20 resize-none"
                        />
                        {validationErrors.completeAddress && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.completeAddress}</p>}
                      </div>
                    </div>
                  )}

                  {/* STEP 4: Identity Verification */}
                  {currentStep === 4 && (
                    <div className="space-y-4">
                      <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100/30">
                        <h3 className="text-xs font-bold text-[#673AB7] uppercase tracking-wider mb-1">Step 4: Verification Identity</h3>
                        <p className="text-gray-500 text-[11px]">Secure verification before slot lock-in.</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Aadhaar Number (12 digits - Optional)</label>
                          <input
                            type="text"
                            value={form.aadhaarNumber}
                            onChange={(e) => handleInputChange('aadhaarNumber', e.target.value)}
                            placeholder="e.g. 1234 5678 9012"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.aadhaarNumber && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.aadhaarNumber}</p>}
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Government Issued ID Card Upload (JPEG/PNG/PDF) *</label>
                          <div className="border-2 border-dashed border-gray-200 hover:border-purple-300 rounded-xl p-3 text-center bg-gray-50/30 cursor-pointer">
                            <input
                              type="file"
                              accept="image/*,application/pdf"
                              onChange={(e) => handleFileUpload('govIdFile', e.target.files ? e.target.files[0] : null)}
                              className="hidden"
                              id="govid-upload"
                            />
                            <label htmlFor="govid-upload" className="cursor-pointer space-y-1 block">
                              <Upload className="w-4 h-4 text-gray-400 mx-auto" />
                              <p className="text-[11px] font-bold text-gray-700">
                                {form.govIdFileName ? form.govIdFileName : "Upload ID (Pan, License, Aadhaar, Passport)"}
                              </p>
                              <p className="text-[9px] text-gray-400">JPEG, PNG, PDF. Max 5MB.</p>
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-gray-50 pt-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Student ID card number (Optional)</label>
                          <input
                            type="text"
                            value={form.studentId}
                            onChange={(e) => handleInputChange('studentId', e.target.value)}
                            placeholder="If enrolled in school / college"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Academy Registered License ID (If Applicable)</label>
                          <input
                            type="text"
                            value={form.academyIdInput}
                            onChange={(e) => handleInputChange('academyIdInput', e.target.value)}
                            placeholder="e.g. ACM-2026-99"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 5: Academy Information */}
                  {currentStep === 5 && (
                    <div className="space-y-4">
                      <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100/30">
                        <h3 className="text-xs font-bold text-[#673AB7] uppercase tracking-wider mb-1">Step 5: Academy Roster Information</h3>
                        <p className="text-gray-500 text-[11px]">Fill this section if registering under academy affiliation. (Optional for Individual/Group)</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Academy Name {form.participantType === 'Academy' && '*'}</label>
                          <input
                            type="text"
                            value={form.academyName}
                            onChange={(e) => handleInputChange('academyName', e.target.value)}
                            placeholder="e.g. Rock Star Academy"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.academyName && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.academyName}</p>}
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Academy Code / License {form.participantType === 'Academy' && '*'}</label>
                          <input
                            type="text"
                            value={form.academyCode}
                            onChange={(e) => handleInputChange('academyCode', e.target.value)}
                            placeholder="e.g. BSA-992"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.academyCode && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.academyCode}</p>}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Chief Coach Name {form.participantType === 'Academy' && '*'}</label>
                          <input
                            type="text"
                            value={form.coachName}
                            onChange={(e) => handleInputChange('coachName', e.target.value)}
                            placeholder="Head training coach"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Roster Coordinator Name</label>
                          <input
                            type="text"
                            value={form.coordinatorName}
                            onChange={(e) => handleInputChange('coordinatorName', e.target.value)}
                            placeholder="Operational focal representative"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Academy Official contact {form.participantType === 'Academy' && '*'}</label>
                          <input
                            type="text"
                            value={form.academyContactNumber}
                            onChange={(e) => handleInputChange('academyContactNumber', e.target.value)}
                            placeholder="Academy emergency landline / mobile"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 6: Event Details */}
                  {currentStep === 6 && (
                    <div className="space-y-4">
                      <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100/30">
                        <h3 className="text-xs font-bold text-[#673AB7] uppercase tracking-wider mb-1">Step 6: Event Specific Choices</h3>
                        <p className="text-gray-500 text-[11px]">Configure schedules and requirements for your performance slot.</p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Target Record Attempt Event *</label>
                        <select
                          value={form.eventName}
                          onChange={(e) => handleInputChange('eventName', e.target.value)}
                          className="w-full p-2.5 border border-gray-200 rounded-xl text-xs bg-white focus:ring-1 focus:ring-purple-500 font-bold"
                        >
                          <option value="Fastest Guitar Shredding (16th notes at 250 BPM)">Fastest Guitar Shredding (16th notes at 250 BPM)</option>
                          <option value="Most Single Stroke Drum Rolls in 60 Seconds">Most Single Stroke Drum Rolls in 60 Seconds</option>
                          <option value="Longest Continuous Headbang Challenge">Longest Continuous Headbang Challenge</option>
                          <option value="Youngest Heavy Metal Vocalist (Growl & Scream)">Youngest Heavy Metal Vocalist (Growl & Scream)</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Preferred Attempt Slot *</label>
                          <select
                            value={form.preferredTimeSlot}
                            onChange={(e) => handleInputChange('preferredTimeSlot', e.target.value)}
                            className="w-full p-2.5 border border-gray-200 rounded-xl text-xs bg-white focus:ring-1 focus:ring-purple-500"
                          >
                            <option value="09:00 AM - 12:00 PM">09:00 AM - 12:00 PM (Morning Slot)</option>
                            <option value="01:00 PM - 04:00 PM">01:00 PM - 04:00 PM (Afternoon Slot)</option>
                            <option value="05:00 PM - 08:00 PM">05:00 PM - 08:00 PM (Evening Slot)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Have you participated in world record attempts before? *</label>
                          <div className="flex gap-6 mt-2">
                            {['Yes', 'No'].map(val => (
                              <label key={val} className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                                <input
                                  type="radio"
                                  name="prevPart"
                                  checked={form.previousParticipation === val}
                                  onChange={() => handleInputChange('previousParticipation', val)}
                                  className="w-4 h-4 text-[#673AB7] focus:ring-purple-500"
                                />
                                <span>{val}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Special Technical / Medical Accommodations (If any)</label>
                        <textarea
                          value={form.specialRequirements}
                          onChange={(e) => handleInputChange('specialRequirements', e.target.value)}
                          placeholder="e.g. Left-handed guitar stand, certified noise cancelling monitors, stool required..."
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs h-16 resize-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 7: Emergency Contact & Medical */}
                  {currentStep === 7 && (
                    <div className="space-y-4">
                      <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100/30">
                        <h3 className="text-xs font-bold text-[#673AB7] uppercase tracking-wider mb-1">Step 7: Safety & Emergency Protocols</h3>
                        <p className="text-gray-500 text-[11px]">Mandatory emergency point of contact details.</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Emergency Contact Person Name *</label>
                          <input
                            type="text"
                            required
                            value={form.emergencyName}
                            onChange={(e) => handleInputChange('emergencyName', e.target.value)}
                            placeholder="Full Name"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.emergencyName && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.emergencyName}</p>}
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Relationship to Candidate *</label>
                          <select
                            value={form.emergencyRelationship}
                            onChange={(e) => handleInputChange('emergencyRelationship', e.target.value)}
                            className="w-full p-2 border border-gray-200 rounded-xl text-xs bg-white focus:ring-1 focus:ring-purple-500"
                          >
                            <option value="Father">Father</option>
                            <option value="Mother">Mother</option>
                            <option value="Guardian">Guardian</option>
                            <option value="Spouse">Spouse</option>
                            <option value="Coach">Coach</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Emergency Contact Phone *</label>
                          <input
                            type="text"
                            required
                            value={form.emergencyPhone}
                            onChange={(e) => handleInputChange('emergencyPhone', e.target.value)}
                            placeholder="24x7 active emergency number"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
                          />
                          {validationErrors.emergencyPhone && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.emergencyPhone}</p>}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Critical Medical Conditions / Allergies (Optional)</label>
                        <textarea
                          value={form.medicalConditions}
                          onChange={(e) => handleInputChange('medicalConditions', e.target.value)}
                          placeholder="e.g. Asthma, cardiac restrictions, epilepsy, diabetic monitoring required"
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs h-16 resize-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 8: Declaration */}
                  {currentStep === 8 && (
                    <div className="space-y-4">
                      <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100/30">
                        <h3 className="text-xs font-bold text-[#673AB7] uppercase tracking-wider mb-1">Step 8: Declarations & Code of Conduct</h3>
                        <p className="text-gray-500 text-[11px]">Acknowledge standard safety guidelines and consent terms.</p>
                      </div>

                      <div className="space-y-3 pt-2 text-xs">
                        <label className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.termsAccepted}
                            onChange={(e) => handleInputChange('termsAccepted', e.target.checked)}
                            className="mt-0.5 w-4 h-4 text-[#673AB7] border-gray-300 rounded-sm focus:ring-purple-500"
                          />
                          <div>
                            <span className="font-bold text-gray-800">Accept Terms & Conditions *</span>
                            <p className="text-[10px] text-gray-400 mt-0.5 leading-normal">I hereby declare that all information entered is true to the best of my knowledge. I will comply with BS ROCK World Records attempt guidelines.</p>
                            {validationErrors.termsAccepted && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.termsAccepted}</p>}
                          </div>
                        </label>

                        <label className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.privacyAccepted}
                            onChange={(e) => handleInputChange('privacyAccepted', e.target.checked)}
                            className="mt-0.5 w-4 h-4 text-[#673AB7] border-gray-300 rounded-sm focus:ring-purple-500"
                          />
                          <div>
                            <span className="font-bold text-gray-800">Privacy Policy Compliance *</span>
                            <p className="text-[10px] text-gray-400 mt-0.5 leading-normal">I consent to secure processing and verification of my details and uploaded government documents in Google Sheets and Firestore database systems.</p>
                            {validationErrors.privacyAccepted && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.privacyAccepted}</p>}
                          </div>
                        </label>

                        <label className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.photoConsentAccepted}
                            onChange={(e) => handleInputChange('photoConsentAccepted', e.target.checked)}
                            className="mt-0.5 w-4 h-4 text-[#673AB7] border-gray-300 rounded-sm focus:ring-purple-500"
                          />
                          <div>
                            <span className="font-bold text-gray-800">Official Media Release Consent *</span>
                            <p className="text-[10px] text-gray-400 mt-0.5 leading-normal">I authorize BS ROCK World Records platform organizers to record, photograph, and broadcast my performance for auditing, media publication, and verification purposes.</p>
                            {validationErrors.photoConsentAccepted && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.photoConsentAccepted}</p>}
                          </div>
                        </label>

                        <label className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.conductAccepted}
                            onChange={(e) => handleInputChange('conductAccepted', e.target.checked)}
                            className="mt-0.5 w-4 h-4 text-[#673AB7] border-gray-300 rounded-sm focus:ring-purple-500"
                          />
                          <div>
                            <span className="font-bold text-gray-800">Official Code of Conduct Agreement *</span>
                            <p className="text-[10px] text-gray-400 mt-0.5 leading-normal">I agree to abide by sportsmanship standards and follow all stage instruction staff warnings. Any technical breach or non-compliance results in immediate disqualification.</p>
                            {validationErrors.conductAccepted && <p className="text-red-500 text-[10px] mt-1 font-semibold">{validationErrors.conductAccepted}</p>}
                          </div>
                        </label>
                      </div>
                    </div>
                  )}

                </motion.div>
              </AnimatePresence>
            </div>

            {/* Form Footer Buttons */}
            <div className="flex justify-between items-center pt-5 border-t border-gray-100">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              ) : (
                <div />
              )}

              {currentStep < 8 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-4 py-2 bg-[#673AB7] hover:bg-purple-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors ml-auto"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="submit"
                  onClick={handleSubmit}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl flex items-center gap-2 cursor-pointer shadow-md transition-all ml-auto"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>SUBMIT TO SHEET</span>
                </button>
              )}
            </div>

          </div>
        ) : (
          /* SUCCESS SCREEN MOCKUP */
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center py-10 space-y-6"
          >
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500">
              <CheckCircle className="w-10 h-10 text-emerald-600 animate-pulse" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-gray-900 font-display">Registration Form Logged Successfully!</h2>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Thank you! Your attempt registration has been submitted to the **Google Forms API** and appended to the **Google Sheets database** in real-time.
              </p>
            </div>

            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 max-w-md mx-auto text-left space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400 font-semibold">REGISTRATION ID:</span>
                <span className="font-mono font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded uppercase">{newRegId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-semibold">CANDIDATE:</span>
                <span className="font-bold text-gray-800">{form.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-semibold">EMAIL:</span>
                <span className="text-gray-700 font-medium">{form.emailAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-semibold">SHEET TAB:</span>
                <span className="text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded">Pending Approval 📥</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-gray-100 text-[10px] text-gray-400 italic">
                <span>Timestamp:</span>
                <span>{new Date().toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-4 justify-center pt-4">
              <button
                onClick={handleResetForm}
                className="px-4 py-2 border border-gray-200 text-gray-600 font-bold text-xs rounded-xl hover:bg-gray-50 cursor-pointer"
              >
                Submit Another Response
              </button>
              
              <div className="text-[11px] text-gray-400 flex items-center justify-center gap-1 bg-purple-50/50 px-3 py-1 rounded-full border border-purple-100/30">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                <span>Next step: Admin Sheet Approval</span>
              </div>
            </div>
          </motion.div>
        )}

      </div>

    </div>
  );
}
