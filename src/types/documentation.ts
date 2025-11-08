export type TaskStatus = 'pending' | 'completed' | 'refused' | 'unable';

export interface Task {
  id: string;
  name: string;
  description: string;
  category: string;
  status: TaskStatus;
  completedAt?: Date;
  note?: string;
}

export interface Vital {
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  temperature?: number;
  temperatureUnit: 'F' | 'C';
  oxygenSaturation?: number;
  respiratoryRate?: number;
  bloodGlucose?: number;
  bloodGlucoseFasting: boolean;
  weight?: number;
  weightUnit: 'lbs' | 'kg';
  painLevel?: number;
  painDescription?: string;
}

export interface VitalAlert {
  field: string;
  value: string;
  severity: 'critical' | 'concerning' | 'borderline';
  message: string;
}

export interface BehavioralObservation {
  mood?: string;
  mobility?: string;
  cognitive?: string;
  appetite?: string;
  sleep?: string;
}

export interface Photo {
  id: string;
  url: string;
  category: string;
  caption: string;
  timestamp: Date;
}

export interface VisitDocumentation {
  visitId: string;
  tasks: Task[];
  vitals: Vital;
  notes: string;
  behavioralObservations: BehavioralObservation;
  photos: Photo[];
  lastSaved?: Date;
}
