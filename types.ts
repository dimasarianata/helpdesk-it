export type UserRole = 'admin' | 'helpdesk' | 'user';

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type TicketCategory =
  | 'Hardware'
  | 'Software'
  | 'Network'
  | 'Account'
  | 'Other';

export type PageId =
  | 'login'
  | 'user-dashboard'
  | 'create-ticket'
  | 'ticket-history'
  | 'ticket-detail'
  | 'helpdesk-dashboard'
  | 'manage-tickets'
  | 'admin-dashboard'
  | 'manage-users'
  | 'reports';

export const TICKET_CATEGORIES: TicketCategory[] = [
  'Hardware',
  'Software',
  'Network',
  'Account',
  'Other',
];

export const TICKET_PRIORITIES: TicketPriority[] = [
  'Low',
  'Medium',
  'High',
  'Urgent',
];

export const TICKET_STATUSES: TicketStatus[] = [
  'Open',
  'In Progress',
  'Resolved',
  'Closed',
];

// Volumetric limits synchronized with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  DEPT_MIN: 2,
  DEPT_MAX: 100,
  TITLE_MIN: 3,
  TITLE_MAX: 160,
  DESC_MIN: 5,
  DESC_MAX: 3000,
  NOTE_MAX: 2000,
  MESSAGE_MIN: 1,
  MESSAGE_MAX: 2000,
};

export interface UserAccount {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  active: boolean;
  createdAtText: string;
  createdAtMs: number;
}

export interface TicketResponse {
  id: string;
  ticketId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  message: string;
  createdAtText: string;
  createdAtMs: number;
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  title: string;
  category: TicketCategory;
  priority: TicketPriority;
  description: string;
  status: TicketStatus;
  ownerId: string;
  ownerName: string;
  ownerDepartment: string;
  assigneeId: string | null;
  assigneeName: string | null;
  resolutionNote: string;
  responseCount: number;
  createdAtText: string;
  updatedAtText: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ActivityLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  createdAtText: string;
  createdAtMs: number;
}
