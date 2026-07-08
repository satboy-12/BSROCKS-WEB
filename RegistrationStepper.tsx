import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Check, ArrowRight, ArrowLeft, Upload, CreditCard, ShieldCheck, 
  Smartphone, User, Award, CheckCircle, FileText, RefreshCw, Calendar
} from 'lucide-react';
import Stepper, { Step } from './Stepper';
import { UserProfile, RecordEvent } from '../types';
import { QRCodeCanvas } from 'qrcode.react';

export interface RegistrationStepperProps {
  user: UserProfile;
  events: RecordEvent[];
  addRegistration: (eventId: string, amount: number, paymentMethod: string) => void;
  onComplete: () => void;
  onCancel: () => void;
}

export default function RegistrationStepper({
  user,
  events,
  addRegistration,
  onComplete,
  onCancel
}: RegistrationStepperProps) {
  // Step 1: Select Category and Event State
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  
  // Step 2: Personal Details State
  const [personalDetails, setPersonalDetails] = useState({
    name: user.name || '',
    email: user.email || '',
    phone: user.phone || '',
    age: '',
    gender: 'Male',
    city: '',
    experience: 'Beginner'
  });

  // Step 3: Document Upload / Payment State
  const [uploadedDoc, setUploadedDoc] = useState<File | null>(null);
  const [docName, setDocName] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>('UPI / GPay');
  const [paymentDone, setPaymentDone] = useState(false);
  
  // Card Details
  const [cardNo, setCardNo] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('State Bank of India');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');

  // Selected event object
  const selectedEvent = events.find(e => e.id === selectedEventId);
  const categories = ['All', ...Array.from(new Set(events.map(e => e.category)))];
  const filteredEvents = events.filter(e => selectedCategory === 'All' || e.category === selectedCategory);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setUploadedDoc(file);
      setDocName(file.name);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedDoc(file);
      setDocName(file.name);
    }
  };

  const triggerPaymentSimulation = () => {
    if (paymentMethod === 'UPI / GPay' && (!upiId || !upiId.includes('@'))) {
      alert('Please enter a valid UPI ID (e.g. user@okaxis)');
      return;
    }
    if (paymentMethod === 'Credit / Debit Card' && (!cardNo || !cardExpiry || !cardCvv || !cardName)) {
      alert('Please fill in all card details');
      return;
    }

    setIsProcessingPayment(true);
    setProcessingStatus('Securing socket with safe payment gate...');
    
    setTimeout(() => {
      setProcessingStatus('Verifying credentials & checking fraud signals...');
      setTimeout(() => {
        setProcessingStatus('Routing payment parameters...');
        setTimeout(() => {
          setIsProcessingPayment(false);
          setPaymentDone(true);
        }, 1000);
      }, 1000);
    }, 1000);
  };

  const handleFinalSubmit = () => {
    if (!selectedEventId) {
      alert('Please select an event in Step 1 first!');
      return;
    }
    if (!paymentDone) {
      alert('Please complete the mock payment simulation in Step 3 first!');
      return;
    }
    // Call props function to record registration in parent state / Firestore simulation
    addRegistration(selectedEventId, selectedEvent?.fee || 0, paymentMethod);
    onComplete();
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-2xl overflow-hidden max-w-4xl mx-auto text-left" id="registration-stepper-container">
      {/* Stepper Header */}
      <div className="bg-gradient-to-r from-orange-600 to-orange-500 p-6 text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black font-display tracking-tight uppercase">Event Registration Flow</h2>
          <p className="text-xs text-orange-100 mt-1">Register your details, submit proof of records, and complete the sandbox transaction.</p>
        </div>
        <button 
          onClick={onCancel}
          className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
        >
          Close Drawer
        </button>
      </div>

      <div className="p-6">
        <Stepper
          initialStep={1}
          backButtonText="Previous"
          nextButtonText="Next Step"
          footerClassName="border-t border-gray-50 pt-4 mt-6"
          backButtonProps={{
            className: "px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
          }}
          nextButtonProps={{
            className: "px-5 py-2.5 bg-[#F57C00] hover:bg-orange-600 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
          }}
          onFinalStepCompleted={handleFinalSubmit}
        >
          {/* Step 1: Select Category */}
          <Step>
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-50 pb-2">
                <div>
                  <h3 className="text-base font-extrabold text-gray-900 font-display uppercase tracking-tight">Step 1: Select Category & Discipline</h3>
                  <p className="text-xs text-gray-400">Choose a world-record category to list its specific competitive disciplines.</p>
                </div>
                <div className="flex gap-1.5 overflow-x-auto self-start sm:self-center">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${selectedCategory === cat ? 'bg-orange-500 border-transparent text-white' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-1">
                {filteredEvents.map(event => {
                  const isSelected = selectedEventId === event.id;
                  return (
                    <div
                      key={event.id}
                      onClick={() => setSelectedEventId(event.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                        isSelected 
                          ? 'border-orange-500 bg-orange-50/20 shadow-sm ring-1 ring-orange-500' 
                          : 'border-gray-100 hover:border-gray-200 bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-start">
                          <span className="bg-orange-100 text-[#F57C00] text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                            {event.category}
                          </span>
                          <span className="text-xs font-black text-gray-800 font-mono">₹{event.fee} Fee</span>
                        </div>
                        <h4 className="text-sm font-bold text-gray-900 mt-2 font-display leading-tight">{event.title}</h4>
                        <p className="text-xs text-gray-400 mt-1 line-clamp-2">{event.description}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between text-[11px] text-gray-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          <span>{event.date}</span>
                        </div>
                        <span className="font-semibold text-[#F57C00]">
                          {isSelected ? '✓ Selected' : 'Click to Select'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {!selectedEventId && (
                <div className="p-4 bg-amber-50 border border-amber-100 text-amber-800 text-xs font-semibold rounded-xl flex items-center gap-2">
                  <span>💡</span>
                  <span>Please select an event card from the list above to proceed to the next step.</span>
                </div>
              )}
            </div>
          </Step>

          {/* Step 2: Personal Details */}
          <Step>
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-extrabold text-gray-900 font-display uppercase tracking-tight">Step 2: Enter Participant Information</h3>
                <p className="text-xs text-gray-400">Fill in the competitive profiling details to sync your record pass files.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={personalDetails.name}
                      onChange={e => setPersonalDetails({ ...personalDetails, name: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-xs"
                      placeholder="Enter full name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    disabled
                    value={personalDetails.email}
                    className="w-full px-3 py-2 border border-gray-200 bg-gray-50 text-gray-400 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={personalDetails.phone}
                    onChange={e => setPersonalDetails({ ...personalDetails, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs font-mono"
                    placeholder="e.g. +91 9876543210"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Age</label>
                  <input
                    type="number"
                    required
                    value={personalDetails.age}
                    onChange={e => setPersonalDetails({ ...personalDetails, age: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs"
                    placeholder="Enter age (e.g. 24)"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Gender</label>
                  <select
                    value={personalDetails.gender}
                    onChange={e => setPersonalDetails({ ...personalDetails, gender: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 bg-white rounded-xl text-xs"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Home City / Location</label>
                  <input
                    type="text"
                    required
                    value={personalDetails.city}
                    onChange={e => setPersonalDetails({ ...personalDetails, city: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs"
                    placeholder="e.g. New Delhi, Delhi"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Experience Level</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Beginner', 'Amateur / Club', 'Elite Pro Athlete'].map(level => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPersonalDetails({ ...personalDetails, experience: level })}
                      className={`p-3 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${personalDetails.experience === level ? 'bg-[#F57C00] border-transparent text-white shadow-xs' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Step>

          {/* Step 3: Document Upload / Payment */}
          <Step>
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-extrabold text-gray-900 font-display uppercase tracking-tight">Step 3: Document Upload & Sandbox Payment</h3>
                <p className="text-xs text-gray-400">Upload identity document proofs and complete the secure gateway simulator.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
                {/* Drag and Drop Upload */}
                <div className="space-y-3">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Identity Proof Document (Mock Upload)</label>
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-5 text-center flex flex-col items-center justify-center h-[200px] transition-all cursor-pointer relative ${
                      isDragging 
                        ? 'border-orange-500 bg-orange-50/30' 
                        : uploadedDoc 
                          ? 'border-emerald-400 bg-emerald-50/10' 
                          : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="file"
                      id="step-doc-file"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    
                    {uploadedDoc ? (
                      <div className="space-y-2">
                        <div className="w-10 h-10 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                          <Check className="w-5 h-5" />
                        </div>
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-tight leading-none line-clamp-1">{docName}</h4>
                        <span className="text-[10px] text-gray-400 block font-mono">{(uploadedDoc.size / 1024).toFixed(1)} KB • Uploaded</span>
                        <span className="text-[10px] text-[#F57C00] underline font-bold mt-1 block">Drag or Click to Replace</span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Upload className="w-8 h-8 text-gray-300 mx-auto" />
                        <h4 className="text-xs font-bold text-gray-700 uppercase tracking-tight">Drag & Drop Identity Proof</h4>
                        <p className="text-[10px] text-gray-400 leading-normal max-w-[200px] mx-auto">Supports JPG, PNG, PDF formats up to 5MB size.</p>
                        <span className="text-[10px] text-[#F57C00] font-bold underline mt-1 block">or Browse Files</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Secure Gateway Payment simulation */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Gateway Payment Simulator</label>
                    {selectedEvent && (
                      <span className="text-xs font-black text-[#F57C00]">Total: ₹{selectedEvent.fee}.00</span>
                    )}
                  </div>

                  {paymentDone ? (
                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 h-[200px] flex flex-col justify-center items-center text-center space-y-2 animate-fade-in">
                      <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 shadow-sm">
                        <Check className="w-6 h-6 stroke-[3]" />
                      </div>
                      <h4 className="font-bold text-xs text-emerald-900 uppercase tracking-tight">Simulator Authorized Successfully</h4>
                      <p className="text-[10px] text-gray-500 leading-relaxed max-w-[250px]">
                        Transaction credentials signed securely. Ready to commit world-record challenger registration pass.
                      </p>
                    </div>
                  ) : isProcessingPayment ? (
                    <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 h-[200px] flex flex-col justify-center items-center text-center space-y-3">
                      <RefreshCw className="w-6 h-6 text-[#F57C00] animate-spin" />
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{processingStatus}</span>
                      <p className="text-[10px] text-gray-400 max-w-[200px]">Simulating full merchant webhook response pipelines...</p>
                    </div>
                  ) : (
                    <div className="bg-gray-50/40 border border-gray-100 rounded-2xl p-4 space-y-3 text-xs">
                      {/* Payment Mode Selector */}
                      <div className="flex gap-1">
                        {['UPI / GPay', 'Credit / Debit Card'].map(mode => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setPaymentMethod(mode)}
                            className={`flex-1 py-1.5 rounded-lg border text-[10px] font-bold text-center transition-all ${paymentMethod === mode ? 'bg-orange-500 border-transparent text-white' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>

                      {paymentMethod === 'UPI / GPay' ? (
                        <div className="space-y-2 text-left">
                          <input
                            type="text"
                            placeholder="VPA ID (e.g. alice@okaxis)"
                            value={upiId}
                            onChange={e => setUpiId(e.target.value)}
                            className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-mono"
                          />
                          <button
                            type="button"
                            onClick={triggerPaymentSimulation}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 rounded-lg transition-colors cursor-pointer text-[11px] uppercase tracking-wider"
                          >
                            Simulate UPI Payment
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-1.5 text-left">
                          <input
                            type="text"
                            placeholder="Cardholder Name"
                            value={cardName}
                            onChange={e => setCardName(e.target.value)}
                            className="w-full px-2.5 py-1 border border-gray-200 rounded-lg text-[11px]"
                          />
                          <input
                            type="text"
                            placeholder="Card Number"
                            value={cardNo}
                            maxLength={19}
                            onChange={(e) => setCardNo(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                            className="w-full px-2.5 py-1 border border-gray-200 rounded-lg text-[11px] font-mono"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              placeholder="MM/YY"
                              value={cardExpiry}
                              maxLength={5}
                              onChange={e => setCardExpiry(e.target.value)}
                              className="w-full px-2.5 py-1 border border-gray-200 rounded-lg text-[11px] font-mono"
                            />
                            <input
                              type="password"
                              placeholder="CVV"
                              value={cardCvv}
                              maxLength={3}
                              onChange={e => setCardCvv(e.target.value)}
                              className="w-full px-2.5 py-1 border border-gray-200 rounded-lg text-[11px] font-mono"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={triggerPaymentSimulation}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 rounded-lg transition-colors cursor-pointer text-[11px] uppercase tracking-wider mt-1"
                          >
                            Simulate Card Payment
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Step>

          {/* Step 4: Confirmation */}
          <Step>
            <div className="space-y-5">
              <div className="text-center space-y-2">
                <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mx-auto shadow-sm">
                  <CheckCircle className="w-8 h-8 stroke-[2.5] animate-pulse" />
                </div>
                <h3 className="text-lg font-black text-gray-900 font-display uppercase tracking-tight">Step 4: Verification Review</h3>
                <p className="text-xs text-gray-400 max-w-md mx-auto">Please confirm your verified profiling registry records before committing registration.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-gray-50/50 border border-gray-100 rounded-2xl p-4 space-y-3 text-xs text-left">
                  <h4 className="font-extrabold text-gray-700 uppercase tracking-wider border-b border-gray-100 pb-1.5">Profile & Documents Summary</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-gray-400 font-bold uppercase block text-[9px]">Competitor Name</span>
                      <span className="font-bold text-gray-800 text-xs">{personalDetails.name}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <div>
                        <span className="text-gray-400 font-bold uppercase block text-[9px]">Phone</span>
                        <span className="font-medium text-gray-700 font-mono">{personalDetails.phone}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 font-bold uppercase block text-[9px]">Age & Gender</span>
                        <span className="font-medium text-gray-700">{personalDetails.age} Yrs • {personalDetails.gender}</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold uppercase block text-[9px]">Experience Standard</span>
                      <span className="font-semibold text-[#F57C00]">{personalDetails.experience}</span>
                    </div>
                    {uploadedDoc && (
                      <div className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-emerald-100">
                        <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="text-[10px] font-semibold text-emerald-800 truncate">{uploadedDoc.name}</span>
                      </div>
                    )}
                  </div>
                </div>

                {selectedEvent && (
                  <div className="bg-orange-50/20 border border-orange-100 rounded-2xl p-4 flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
                    <div className="shrink-0">
                      <QRCodeCanvas 
                        value={`challenger-reg:${personalDetails.email}:${selectedEventId}`}
                        size={100}
                        level="Q"
                        includeMargin
                        className="rounded-xl border border-orange-100 p-1.5 bg-white shadow-xs"
                      />
                    </div>
                    <div className="flex-1 space-y-1">
                      <span className="bg-orange-100 text-[#F57C00] text-[9px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider">
                        Registered Discipline
                      </span>
                      <h4 className="text-xs font-black text-gray-900 leading-snug font-display uppercase">{selectedEvent.title}</h4>
                      <p className="text-[10px] text-gray-500 font-mono">Date: {selectedEvent.date} • ₹{selectedEvent.fee} Fee</p>
                      <div className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-md px-2 py-0.5 inline-block font-bold mt-1.5">
                        ✓ Gateway Simulation Completed
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {!paymentDone && (
                <div className="p-3 bg-amber-50 border border-amber-100 text-amber-800 text-[11px] rounded-xl font-semibold flex items-center gap-2 max-w-xl mx-auto">
                  <span>⚠️</span>
                  <span>Oops! You have not completed the Payment Simulator in Step 3. Please return and scan/pay to finish.</span>
                </div>
              )}
            </div>
          </Step>
        </Stepper>
      </div>
    </div>
  );
}
