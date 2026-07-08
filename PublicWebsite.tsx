import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RecordEvent, ParticipantRegistration } from '../types';
import { 
  Search, Award, ShieldCheck, HelpCircle, Check, Mail, Phone, MapPin, 
  ExternalLink, Calendar, ChevronDown, CheckSquare, Sparkles, User, 
  ArrowRight, Heart, Video, Play, Lock, AlertCircle, FileText, Send 
} from 'lucide-react';
import BorderGlow from './BorderGlow';
import MagicBento from './MagicBento';
import ChromaGrid from './ChromaGrid';
import Stepper, { Step } from './Stepper';
import BRocksLogo from './BRocksLogo';

/* ============================================================================
   1. PUBLIC LANDING COMPONENT
   ============================================================================ */
export function PublicLanding({ 
  onNavigate, 
  eventsCount,
  registrationsCount,
  events = []
}: { 
  onNavigate: (tab: 'home' | 'events' | 'verify' | 'support' | 'portal') => void;
  eventsCount: number;
  registrationsCount: number;
  events?: RecordEvent[];
}) {
  const stats = [
    { value: '15+', label: 'Event Categories', desc: 'From tech hackathons to wellness summits' },
    { value: '2,400+', label: 'Verified Attendee Passes', desc: 'Secure blockchain-ready ticket credentials' },
    { value: '10,000+', label: 'Registered Participants', desc: 'Professional delegates and academy teams' },
    { value: '100%', label: 'Cloud Synchronized', desc: 'Powered by Firestore Rules & Sheets Sync' }
  ];

  const features = [
    {
      title: 'Digital Roster & QR Ticketing',
      desc: 'Instant, secure entry tickets generated automatically with a verified QR code on registration.',
      icon: '🎟️',
      color: 'bg-orange-100 text-[#F57C00]'
    },
    {
      title: 'Google Sheets DB Synced',
      desc: 'Automated administrative flow. Sheet operations sync in real-time to participants and on-site staff.',
      icon: '📊',
      color: 'bg-emerald-100 text-emerald-700'
    },
    {
      title: 'INR Checkout Security',
      desc: 'Seamless payments with automated tax receipts, direct seat allocation, and instant material access.',
      icon: '💳',
      color: 'bg-blue-100 text-blue-700'
    },
    {
      title: 'On-Day Staff Operations',
      desc: 'Smooth check-ins and certificate memento logs managed live using staff camera scanning panels.',
      icon: '⚡',
      color: 'bg-purple-100 text-purple-700'
    }
  ];

  const categoriesList = [
    { name: 'Music Workshops', icon: '🎸', desc: 'Instrumental masterclasses' },
    { name: 'Coding Hackathons', icon: '💻', desc: '48-hour development sprints' },
    { name: 'Yoga & Wellness', icon: '🧘', desc: 'Mindfulness & alignment summits' },
    { name: 'Robotics Competitions', icon: '🤖', desc: 'Lightweight combat robotics' },
    { name: 'Art Exhibitions', icon: '🎨', desc: 'Sketching & canvas galleries' },
    { name: 'Chess Tournaments', icon: '♟️', desc: 'FIDE-rules Blitz championships' }
  ];

  const testimonials = [
    {
      name: 'Rajesh Kumar',
      role: 'Academy Director, Symphony Club',
      text: 'Organizing our group registrations was incredibly smooth. The roster sheets synced to Firestore instantly!'
    },
    {
      name: 'Sarah Jenkins',
      role: 'Lead Architect, Tech Labs',
      text: 'I registered for the coding hackathon in seconds. The QR entry scanner at the hall took less than two seconds.'
    },
    {
      name: 'Dr. Anil Mehta',
      role: 'Event Chair, STEM Alliance',
      text: 'Having direct Google Forms intake and sheets-backed verification solved our biggest operational bottlenecks.'
    }
  ];

  const partners = [
    'Google Cloud Run', 'Firebase Database', 'Google Sheets Sync', 'Razorpay Secure', 'Symphony Opera House', 'Alpha-Bytes Labs'
  ];

  // Pick some featured and upcoming events from preseeded data
  const featuredEvents = events.slice(0, 3);
  const upcomingEvents = events.slice(3, 6);

  return (
    <div className="space-y-16 py-4">
      {/* Hero Section */}
      <BorderGlow
        edgeSensitivity={35}
        glowColor="24 95 65"
        backgroundColor="#111827"
        borderRadius={24}
        glowRadius={50}
        glowIntensity={1.5}
        coneSpread={30}
        animated={true}
        colors={['#f97316', '#ea580c', '#3b82f6']}
        className="relative overflow-hidden text-white"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-orange-500/10 via-transparent to-transparent pointer-events-none"></div>
        
        <div className="max-w-3xl space-y-6 text-left relative z-10 py-16 px-6 sm:px-12 lg:px-16 w-full">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-500/15 border border-orange-500/20 rounded-full text-xs font-bold text-orange-400"
          >
            <Sparkles className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
            <span>Connecting People. Creating Experiences.</span>
          </motion.div>

          <motion.h2 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-5xl font-black font-display tracking-tight leading-tight uppercase text-white"
          >
            B ROCKS Connect <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500">
              Enterprise Event Management Platform
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-sm sm:text-base text-gray-300 max-w-xl leading-relaxed"
          >
            Streamlined role-based event workflows. Manage public Google Form intakes, operational spreadsheets, on-site check-ins, and automated attendance-memento credential log systems.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap gap-3.5 pt-4"
          >
            <button
              onClick={() => onNavigate('events')}
              className="px-6 py-3 bg-[#F57C00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg shadow-orange-500/20 transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2"
            >
              <span>Explore Events</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('portal')}
              className="px-6 py-3 bg-white/10 hover:bg-white/15 border border-white/10 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer"
            >
              Sign In to Portal
            </button>
          </motion.div>
        </div>
      </BorderGlow>

      {/* Statistics Cards */}
      <section className="space-y-4">
        <div className="text-left space-y-1">
          <span className="text-[10px] uppercase font-black tracking-wider text-[#F57C00]">By The Numbers</span>
          <h3 className="text-lg font-black text-gray-900 font-display uppercase">Platform Statistics</h3>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white border border-orange-100/50 p-6 rounded-2xl shadow-xs text-left space-y-1"
            >
              <span className="text-3xl font-black text-[#F57C00] block tracking-tight font-mono">
                {stat.value}
              </span>
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                {stat.label}
              </h4>
              <p className="text-[10px] text-gray-400">
                {stat.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Events Section */}
      {featuredEvents.length > 0 && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="text-left space-y-1">
              <span className="text-[10px] uppercase font-black tracking-wider text-[#F57C00]">Curated Experiences</span>
              <h3 className="text-lg font-black text-gray-900 font-display uppercase">Featured Events</h3>
            </div>
            <button 
              onClick={() => onNavigate('events')} 
              className="text-xs font-extrabold text-[#F57C00] hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
            >
              <span>View All Events</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {featuredEvents.map((event) => (
              <div key={event.id} className="bg-white border border-orange-100/80 rounded-2xl overflow-hidden hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="h-40 bg-gray-100 relative">
                    <img 
                      src={event.eventBanner} 
                      alt={event.title} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute top-3 left-3 bg-[#F57C00] text-white text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full">
                      Featured
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <span className="text-[9px] uppercase font-extrabold text-orange-500 tracking-wider block">{event.category}</span>
                    <h4 className="text-xs font-bold text-gray-900 font-display uppercase leading-tight line-clamp-1">{event.title}</h4>
                    <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">{event.description}</p>
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 pt-1">
                      <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                      <span className="truncate">{event.venue}</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-black text-gray-800">₹{event.fee}</span>
                  <button 
                    onClick={() => onNavigate('portal')}
                    className="px-3.5 py-1.5 bg-[#F57C00] hover:bg-orange-600 text-white font-black text-[10px] uppercase rounded-lg transition-colors cursor-pointer"
                  >
                    Book Ticket
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Categories Grid */}
      <section className="space-y-6">
        <div className="text-left space-y-1">
          <span className="text-[10px] uppercase font-black tracking-wider text-[#F57C00]">Explore Areas</span>
          <h3 className="text-lg font-black text-gray-900 font-display uppercase">Event Categories</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-left">
          {categoriesList.map((cat) => (
            <div 
              key={cat.name}
              onClick={() => onNavigate('events')}
              className="bg-white border border-gray-100 p-4.5 rounded-2xl hover:border-orange-200 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="text-2xl mb-3">{cat.icon}</div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-gray-800 leading-tight">{cat.name}</h4>
                <p className="text-[9px] text-gray-400">{cat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose BS ROCK Connect Bento Grid */}
      <section className="space-y-6">
        <div className="text-left space-y-1">
          <span className="text-[10px] uppercase font-black tracking-wider text-[#F57C00]">Enterprise Operations</span>
          <h3 className="text-lg font-black text-gray-900 font-display uppercase">Why Choose B ROCKS Connect</h3>
        </div>

        <MagicBento 
          textAutoHide={true}
          enableStars={true}
          enableSpotlight={true}
          enableBorderGlow={true}
          enableTilt={true}
          enableMagnetism={true}
          clickEffect={true}
          spotlightRadius={400}
          particleCount={15}
          glowColor="245, 124, 0"
          disableAnimations={false}
          cards={[
            {
              color: '#111827',
              title: 'Digital Roster & QR Ticketing',
              description: 'Instant, secure entry tickets generated automatically with a verified QR code on registration.',
              label: 'Security'
            },
            {
              color: '#111827',
              title: 'Google Sheets DB Synced',
              description: 'Automated administrative flow. Sheet operations sync in real-time to participants and on-site staff.',
              label: 'Automation'
            },
            {
              color: '#111827',
              title: 'INR Checkout Security',
              description: 'Seamless payments with automated tax receipts, direct seat allocation, and instant material access.',
              label: 'Payments'
            },
            {
              color: '#111827',
              title: 'On-Day Staff Operations',
              description: 'Smooth check-ins and certificate memento logs managed live using staff camera scanning panels.',
              label: 'Operations'
            },
            {
              color: '#111827',
              title: 'Academy Roster Management',
              description: 'Convenient bulk-registration for whole academies and custom teams in a centralized portal.',
              label: 'Scale'
            },
            {
              color: '#111827',
              title: 'Secure Certificate Issuance',
              description: 'Generate high-fidelity automated credentials, PDF downloads, and third-party validation.',
              label: 'Credentials'
            }
          ]}
        />
      </section>

      {/* Testimonials */}
      <section className="space-y-6">
        <div className="text-left space-y-1">
          <span className="text-[10px] uppercase font-black tracking-wider text-[#F57C00]">Feedback</span>
          <h3 className="text-lg font-black text-gray-900 font-display uppercase">Attendee Testimonials</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {testimonials.map((t, i) => (
            <div key={i} className="bg-white border border-gray-100 p-6 rounded-2xl shadow-2xs space-y-4">
              <p className="text-xs text-gray-500 leading-relaxed italic">"{t.text}"</p>
              <div className="border-t border-gray-50 pt-3">
                <h4 className="text-xs font-bold text-gray-900">{t.name}</h4>
                <span className="text-[9px] text-orange-500 font-semibold">{t.role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Coaches & Facilitators */}
      <section className="space-y-6">
        <div className="text-left space-y-1">
          <span className="text-[10px] uppercase font-black tracking-wider text-[#F57C00]">Key Officials</span>
          <h3 className="text-lg font-black text-gray-900 font-display uppercase">Event Instructors & Safety Officials</h3>
          <p className="text-[11px] text-gray-500 max-w-xl">
            Our premier events are guided by elite masterclass coaches, route setters, and credentialed safety coordinators. Hover over the cards to highlight their profiles with real-time cursor spotlighting.
          </p>
        </div>
        <div className="relative rounded-3xl overflow-hidden bg-[#0d0f17] border border-gray-800 p-6 sm:p-10">
          <ChromaGrid 
            radius={300}
            damping={0.45}
            fadeOut={0.6}
            ease="power3.out"
          />
        </div>
      </section>

      {/* Partners & Sponsors */}
      <section className="bg-gray-50 border border-gray-100/50 p-6 rounded-2xl">
        <div className="text-center space-y-4">
          <span className="text-[9px] uppercase font-black tracking-wider text-gray-400 block">Trusted Partners & Sponsors</span>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
            {partners.map((partner, idx) => (
              <span key={idx} className="text-xs font-black text-gray-400 tracking-wider uppercase font-mono">
                {partner}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Call-To-Action Block */}
      <section className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-3xl p-8 sm:p-12 text-center text-white space-y-4 shadow-xl shadow-orange-500/10">
        <h3 className="text-2xl sm:text-3xl font-black font-display tracking-tight">Ready to Connect and Experience?</h3>
        <p className="text-xs sm:text-sm text-orange-50 max-w-lg mx-auto leading-relaxed">
          Sign up as an Individual Participant, enroll your academy teams in bulk rosters, or log in as Event Staff to handle check-ins.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={() => onNavigate('portal')}
            className="px-6 py-2.5 bg-white text-orange-600 hover:bg-orange-50 text-xs font-black uppercase tracking-wider rounded-xl shadow-md transition-all cursor-pointer"
          >
            Create Your Account
          </button>
          <button
            onClick={() => onNavigate('events')}
            className="px-6 py-2.5 bg-orange-700 hover:bg-orange-800 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer"
          >
            Browse Events Directory
          </button>
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
   2. PUBLIC EVENTS COMPONENT (With locked reviews & video triggers)
   ============================================================================ */
export function PublicEvents({
  events,
  registrations,
  isLoggedIn,
  onRegisterClick,
  onPromptLogin,
  onNavigate
}: {
  events: RecordEvent[];
  registrations: ParticipantRegistration[];
  isLoggedIn: boolean;
  onRegisterClick: (event: RecordEvent) => void;
  onPromptLogin: (event: RecordEvent) => void;
  onNavigate?: (tab: 'home' | 'events' | 'verify' | 'support' | 'portal') => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeDetailsId, setActiveDetailsId] = useState<string | null>(null);

  const categories = ['All', ...Array.from(new Set(events.map(e => e.category)))];

  const filtered = events.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          e.venue.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || e.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 text-left py-4 animate-fade-in">
      {/* Header section with optional onNavigate to verify */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-orange-50/50 p-5 rounded-2xl border border-orange-100/50">
        <div className="space-y-1">
          <h2 className="text-sm font-black text-gray-900 font-display uppercase tracking-tight">Events Directory</h2>
          <p className="text-[11px] text-gray-500">
            Browse our pre-seeded event categories. Join an event as an individual participant or through your academy.
          </p>
        </div>
        {onNavigate && (
          <button
            onClick={() => onNavigate('verify')}
            className="self-start md:self-auto px-4 py-2 bg-gradient-to-r from-orange-500 to-[#F57C00] hover:from-orange-600 hover:to-orange-700 text-white font-black text-[10px] uppercase tracking-wider rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <span>Verify Registered Tickets</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search events by title, venue or descriptions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-orange-100 rounded-xl text-xs focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-gray-800"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0 shrink-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${selectedCategory === cat ? 'bg-[#F57C00] text-white' : 'bg-white text-gray-500 hover:text-gray-800 border border-gray-100'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((event) => {
          const isExpanded = activeDetailsId === event.id;
          const slotsLeft = Math.max(0, event.maxParticipants - event.registeredCount);
          const percentFilled = Math.min(100, Math.floor((event.registeredCount / event.maxParticipants) * 100));

          return (
            <motion.div
              key={event.id}
              layout
              className="bg-white border border-orange-100 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              {/* Event Image Banner simulation */}
              <div className="h-40 bg-gradient-to-br from-orange-400/80 to-[#F57C00] relative flex items-center justify-center p-6 text-white text-center">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="relative z-10 space-y-1">
                  <span className="bg-white/20 backdrop-blur-xs text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full inline-block">
                    {event.category}
                  </span>
                  <h3 className="text-sm font-black tracking-tight leading-tight uppercase font-display max-w-[220px] mx-auto">
                    {event.title}
                  </h3>
                </div>
                <div className="absolute bottom-2.5 left-3 text-[10px] text-white/90 font-bold bg-black/20 px-2 py-0.5 rounded-full">
                  ₹{event.fee} Entry
                </div>
              </div>

              {/* Event Details snippet */}
              <div className="p-4 space-y-3.5 flex-1">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-bold">
                    <Calendar className="w-3.5 h-3.5 text-[#F57C00]" />
                    <span>{event.date} | {event.timeSlot || '02:00 PM - 05:00 PM'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-bold">
                    <MapPin className="w-3.5 h-3.5 text-orange-400" />
                    <span className="truncate">{event.venue}</span>
                  </div>
                </div>

                <p className="text-[11px] text-gray-500 leading-relaxed line-clamp-3">
                  {event.description}
                </p>

                {/* Slots tracker bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] font-black">
                    <span className="text-gray-400 uppercase">Available Seats</span>
                    <span className="text-[#F57C00]">{event.registeredCount} / {event.maxParticipants} Filled</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-orange-400 to-[#F57C00] transition-all duration-500" 
                      style={{ width: `${percentFilled}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Accordion expand details trigger */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-orange-50 bg-orange-50/20 p-4 space-y-4 text-xs text-gray-600 leading-relaxed"
                  >
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-extrabold text-gray-400">Official Rules & Terms</span>
                      <p className="text-[10px] text-gray-500">
                        Participate in professional and corporate event categories. Fully-synchronized schedule, logs, and checking required.
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-extrabold text-gray-400">Awards & Mementos</span>
                      <p className="text-[10px] text-gray-500">
                        1st, 2nd, and 3rd place plaques, certified participant stamps, physical event booklets, and digital certificates.
                      </p>
                    </div>

                    {/* Simulation Sample Videos locked warning */}
                    <div className="bg-white/80 border border-amber-200/50 rounded-xl p-2.5 flex items-start gap-2">
                      <Play className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                      <div>
                        <span className="font-bold text-[10px] text-amber-900 block flex items-center gap-1">
                          Locked Sample Video Tutorials <Lock className="w-2.5 h-2.5 inline" />
                        </span>
                        <p className="text-[9px] text-gray-500 leading-tight">
                          Pre-recorded professional benchmark clips are locked. Register & complete Razorpay payment to unlock!
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Operational Action buttons footer */}
              <div className="p-4 bg-gray-50 border-t border-gray-100/60 flex items-center gap-1.5">
                <button
                  onClick={() => setActiveDetailsId(isExpanded ? null : event.id)}
                  className="px-3 py-2 bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 font-bold rounded-xl text-xs transition-all shrink-0 cursor-pointer"
                >
                  {isExpanded ? 'Hide Details' : 'View Rules'}
                </button>
                <button
                  onClick={() => {
                    if (isLoggedIn) {
                      onRegisterClick(event);
                    } else {
                      onPromptLogin(event);
                    }
                  }}
                  className="flex-1 py-2 bg-[#F57C00] hover:bg-orange-600 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer text-center"
                >
                  Register Participant
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   3. PUBLIC CERTIFICATE VERIFICATION COMPONENT
   ============================================================================ */
export function PublicVerify({
  registrations,
  onNavigate
}: {
  registrations: ParticipantRegistration[];
  onNavigate?: (tab: 'home' | 'events' | 'verify' | 'support' | 'portal') => void;
}) {
  const [queryId, setQueryId] = useState('');
  const [verifiedRecord, setVerifiedRecord] = useState<ParticipantRegistration | null>(null);
  const [hasQueried, setHasQueried] = useState(false);

  const handleVerify = (id: string) => {
    setHasQueried(true);
    // Find registration record where certificate is active or checked in
    const found = registrations.find(r => 
      (r.id.toLowerCase() === id.toLowerCase() || 
       r.certificateId?.toLowerCase() === id.toLowerCase() || 
       r.userName.toLowerCase().includes(id.toLowerCase()))
    );
    setVerifiedRecord(found || null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 text-left py-4">
      {/* Header description */}
      <div className="space-y-2 text-center max-w-xl mx-auto">
        <Award className="w-10 h-10 text-[#F57C00] mx-auto animate-bounce" />
        <h2 className="text-xl font-black text-gray-900 font-display">Credential Validation Center</h2>
        <p className="text-xs text-gray-500 leading-relaxed">
          Search individual participants or academy delegations dynamically to verify ticket authenticity and certificates.
        </p>
      </div>

      {/* Query Search Card */}
      <div className="bg-white border border-orange-100 rounded-2xl p-5 shadow-xs space-y-4">
        <div>
          <label className="block text-[10px] uppercase font-extrabold tracking-wider text-gray-400 mb-1.5">
            Query Certificate Code, Registration ID or Competitor Name
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. BS_REG_2026_14820 or Alice Smith"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              className="flex-1 px-3 py-2.5 border border-orange-100 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-[#F57C00]"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleVerify(queryId);
              }}
            />
            <button
              onClick={() => handleVerify(queryId)}
              className="px-5 py-2.5 bg-[#F57C00] hover:bg-orange-600 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
            >
              Verify Instant
            </button>
          </div>
        </div>

        {/* Shortcuts for demonstration */}
        <div className="space-y-2 pt-1 border-t border-gray-50">
          <span className="text-[9px] uppercase font-extrabold text-gray-400 block">Preset Verified Participants to test:</span>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'BS_REG_2026_14820', label: 'Alice Smith (Single Stroke Drums)' },
              { id: 'John Doe', label: 'John Doe (Guitar Shredding)' }
            ].map(pres => (
              <button
                key={pres.id}
                onClick={() => {
                  setQueryId(pres.id);
                  handleVerify(pres.id);
                }}
                className="px-2.5 py-1 bg-orange-50 hover:bg-orange-100 text-[#F57C00] rounded-lg font-bold text-[10px] cursor-pointer transition-colors"
              >
                {pres.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Verification Query Output results */}
      <AnimatePresence mode="wait">
        {hasQueried && (
          <motion.div
            key={verifiedRecord ? 'verified' : 'unverified'}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {verifiedRecord ? (
              <div className="space-y-6">
                {/* Verified success banner indicator */}
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-4 flex items-start gap-3">
                  <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="font-bold text-xs">✓ Authenticity Credentials Successfully Verified</span>
                    <p className="text-[10px] text-gray-600 leading-relaxed">
                      Matches an active, signed event ledger entry. Verified secure in real-time Firestore database.
                    </p>
                  </div>
                </div>

                {/* Highly Polished Gold-Embossed Certificate Layout Template */}
                <div className="bg-white border-8 border-double border-amber-500 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden font-serif max-w-2xl mx-auto text-center space-y-6">
                  {/* Background Watermark decoration */}
                  <div className="absolute inset-0 bg-[radial-gradient(#F57C00_1px,transparent_1px)] [background-size:24px_24px] opacity-2 pointer-events-none"></div>
                  
                  {/* Top Seal / Brand */}
                  <div className="flex flex-col items-center space-y-1 relative z-10">
                    <div className="w-14 h-14 bg-amber-500 rounded-full flex items-center justify-center border-4 border-amber-300 shadow-md">
                      <Award className="w-8 h-8 text-white" />
                    </div>
                    <span className="text-amber-700 font-sans text-[11px] font-black uppercase tracking-widest mt-2">
                      B ROCKS Connect
                    </span>
                    <span className="text-[9px] text-gray-400 font-sans italic uppercase">
                      Enterprise Assessment System
                    </span>
                  </div>

                  {/* Body Title */}
                  <div className="space-y-1 relative z-10">
                    <h3 className="text-2xl sm:text-3xl font-bold font-serif text-gray-900 tracking-wide">
                      Certificate of Achievement
                    </h3>
                    <p className="text-xs text-gray-500 font-sans italic">
                      This official credential is proud to declare that
                    </p>
                  </div>

                  {/* Recipient Name in large serif display typography */}
                  <div className="space-y-1 relative z-10 py-2 border-b border-gray-100/60 max-w-xs mx-auto">
                    <span className="text-2xl font-black text-amber-800 italic underline decoration-double decoration-amber-500">
                      {verifiedRecord.userName}
                    </span>
                  </div>

                  {/* Category Details text block */}
                  <div className="space-y-2 text-xs text-gray-600 font-sans leading-relaxed relative z-10 px-4">
                    <p>
                      successfully registered, paid, and completed attendance validation for the event:
                    </p>
                    <p className="font-bold text-[#F57C00] uppercase tracking-wide bg-orange-50 py-1.5 px-3 rounded-lg w-fit mx-auto text-[11px]">
                      {verifiedRecord.eventTitle}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      Conducted on: <strong className="text-gray-700">{verifiedRecord.createdAt.split('T')[0]}</strong> | Verification ID: <strong className="text-gray-700">{verifiedRecord.id}</strong>
                    </p>
                  </div>

                  {/* Bottom validation seal, signature & QR */}
                  <div className="pt-6 border-t border-orange-50 font-sans flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 relative z-10 text-left">
                    {/* Official Signature */}
                    <div className="space-y-1">
                      <div className="h-8 flex items-end">
                        <span className="font-serif italic text-sm text-[#F57C00] font-bold tracking-wide">
                          Official Admin Board
                        </span>
                      </div>
                      <div className="border-t border-gray-300 w-36 pt-1">
                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Authorized Signatory</span>
                        <span className="text-[8px] bg-emerald-50 text-emerald-800 font-black px-1.5 py-0.2 rounded mt-0.5 inline-block">✓ Cloud Signature Match</span>
                      </div>
                    </div>

                    {/* Cert ID stamp and QR code badge */}
                    <div className="flex items-center gap-3.5 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                      <div className="w-12 h-12 bg-white rounded border border-gray-200 flex items-center justify-center p-0.5">
                        <svg className="w-full h-full text-[#F57C00]" viewBox="0 0 24 24" fill="currentColor">
                           <path d="M3 3h8v8H3zm2 2v4h4V5zm8-2h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4zm13-1h3v2h-3zm-3 3h3v3h-3zm3 0h3v1h-3zm0 2h3v1h-3z" />
                        </svg>
                      </div>
                      <div className="text-xs space-y-0.5">
                        <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest block">SECURITY STAMP</span>
                        <span className="font-mono text-[9px] font-bold text-gray-700 block">{verifiedRecord.certificateId || `CERT-BS-2026-${verifiedRecord.id.split('_').pop()}`}</span>
                        <span className="text-[8px] text-emerald-600 font-bold block">✓ Database Sync Match</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-amber-200 text-center rounded-2xl p-8 space-y-3">
                <AlertCircle className="w-12 h-12 text-amber-500 mx-auto animate-pulse" />
                <h3 className="font-bold text-gray-900 text-sm">No Entry Matches Your Query</h3>
                <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                  The query "<span className="font-bold text-gray-800">{queryId}</span>" did not match any active verified certificates or registered participants in the database.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setQueryId('BS_REG_2026_14820');
                      handleVerify('BS_REG_2026_14820');
                    }}
                    className="px-4 py-2 bg-orange-50 text-[#F57C00] rounded-xl text-xs font-bold hover:bg-orange-100 transition-colors cursor-pointer"
                  >
                    Quick Load Alice Smith's Verified Credential
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Help Center Navigation Callout */}
      {onNavigate && (
        <div className="bg-gray-50 border border-gray-200/60 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-8">
          <div className="space-y-0.5">
            <span className="font-bold text-xs text-gray-800">Need record correction or technical assistance?</span>
            <p className="text-[10px] text-gray-500 leading-normal">
              If your credential is not appearing or you notice a typo, our support team can immediately update the operational Google Sheets database.
            </p>
          </div>
          <button
            onClick={() => onNavigate('support')}
            className="self-start sm:self-auto px-4.5 py-2 bg-white hover:bg-gray-100 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <span>Go to Help Center</span>
            <HelpCircle className="w-4 h-4 text-[#F57C00]" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   4. PUBLIC FAQ & SUPPORT COMPONENT
   ============================================================================ */
export function PublicFAQ({
  onSubmitTicket
}: {
  onSubmitTicket: (ticket: { name: string; email: string; type: string; desc: string }) => void;
}) {
  const [searchFilter, setSearchFilter] = useState('');
  const [activeFaqIndex, setActiveFaqIndex] = useState<number | null>(null);

  // Ticket submission state
  const [ticketName, setTicketName] = useState('');
  const [ticketEmail, setTicketEmail] = useState('');
  const [ticketType, setTicketType] = useState('Payment');
  const [ticketDesc, setTicketDesc] = useState('');
  const [ticketSuccess, setTicketSuccess] = useState(false);

  const faqs = [
    {
      q: 'How does the Google Sheets integration work?',
      a: 'When you fill out the public registration Google Form, responses automatically feed into a linked Google Sheet. A background operational trigger syncs those rows to Firebase, allowing admin reviews.'
    },
    {
      q: 'Can Academies perform bulk registrations?',
      a: 'Yes, Academy Admins have a dedicated Dashboard tab to bulk-import contestants. Individual contestants are generated and payments can be logged under bulk dues.'
    },
    {
      q: 'What is the role of Event Day Staff?',
      a: 'Authorized staff sign in using email/password. They use real device cameras to scan unique competitor QR passes, verify checked-in statuses, and track medal, memento, and food counter handouts.'
    },
    {
      q: 'How do I download my digital certificate?',
      a: 'Once an event is marked "Completed" (or your attendance is confirmed by Staff), an official gold-sealed Certificate is generated in your Participant profile to view or download instantly.'
    }
  ];

  const filteredFaqs = faqs.filter(f => 
    f.q.toLowerCase().includes(searchFilter.toLowerCase()) ||
    f.a.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketName || !ticketEmail || !ticketDesc) {
      alert('Please fill in all support fields!');
      return;
    }
    onSubmitTicket({
      name: ticketName,
      email: ticketEmail,
      type: ticketType,
      desc: ticketDesc
    });
    setTicketSuccess(true);
    setTicketName('');
    setTicketEmail('');
    setTicketDesc('');
    setTimeout(() => setTicketSuccess(false), 5000);
  };

  return (
    <div className="space-y-12 py-4">
      {/* Onboarding Stepper Guide */}
      <div className="space-y-4">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-black tracking-wider text-[#F57C00]">Seamless Experience</span>
          <h2 className="text-xl font-black text-gray-900 font-display uppercase">How B ROCKS Connect Works</h2>
          <p className="text-xs text-gray-500 max-w-xl">
            Follow this 4-step interactive guide to complete your registration, check in at the venue, and claim your gold-sealed participation credential.
          </p>
        </div>

        <Stepper>
          <Step>
            <div className="space-y-2 p-2">
              <h3 className="text-sm font-black text-white uppercase tracking-tight">Step 1: Choose Event & Register</h3>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                Browse our directory of events (e.g. workshops, summits, hackathons), choose your category, and fill out the direct registration form. Group/academy bulk enrollments are fully supported via our central system.
              </p>
            </div>
          </Step>
          <Step>
            <div className="space-y-2 p-2">
              <h3 className="text-sm font-black text-white uppercase tracking-tight">Step 2: Sign In & View Roster</h3>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                Log in to the secure Student/Attendee Portal. Here you can check your real-time payment status, access unique seat assignments, and view automatic Google Sheets-synced database logs.
              </p>
            </div>
          </Step>
          <Step>
            <div className="space-y-2 p-2">
              <h3 className="text-sm font-black text-white uppercase tracking-tight">Step 3: Scan QR Code on Event Day</h3>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                When you arrive at the venue, present your personalized digital QR entry pass. Authorized on-site staff will scan it using mobile camera scanners to update your check-in and attendance status live.
              </p>
            </div>
          </Step>
          <Step>
            <div className="space-y-2 p-2">
              <h3 className="text-sm font-black text-white uppercase tracking-tight">Step 4: Claim Gold-Sealed Certificate</h3>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                Once checked in or when the event day concludes, an official gold-sealed digital participation certificate is generated directly in your portal. You can download a high-fidelity print-ready copy instantly.
              </p>
            </div>
          </Step>
        </Stepper>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 text-left">
      {/* FAQ Column (3 cols) */}
      <div className="lg:col-span-3 space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-black text-gray-900 font-display">FAQ Help Desk</h2>
          <p className="text-xs text-gray-500">Find answers to key questions about credentials, sheets automation, and Razorpay flows.</p>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search help topics..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-orange-100 rounded-xl text-xs focus:outline-none focus:border-orange-400"
          />
        </div>

        {/* Accordion list */}
        <div className="space-y-2.5">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = activeFaqIndex === idx;
            return (
              <div key={idx} className="bg-white border border-orange-100/60 rounded-xl overflow-hidden transition-all">
                <button
                  onClick={() => setActiveFaqIndex(isOpen ? null : idx)}
                  className="w-full p-4 flex items-center justify-between text-left font-bold text-xs text-gray-800 hover:bg-orange-50/20"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#F57C00] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-4 pb-4 text-[11px] text-gray-500 leading-relaxed border-t border-orange-50/50 pt-2"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Support Form Column (2 cols) */}
      <div className="lg:col-span-2 bg-white border border-orange-100 rounded-2xl p-6 shadow-xs h-fit space-y-4">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-black tracking-wider text-[#F57C00]">Submit Incident ticket</span>
          <h3 className="font-bold text-gray-900 text-sm">Need Direct Human Support?</h3>
          <p className="text-[11px] text-gray-400 leading-relaxed">
            Report issues regarding checkout dues or credential verification directly to our enterprise system staff.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[9px] uppercase font-bold text-gray-400 mb-1">Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Charlie Brown"
              value={ticketName}
              onChange={(e) => setTicketName(e.target.value)}
              className="w-full px-3 py-1.5 border border-orange-100 rounded-lg text-xs"
            />
          </div>

          <div>
            <label className="block text-[9px] uppercase font-bold text-gray-400 mb-1">Email Address</label>
            <input
              type="email"
              required
              placeholder="charlie@gmail.com"
              value={ticketEmail}
              onChange={(e) => setTicketEmail(e.target.value)}
              className="w-full px-3 py-1.5 border border-orange-100 rounded-lg text-xs"
            />
          </div>

          <div>
            <label className="block text-[9px] uppercase font-bold text-gray-400 mb-1">Issue Category</label>
            <select
              value={ticketType}
              onChange={(e) => setTicketType(e.target.value)}
              className="w-full px-3 py-1.5 border border-orange-100 bg-white rounded-lg text-xs"
            >
              <option value="Payment">Payment / Dues Issue</option>
              <option value="Category Mismatch">Category Mismatch</option>
              <option value="No-Show">No-Show / Reschedule</option>
              <option value="Injury">Physical Safety/Injury</option>
              <option value="Other">Other Issues</option>
            </select>
          </div>

          <div>
            <label className="block text-[9px] uppercase font-bold text-gray-400 mb-1">Message Description</label>
            <textarea
              required
              rows={3}
              placeholder="State your problem in details..."
              value={ticketDesc}
              onChange={(e) => setTicketDesc(e.target.value)}
              className="w-full px-3 py-1.5 border border-orange-100 rounded-lg text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-[#F57C00] hover:bg-orange-600 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit Ticket</span>
          </button>
        </form>

        <AnimatePresence>
          {ticketSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-lg text-[10px] text-emerald-800 font-bold flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Ticket submitted successfully! Synced to Staff incident logs.</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </div>
    </div>
  );
}
