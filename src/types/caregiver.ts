export type VisitStatus = 'upcoming' | 'checked-in' | 'completed' | 'late';

export interface CaregiverVisit {
  id: string;
  patientId: string;
  date: Date;
  startTime: string;
  endTime: string;
  duration: number; // in minutes
  visitType: string;
  status: VisitStatus;
  checkInTime?: Date;
  checkOutTime?: Date;
  lateReason?: string;
  specialInstructions?: string;
  accessNotes?: string;
}

export interface PatientInfo {
  id: string;
  name: string;
  photo?: string;
  initials: string;
  age: number;
  gender: string;
  address: string;
  phone: string;
  allergies: Array<{ name: string; severity: string }>;
  medications: Array<{
    name: string;
    dosage: string;
    frequency: string;
    time: string;
    purpose: string;
  }>;
  diagnoses: {
    primary: string;
    secondary: string[];
    specialNotes: string[];
  };
  emergencyContacts: Array<{
    name: string;
    relationship: string;
    phone: string;
  }>;
  carePlan: {
    personalCare: string[];
    medication: string[];
    mealPrep: string[];
    housekeeping: string[];
    other: string[];
    equipmentNeeded: string[];
  };
}

export interface VisitHistory {
  date: Date;
  caregiverName: string;
  duration: number;
  notes: string;
}
