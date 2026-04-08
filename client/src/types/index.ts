export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  caseType: string;
  caseStatus: string;
  notes?: string;
  createdAt: string;
  dateOfBirth?: string;
  countryOfBirth?: string;
  currentStatus?: string;
  priorityDate?: string;
}

export interface Invoice {
  id: string;
  clientId: string;
  amount: number;
  description: string;
  status: 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  dueDate: string;
  createdAt: string;
  isTrustAccount: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  eventType: 'HEARING' | 'INTERVIEW' | 'FILING_DEADLINE' | 'RFE_DUE' | 'CONSULTATION' | 'OTHER';
  clientId?: string;
}

export interface NervousnessMetrics {
  timestamp: number;
  confidence: number;
  eyeContact: number;
  fidgeting: number;
  posture: number;
  overallNervousness: number;
}

export interface PracticeSession {
  id: string;
  date: string;
  duration: number;
  questionsAnswered: number;
  avgConfidence: number;
  avgNervousness: number;
  recordingUrl?: string;
}
