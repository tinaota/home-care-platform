export type VisitStatus = 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'missed';
export type VisitType = 'personal-care' | 'skilled-nursing' | 'therapy' | 'companion' | 'assessment';

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  address: string;
  phone: string;
  email: string;
  diagnosis: string;
  allergies?: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  initials: string;
  photo?: string;
}

export interface Caregiver {
  id: string;
  name: string;
  credentials: string;
  phone: string;
  email: string;
  status: 'available' | 'on-visit' | 'off-duty';
  currentPatient?: string;
  photo?: string;
  initials: string;
}

export interface Visit {
  id: string;
  patientId: string;
  caregiverId: string;
  date: Date;
  startTime: string;
  duration: number; // in minutes
  visitType: VisitType;
  status: VisitStatus;
  notes?: string;
  carePlan: {
    tasks: string[];
    specialInstructions: string;
    requiredEquipment: string;
  };
}

export interface CreateVisitFormData {
  patientId: string;
  caregiverId: string;
  visitType: VisitType;
  date: Date;
  startTime: string;
  duration: number;
  notes?: string;
}
