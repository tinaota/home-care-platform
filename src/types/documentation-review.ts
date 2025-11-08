export type ReviewStatus = 'pending' | 'approved' | 'needs_revision' | 'flagged';
export type PriorityLevel = 'critical' | 'alert' | 'normal';
export type VisitTaskStatus = 'completed' | 'refused' | 'unable';

export interface VisitDocumentation {
  id: string;
  visit_id: string;
  patient_id: string;
  patient_name: string;
  patient_photo?: string;
  caregiver_id: string;
  caregiver_name: string;
  caregiver_credentials: string;
  visit_date: string;
  visit_start_time: string;
  visit_end_time: string;
  visit_type: string;
  submitted_at: string;
  status: ReviewStatus;
  priority: PriorityLevel;
  check_in_time?: string;
  check_out_time?: string;
  check_in_method?: 'gps' | 'qr_code' | 'manual';
  check_in_location?: string;
  location_distance?: number;
  scheduled_duration: number;
  actual_duration: number;
  care_tasks: CareTask[];
  vitals?: VitalSigns;
  observations: string;
  behavioral_observations?: BehavioralObservations;
  photos: DocumentationPhoto[];
  discrepancies: Discrepancy[];
  coordinator_notes?: string;
  revision_requests?: RevisionRequest[];
  flags?: Flag[];
}

export interface CareTask {
  id: string;
  task_name: string;
  status: VisitTaskStatus;
  notes?: string;
  completed_at?: string;
  is_required: boolean;
}

export interface VitalSigns {
  blood_pressure_systolic?: number;
  blood_pressure_diastolic?: number;
  heart_rate?: number;
  temperature?: number;
  oxygen_saturation?: number;
  pain_level?: number;
  weight?: number;
  recorded_at: string;
  trends?: {
    field: string;
    change: number;
    direction: 'up' | 'down' | 'stable';
  }[];
}

export interface BehavioralObservations {
  mood: string;
  mobility: string;
  cognitive: string;
  appetite: string;
}

export interface DocumentationPhoto {
  id: string;
  url: string;
  caption: string;
  category: string;
  timestamp: string;
}

export interface Discrepancy {
  id: string;
  type: 'missing_task' | 'abnormal_vital' | 'time_issue' | 'missing_photo' | 'other';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  caregiver_note?: string;
  resolved: boolean;
}

export interface RevisionRequest {
  id: string;
  requested_by: string;
  requested_at: string;
  issues: string[];
  instructions: string;
  priority: 'standard' | 'urgent';
  notify_via: ('app' | 'email' | 'sms')[];
}

export interface Flag {
  id: string;
  flagged_by: string;
  flagged_at: string;
  reason: string;
  details: string;
  urgency: 'normal' | 'urgent';
  assigned_to?: string;
}

export interface ReviewStats {
  pending: number;
  approved_today: number;
  revisions_requested: number;
  flagged: number;
}

export interface ExpectedCare {
  scheduled_tasks: string[];
  required_documentation: string[];
  patient_alerts: string[];
  previous_visits: PreviousVisit[];
}

export interface PreviousVisit {
  date: string;
  caregiver: string;
  notes: string;
}
