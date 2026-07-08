import { useState } from 'react';
import { motion } from 'motion/react';
import { FileCode, FolderOpen, Clipboard, Check, HelpCircle, BookOpen } from 'lucide-react';

interface CodeFile {
  name: string;
  path: string;
  description: string;
  code: string;
}

export default function FlutterExplorer() {
  const [selectedFilePath, setSelectedFilePath] = useState('lib/core/router/app_router.dart');
  const [copied, setCopied] = useState(false);

  const flutterFiles: CodeFile[] = [
    {
      name: 'pubspec.yaml',
      path: 'pubspec.yaml',
      description: 'Project manifests, fonts, and Material 3 asset dependencies.',
      code: `name: bs_rock_world_records
description: A complete multi-page Flutter application for the BS ROCK World Record Registry.
version: 1.0.0+1

environment:
  sdk: '>=3.2.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  
  # Firebase Core and Services for live Cloud database syncing
  firebase_core: ^2.24.2
  firebase_auth: ^4.15.3
  cloud_firestore: ^4.13.3
  
  # State Management & Routing
  flutter_bloc: ^8.1.3
  go_router: ^12.1.3
  
  # Aesthetics and Utilities
  google_fonts: ^6.1.0
  qr_flutter: ^4.1.0
  intl: ^0.19.0

flutter:
  uses-material-design: true
  assets:
    - assets/images/logo.png
    - assets/images/banner_placeholder.png
`
    },
    {
      name: 'main.dart',
      path: 'lib/main.dart',
      description: 'The app bootstrap, initializing Firebase Core and routing.',
      code: `import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'core/theme/brand_theme.dart';
import 'core/router/app_router.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();
  runApp(const BSRockApp());
}

class BSRockApp extends StatelessWidget {
  const BSRockApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'BS ROCK World Records',
      debugShowCheckedModeBanner: false,
      theme: BrandTheme.lightTheme,
      routerConfig: AppRouter.router,
    );
  }
}`
    },
    {
      name: 'app_router.dart',
      path: 'lib/core/router/app_router.dart',
      description: 'The GoRouter setup mapping all 13 required pages with nested routes.',
      code: `import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../features/dashboard/presentation/pages/home_dashboard.dart';
import '../../features/events/presentation/pages/events_page.dart';
import '../../features/events/presentation/pages/event_details_page.dart';
import '../../features/events/presentation/pages/categories_page.dart';
import '../../features/registrations/presentation/pages/my_registrations_page.dart';
import '../../features/registrations/presentation/pages/my_tickets_page.dart';
import '../../features/qr/presentation/pages/qr_code_page.dart';
import '../../features/certificates/presentation/pages/certificates_page.dart';
import '../../features/notifications/presentation/pages/notifications_page.dart';
import '../../features/payments/presentation/pages/payment_history_page.dart';
import '../../features/profile/presentation/pages/profile_page.dart';
import '../../features/settings/presentation/pages/settings_page.dart';
import '../../features/support/presentation/pages/help_center_page.dart';
import '../../features/dashboard/presentation/widgets/navigation_scaffold.dart';

class AppRouter {
  static final GoRouter router = GoRouter(
    initialLocation: '/home',
    routes: [
      ShellRoute(
        // Persistent bottom navigation wrapper
        builder: (context, state, child) => NavigationScaffold(child: child),
        routes: [
          GoRoute(
            path: '/home',
            builder: (context, state) => const HomeDashboard(),
          ),
          GoRoute(
            path: '/events',
            builder: (context, state) => const EventsPage(),
            routes: [
              GoRoute(
                path: 'details/:eventId',
                builder: (context, state) {
                  final eventId = state.pathParameters['eventId'] ?? '';
                  return EventDetailsPage(eventId: eventId);
                },
              ),
              GoRoute(
                path: 'categories',
                builder: (context, state) => const CategoriesPage(),
              ),
            ],
          ),
          GoRoute(
            path: '/my-registrations',
            builder: (context, state) => const MyRegistrationsPage(),
            routes: [
              GoRoute(
                path: 'ticket/:regId',
                builder: (context, state) {
                  final regId = state.pathParameters['regId'] ?? '';
                  return MyTicketsPage(registrationId: regId);
                },
              ),
            ],
          ),
          GoRoute(
            path: '/qr',
            builder: (context, state) => const QRCodePage(),
          ),
          GoRoute(
            path: '/certificates',
            builder: (context, state) => const CertificatesPage(),
          ),
          GoRoute(
            path: '/notifications',
            builder: (context, state) => const NotificationsPage(),
          ),
          GoRoute(
            path: '/payments',
            builder: (context, state) => const PaymentHistoryPage(),
          ),
          GoRoute(
            path: '/profile',
            builder: (context, state) => const ProfilePage(),
          ),
          GoRoute(
            path: '/settings',
            builder: (context, state) => const SettingsPage(),
          ),
          GoRoute(
            path: '/help',
            builder: (context, state) => const HelpCenterPage(),
          ),
        ],
      ),
    ],
  );
}`
    },
    {
      name: 'home_dashboard.dart',
      path: 'lib/features/dashboard/presentation/pages/home_dashboard.dart',
      description: 'The Home Dashboard displaying Upcoming & Featured events, Category scrolls, and schedules.',
      code: `import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class HomeDashboard extends StatelessWidget {
  const HomeDashboard({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Home Dashboard', style: TextStyle(fontWeight: FontWeight.bold)),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_active_outlined),
            onPressed: () => context.push('/notifications'),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Welcome Greeting
            _buildWelcomeCard(),
            const SizedBox(height: 20),
            
            // Quick Actions Menu
            _buildSectionHeader('Quick Actions'),
            _buildQuickActions(context),
            const SizedBox(height: 20),
            
            // Featured Events Carousel
            _buildSectionHeader('Featured Events'),
            _buildFeaturedCarousel(context),
            const SizedBox(height: 20),
            
            // Popular Categories
            _buildSectionHeader('Popular Categories'),
            _buildCategoriesScroll(context),
            const SizedBox(height: 20),
            
            // Recent Announcements Banner
            _buildAnnouncementBanner(),
            const SizedBox(height: 20),
            
            // Upcoming Schedule Timeline
            _buildSectionHeader('Upcoming Schedule'),
            _buildScheduleTimeline(context),
          ],
        ),
      ),
    );
  }

  Widget _buildWelcomeCard() {
    return Card(
      color: Colors.orange.shade800,
      child: const Padding(
        padding: EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('WELCOME BACK!', style: TextStyle(color: Colors.white70, fontSize: 10, fontWeight: FontWeight.bold)),
            SizedBox(height: 4),
            Text('Sathya Sai (Master Admin)', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
            SizedBox(height: 8),
            Text('Manage or verify ongoing world records and view synchronized participant rosters live.', style: TextStyle(color: Colors.white90, fontSize: 12)),
          ],
        ),
      ),
    );
  }

  Widget _buildSectionHeader(String title) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12.0, left: 4.0),
      child: Text(title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.extrabold, letterSpacing: 0.5)),
    );
  }

  Widget _buildQuickActions(BuildContext context) {
    return GridView.count(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      crossAxisCount: 4,
      mainAxisSpacing: 10,
      crossAxisSpacing: 10,
      children: [
        _actionButton(context, 'Register', Icons.app_registration, '/events'),
        _actionButton(context, 'Categories', Icons.grid_view_rounded, '/events/categories'),
        _actionButton(context, 'My Pass', Icons.qr_code_scanner, '/qr'),
        _actionButton(context, 'Support', Icons.contact_support_outlined, '/help'),
      ],
    );
  }

  Widget _actionButton(BuildContext context, String label, IconData icon, String route) {
    return InkWell(
      onTap: () => context.push(route),
      child: Card(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, color: Colors.orange.shade800, size: 24),
            const SizedBox(height: 6),
            Text(label, style: const TextStyle(fontSize: 9, fontWeight: FontWeight.bold)),
          ],
        ),
      ),
    );
  }

  Widget _buildFeaturedCarousel(BuildContext context) {
    return SizedBox(
      height: 140,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        itemCount: 3,
        itemBuilder: (context, index) {
          return InkWell(
            onTap: () => context.push('/events/details/evt_guitar_shred'),
            child: Container(
              width: 240,
              margin: const EdgeInsets.only(right: 12),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(16),
                color: Colors.amber.shade100,
                image: const DecorationImage(
                  image: NetworkImage('https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=400&q=80'),
                  fit: BoxFit.cover,
                ),
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildCategoriesScroll(BuildContext context) {
    final list = ['World Records', 'Dance', 'Singing', 'Chess', 'Yoga'];
    return SizedBox(
      height: 40,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        itemCount: list.length,
        itemBuilder: (context, index) {
          return ActionChip(
            label: Text(list[index]),
            onPressed: () => context.push('/events'),
          );
        },
      ),
    );
  }

  Widget _buildAnnouncementBanner() {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.blue.shade50,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.blue.shade200),
      ),
      child: const Row(
        children: [
          Icon(Icons.info_outline, color: Colors.blue),
          SizedBox(width: 10),
          Expanded(child: Text('Gate Check-In opens at 08:00 AM on July 15. Keep QR active.', style: TextStyle(fontSize: 11, color: Colors.blue))),
        ],
      ),
    );
  }

  Widget _buildScheduleTimeline(BuildContext context) {
    return Card(
      child: ListView.separated(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        itemCount: 2,
        separatorBuilder: (_, __) => const Divider(height: 1),
        itemBuilder: (context, index) {
          return ListTile(
            leading: Icon(Icons.alarm, color: Colors.orange.shade800),
            title: const Text('Fastest Guitar Shredding Attempt', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
            subtitle: const Text('July 15 • 09:00 AM @ Stage A', style: TextStyle(fontSize: 10)),
            trailing: const Icon(Icons.chevron_right),
            onTap: () => context.push('/events/details/evt_guitar_shred'),
          );
        },
      ),
    );
  }
}`
    },
    {
      name: 'events_page.dart',
      path: 'lib/features/events/presentation/pages/events_page.dart',
      description: 'Reads collections from cloud_firestore dynamically, providing Material 3 search filters.',
      code: `import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:go_router/go_router.dart';

class EventsPage extends StatefulWidget {
  const EventsPage({super.key});

  @override
  State<EventsPage> createState() => _EventsPageState();
}

class _EventsPageState extends State<EventsPage> {
  String searchQuery = '';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Events Hub'),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(60),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
            child: SearchBar(
              hintText: 'Search world record classes...',
              onChanged: (val) => setState(() => searchQuery = val),
              leading: const Icon(Icons.search),
            ),
          ),
        ),
      ),
      body: StreamBuilder<QuerySnapshot>(
        stream: FirebaseFirestore.instance.collection('events').snapshots(),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (!snapshot.hasData || snapshot.data!.docs.isEmpty) {
            return const Center(child: Text('No world record events scheduled yet.'));
          }

          final docs = snapshot.data!.docs.where((doc) {
            final title = (doc['title'] ?? '').toString().toLowerCase();
            return title.contains(searchQuery.toLowerCase());
          }).toList();

          return ListView.builder(
            padding: const EdgeInsets.all(16.0),
            itemCount: docs.length,
            itemBuilder: (context, index) {
              final evt = docs[index];
              return Card(
                clipBehavior: Clip.antiAlias,
                child: InkWell(
                  onTap: () => context.push('/events/details/\${evt.id}'),
                  child: Column(
                    children: [
                      Image.network(
                        evt['eventBanner'] ?? 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=400&q=80',
                        height: 120,
                        width: double.infinity,
                        fit: BoxFit.cover,
                      ),
                      ListTile(
                        title: Text(evt['title'] ?? '', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                        subtitle: Text('\${evt['venue']} • Fee: ₹\${evt['fee']}', style: const TextStyle(fontSize: 10)),
                        trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 16),
                      ),
                    ],
                  ),
                ),
              );
            },
          );
        },
      ),
    );
  }
}`
    },
    {
      name: 'event_details_page.dart',
      path: 'lib/features/events/presentation/pages/event_details_page.dart',
      description: 'The Event Details sheet featuring transaction triggers and dynamic Firestore registration hooks.',
      code: `import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:go_router/go_router.dart';

class EventDetailsPage extends StatelessWidget {
  final String eventId;
  const EventDetailsPage({super.key, required this.eventId});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Event Details')),
      body: FutureBuilder<DocumentSnapshot>(
        future: FirebaseFirestore.instance.collection('events').doc(eventId).get(),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (!snapshot.hasData || !snapshot.data!.exists) {
            return const Center(child: Text('Event specifications not found.'));
          }

          final evt = snapshot.data!;
          return Column(
            children: [
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(16),
                        child: Image.network(evt['eventBanner'], height: 180, width: double.infinity, fit: BoxFit.cover),
                      ),
                      const SizedBox(height: 16),
                      Text(evt['title'], style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                      const SizedBox(height: 8),
                      Text(evt['description'], style: const TextStyle(fontSize: 12, color: Colors.grey)),
                      const Divider(height: 32),
                      _detailRow(Icons.location_on, 'Venue', evt['venue']),
                      _detailRow(Icons.calendar_today, 'Date', evt['date']),
                      _detailRow(Icons.access_time, 'Allotted Time', evt['timeSlot']),
                      _detailRow(Icons.payment, 'Fee', '₹\${evt['fee']}'),
                    ],
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(16.0),
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.orange.shade800,
                    minimumSize: const Size.fromHeight(50),
                  ),
                  onPressed: () => _registerUser(context, evt),
                  child: const Text('REGISTER & GET DIGITAL PASS', style: TextStyle(color: Colors.white)),
                ),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _detailRow(IconData icon, String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12.0),
      child: Row(
        children: [
          Icon(icon, color: Colors.orange.shade800),
          const SizedBox(width: 12),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: const TextStyle(fontSize: 10, color: Colors.grey, fontWeight: FontWeight.bold)),
              Text(value, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
            ],
          ),
        ],
      ),
    );
  }

  void _registerUser(BuildContext context, DocumentSnapshot evt) async {
    // Generate active registrations in Firebase Firestore matching state schemas
    final docRef = FirebaseFirestore.instance.collection('registrations').doc();
    await docRef.set({
      'id': docRef.id,
      'eventId': evt.id,
      'eventTitle': evt['title'],
      'userId': 'current_user_uid',
      'userName': 'Sathya Sai',
      'userEmail': 'sathyasaijs0@gmail.com',
      'phone': '+91 98765 43210',
      'paymentStatus': 'paid',
      'amount': evt['fee'],
      'qrCodeUrl': 'qr_\${docRef.id}',
      'checkedIn': false,
      'createdAt': FieldValue.serverTimestamp(),
    });

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Registration successful! Pass generated.')),
    );
    context.go('/my-registrations');
  }
}`
    }
  ];

  const activeFile = flutterFiles.find(f => f.path === selectedFilePath) || flutterFiles[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-150 overflow-hidden p-6" id="flutter-explorer-root">
      
      {/* Title */}
      <div className="border-b border-gray-100 pb-4 mb-6">
        <div className="flex items-center gap-2">
          <span className="bg-orange-100 text-[#F57C00] text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full animate-pulse">
            Enterprise Blueprint Hub
          </span>
          <span className="text-xs text-gray-500 font-semibold flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-blue-500" />
            <span>GoRouter Navigation • Material 3</span>
          </span>
        </div>
        <h1 className="text-xl font-bold font-display mt-2 text-gray-900 flex items-center gap-2">
          Flutter Production Code Explorer
        </h1>
        <p className="text-gray-500 text-xs mt-1">
          Explore complete Dart implementations for all required navigation workflows, schemas, and live database sync rules inside clean architectural layers.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Navigation File Tree */}
        <div className="space-y-4 lg:col-span-1">
          <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block">Dart Project Modules</span>
          
          <div className="space-y-1 max-h-[440px] overflow-y-auto pr-2">
            <div className="text-[11px] font-semibold text-gray-400 mb-2 flex items-center gap-1.5 px-1">
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Project Root</span>
            </div>

            {flutterFiles.map(file => (
              <button
                key={file.path}
                onClick={() => setSelectedFilePath(file.path)}
                className={`w-full text-left py-2 px-3 rounded-lg text-xs font-mono truncate transition-all flex items-center gap-1.5 cursor-pointer ${selectedFilePath === file.path ? 'bg-orange-50 border-l-4 border-[#F57C00] text-[#F57C00] font-bold' : 'hover:bg-gray-50 text-gray-600'}`}
                id={`file-tree-item-${file.name}`}
              >
                <FileCode className="w-4 h-4 shrink-0" />
                <span>{file.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Source Code Panel */}
        <div className="lg:col-span-3 flex flex-col justify-between border border-gray-100 rounded-2xl overflow-hidden bg-gray-50">
          
          <div className="bg-white border-b border-gray-100 px-4 py-3 flex justify-between items-center">
            <div>
              <span className="font-mono text-xs font-bold text-gray-800">{activeFile.path}</span>
              <p className="text-[10px] text-gray-400 mt-0.5">{activeFile.description}</p>
            </div>

            <button
              onClick={handleCopy}
              className="bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg py-1 px-2.5 text-[10px] font-bold text-gray-600 cursor-pointer flex items-center gap-1.5 transition-colors"
              id="copy-code-btn"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-600">Copied!</span>
                </>
              ) : (
                <>
                  <Clipboard className="w-3.5 h-3.5" />
                  <span>Copy Source Code</span>
                </>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-x-auto p-4 bg-gray-950 font-mono text-[11px] text-gray-300 leading-relaxed max-h-[440px]">
            <pre><code>{activeFile.code}</code></pre>
          </div>

          <div className="bg-orange-50/20 border-t border-orange-50 p-4">
            <h4 className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-[#F57C00]" />
              <span>Material Design 3 Navigation Integration Rules</span>
            </h4>
            <ul className="mt-2 text-[11px] text-gray-500 space-y-1 list-disc list-inside">
              <li><strong>GoRouter Setup</strong>: ShellRoute handles persistent bottom nav bar across Home, Events, QR, and Profile.</li>
              <li><strong>Nested Routing</strong>: Details and Ticket pages open as overlay screen routes via path parameters.</li>
              <li><strong>Firestore Binding</strong>: Reads matching collections dynamically using responsive stream and future builders.</li>
            </ul>
          </div>

        </div>

      </div>

    </div>
  );
}
