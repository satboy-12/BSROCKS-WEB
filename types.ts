export type UserRole = 'participant' | 'academy' | 'staff' | 'admin';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: 'active' | 'suspended';
  createdAt: string;
  lastLogin: string;
  password?: string; // Credentials for customized sign-ins
  academyName?: string; // Only for academy role or registered participants
  assignedEventId?: string; // Only for staff role
  approvedByAdmin?: boolean; // Only for staff/academy roles
}

export interface RecordEvent {
  id: string;
  title: string;
  category: string;
  description: string;
  venue: string;
  date: string;
  timeSlot: string;
  fee: number;
  maxParticipants: number;
  registeredCount: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  eventBanner?: string;
  organizer?: string;
}

export interface ParticipantRegistration {
  id: string;
  eventId: string;
  eventTitle: string;
  userId: string;
  userName: string;
  userEmail: string;
  phone: string;
  roleType: 'individual' | 'academy_contestant';
  academyId?: string;
  academyName?: string;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  amount: number;
  paymentMethod?: string;
  qrCodeUrl: string;
  checkedIn: boolean;
  checkedInAt?: string;
  foodDistributed: boolean;
  foodDistributedAt?: string;
  medalDistributed: boolean;
  medalDistributedAt?: string;
  certificateDistributed: boolean;
  certificateDistributedAt?: string;
  certificateId?: string;
  assignedSlot?: string;
  createdAt: string;
}

export interface AcademyContestant {
  id: string;
  academyId: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  registeredEvents: string[]; // Event IDs
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  ipAddress: string;
}

export interface IncidentReport {
  id: string;
  timestamp: string;
  staffId: string;
  staffName: string;
  participantName: string;
  registrationId: string;
  issueType: 'Payment' | 'No-Show' | 'Category Mismatch' | 'Injury' | 'Other';
  description: string;
  status: 'open' | 'resolved';
}
