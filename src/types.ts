export type DoctorSpecialty = 'dental' | 'medical' | 'other';
export type AppointmentType = 'consultation' | 'follow_up' | 'procedure' | 'cleaning' | 'emergency';
export type AppointmentStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
export type DocumentType = 'ID' | 'insurance_card' | 'medical_history' | 'consent_form' | 'xray' | 'lab_results' | 'referral' | 'other';
export type DocumentStatus = 'pending' | 'uploaded' | 'verified' | 'rejected';
export type NotificationType = 'reminder' | 'missing_docs' | 'confirmation' | 'follow_up';
export type NotificationStatus = 'pending' | 'sent' | 'failed';

export interface Doctor {
  id: string;
  name: string;
  email: string;
  specialty: DoctorSpecialty;
  clinicName: string;
  timezone: string;
  workingHours: Record<string, { start: string; end: string; active: boolean }>;
}

export interface Patient {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  notes: string;
  createdAt: string;
  authorUid: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  dateTime: string;
  durationMinutes: number;
  type: AppointmentType;
  status: AppointmentStatus;
  chiefComplaint: string;
  notes: string;
  requiredDocuments: DocumentType[];
  submittedDocuments: string[]; // Document IDs
  authorUid: string;
}

export interface PatientDocument {
  id: string;
  patientId: string;
  appointmentId?: string;
  type: DocumentType;
  status: DocumentStatus;
  fileUrl?: string;
  uploadedAt?: string;
  dueBefore?: string;
  authorUid: string;
}

export interface Notification {
  id: string;
  patientId: string;
  appointmentId?: string;
  type: NotificationType;
  channel: 'sms' | 'email' | 'whatsapp';
  status: NotificationStatus;
  messageContent: string;
  scheduledFor: string;
  sentAt?: string;
  authorUid: string;
}
