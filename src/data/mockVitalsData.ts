export interface VitalReading {
  bloodPressureSystolic: number;
  bloodPressureDiastolic: number;
  heartRate: number;
  temperature: number;
  oxygenSaturation: number;
  respiratoryRate?: number;
  weight?: number;
  bloodGlucose?: number;
  painLevel?: number;
  recordedAt: Date;
  recordedBy: { id: string; name: string; avatar?: string };
  notes?: string;
  visitId?: string;
}

export interface PatientVitals {
  id: string;
  name: string;
  avatar?: string;
  age: number;
  mrn: string;
  latestVitals: VitalReading;
  alertStatus: 'critical' | 'concerning' | 'normal';
  trend: 'up' | 'down' | 'stable';
  vitalHistory: VitalReading[];
  alerts: Array<{
    id: string;
    severity: 'critical' | 'concerning';
    vital: string;
    value: string;
    triggeredAt: Date;
    recordedBy: { name: string; avatar?: string };
    details: string;
    response?: {
      notified: string;
      actionsTaken: string;
      resolution?: string;
      status: 'resolved' | 'monitoring';
    };
  }>;
  recordedBy: { id: string; name: string; avatar?: string };
}

// Helper to generate realistic vital history
const generateVitalHistory = (baseVitals: VitalReading, count: number): VitalReading[] => {
  const history: VitalReading[] = [];
  const now = new Date();
  
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i * 3);
    
    history.push({
      ...baseVitals,
      bloodPressureSystolic: baseVitals.bloodPressureSystolic + (Math.random() * 20 - 10),
      bloodPressureDiastolic: baseVitals.bloodPressureDiastolic + (Math.random() * 10 - 5),
      heartRate: baseVitals.heartRate + (Math.random() * 10 - 5),
      temperature: baseVitals.temperature + (Math.random() * 1 - 0.5),
      oxygenSaturation: Math.min(100, baseVitals.oxygenSaturation + (Math.random() * 4 - 2)),
      recordedAt: date,
    });
  }
  
  return history;
};

const caregivers = [
  { id: 'c1', name: 'Mario Silver', avatar: undefined },
  { id: 'c2', name: 'Sarah Johnson', avatar: undefined },
  { id: 'c3', name: 'David Chen', avatar: undefined },
  { id: 'c4', name: 'Emily Rodriguez', avatar: undefined },
];

export const mockVitalsData: PatientVitals[] = [
  // CRITICAL PATIENTS
  {
    id: 'p1',
    name: 'Alice Johnson',
    age: 78,
    mrn: 'MRN-001234',
    latestVitals: {
      bloodPressureSystolic: 180,
      bloodPressureDiastolic: 110,
      heartRate: 95,
      temperature: 98.6,
      oxygenSaturation: 96,
      respiratoryRate: 18,
      weight: 145,
      painLevel: 3,
      recordedAt: new Date(Date.now() - 15 * 60 * 1000),
      recordedBy: caregivers[0],
      notes: 'Patient reports feeling dizzy and has a headache',
    },
    alertStatus: 'critical',
    trend: 'up',
    vitalHistory: [],
    alerts: [
      {
        id: 'a1',
        severity: 'critical',
        vital: 'Blood Pressure',
        value: '180/110',
        triggeredAt: new Date(Date.now() - 15 * 60 * 1000),
        recordedBy: caregivers[0],
        details: 'Significantly above normal range (>140/90). Patient reported mild headache.',
        response: {
          notified: 'Dr. Smith notified via phone',
          actionsTaken: 'Instructed to recheck in 1 hour',
          resolution: 'Rechecked at 11:30 AM: 135/88 (improved)',
          status: 'monitoring',
        },
      },
    ],
    recordedBy: caregivers[0],
  },
  {
    id: 'p2',
    name: 'Robert Lee',
    age: 82,
    mrn: 'MRN-001235',
    latestVitals: {
      bloodPressureSystolic: 125,
      bloodPressureDiastolic: 80,
      heartRate: 88,
      temperature: 98.4,
      oxygenSaturation: 88,
      respiratoryRate: 22,
      weight: 168,
      painLevel: 2,
      recordedAt: new Date(Date.now() - 30 * 60 * 1000),
      recordedBy: caregivers[1],
      notes: 'Patient experiencing shortness of breath',
    },
    alertStatus: 'critical',
    trend: 'down',
    vitalHistory: [],
    alerts: [
      {
        id: 'a2',
        severity: 'critical',
        vital: 'Oxygen Saturation',
        value: '88%',
        triggeredAt: new Date(Date.now() - 30 * 60 * 1000),
        recordedBy: caregivers[1],
        details: 'Below critical threshold (<90%). Patient experiencing shortness of breath.',
        response: {
          notified: 'Emergency contact made, oxygen therapy started',
          actionsTaken: 'Supplemental oxygen provided, monitoring every 15 minutes',
          status: 'monitoring',
        },
      },
    ],
    recordedBy: caregivers[1],
  },
  {
    id: 'p3',
    name: 'Carol Martinez',
    age: 65,
    mrn: 'MRN-001236',
    latestVitals: {
      bloodPressureSystolic: 135,
      bloodPressureDiastolic: 85,
      heartRate: 102,
      temperature: 103.2,
      oxygenSaturation: 95,
      respiratoryRate: 20,
      weight: 142,
      painLevel: 4,
      recordedAt: new Date(Date.now() - 60 * 60 * 1000),
      recordedBy: caregivers[2],
      notes: 'Patient has fever and reports body aches',
    },
    alertStatus: 'critical',
    trend: 'up',
    vitalHistory: [],
    alerts: [
      {
        id: 'a3',
        severity: 'critical',
        vital: 'Temperature',
        value: '103.2°F',
        triggeredAt: new Date(Date.now() - 60 * 60 * 1000),
        recordedBy: caregivers[2],
        details: 'High fever (>100.4°F). Patient reports body aches and fatigue.',
        response: {
          notified: 'Physician contacted, fever management protocol initiated',
          actionsTaken: 'Antipyretic administered, increased fluid intake, recheck in 4 hours',
          status: 'monitoring',
        },
      },
    ],
    recordedBy: caregivers[2],
  },

  // CONCERNING PATIENTS
  {
    id: 'p4',
    name: 'David Thompson',
    age: 71,
    mrn: 'MRN-001237',
    latestVitals: {
      bloodPressureSystolic: 145,
      bloodPressureDiastolic: 92,
      heartRate: 78,
      temperature: 98.6,
      oxygenSaturation: 94,
      respiratoryRate: 16,
      weight: 175,
      painLevel: 2,
      recordedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      recordedBy: caregivers[0],
      notes: 'Borderline high BP, patient feeling fine',
    },
    alertStatus: 'concerning',
    trend: 'up',
    vitalHistory: [],
    alerts: [],
    recordedBy: caregivers[0],
  },
  {
    id: 'p5',
    name: 'Emma Wilson',
    age: 69,
    mrn: 'MRN-001238',
    latestVitals: {
      bloodPressureSystolic: 128,
      bloodPressureDiastolic: 82,
      heartRate: 72,
      temperature: 98.8,
      oxygenSaturation: 92,
      respiratoryRate: 18,
      weight: 138,
      painLevel: 1,
      recordedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      recordedBy: caregivers[1],
      notes: 'SpO2 slightly low, monitoring',
    },
    alertStatus: 'concerning',
    trend: 'stable',
    vitalHistory: [],
    alerts: [],
    recordedBy: caregivers[1],
  },
  {
    id: 'p6',
    name: 'Frank Anderson',
    age: 74,
    mrn: 'MRN-001239',
    latestVitals: {
      bloodPressureSystolic: 142,
      bloodPressureDiastolic: 88,
      heartRate: 85,
      temperature: 100.8,
      oxygenSaturation: 95,
      respiratoryRate: 17,
      weight: 182,
      painLevel: 2,
      recordedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
      recordedBy: caregivers[2],
      notes: 'Slight temperature elevation',
    },
    alertStatus: 'concerning',
    trend: 'up',
    vitalHistory: [],
    alerts: [],
    recordedBy: caregivers[2],
  },
  {
    id: 'p7',
    name: 'Grace Miller',
    age: 68,
    mrn: 'MRN-001240',
    latestVitals: {
      bloodPressureSystolic: 138,
      bloodPressureDiastolic: 86,
      heartRate: 76,
      temperature: 98.4,
      oxygenSaturation: 93,
      respiratoryRate: 16,
      weight: 152,
      painLevel: 1,
      recordedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
      recordedBy: caregivers[3],
      notes: 'All vitals borderline',
    },
    alertStatus: 'concerning',
    trend: 'stable',
    vitalHistory: [],
    alerts: [],
    recordedBy: caregivers[3],
  },
  {
    id: 'p8',
    name: 'Henry Davis',
    age: 76,
    mrn: 'MRN-001241',
    latestVitals: {
      bloodPressureSystolic: 148,
      bloodPressureDiastolic: 90,
      heartRate: 82,
      temperature: 98.2,
      oxygenSaturation: 94,
      respiratoryRate: 18,
      weight: 165,
      painLevel: 3,
      recordedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
      recordedBy: caregivers[0],
      notes: 'BP trending high',
    },
    alertStatus: 'concerning',
    trend: 'up',
    vitalHistory: [],
    alerts: [],
    recordedBy: caregivers[0],
  },

  // NORMAL PATIENTS
  {
    id: 'p9',
    name: 'Isabel Garcia',
    age: 70,
    mrn: 'MRN-001242',
    latestVitals: {
      bloodPressureSystolic: 120,
      bloodPressureDiastolic: 80,
      heartRate: 72,
      temperature: 98.6,
      oxygenSaturation: 98,
      respiratoryRate: 16,
      weight: 148,
      painLevel: 0,
      recordedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
      recordedBy: caregivers[1],
      notes: 'All vitals normal, patient doing well',
    },
    alertStatus: 'normal',
    trend: 'stable',
    vitalHistory: [],
    alerts: [],
    recordedBy: caregivers[1],
  },
  {
    id: 'p10',
    name: 'Jack Brown',
    age: 73,
    mrn: 'MRN-001243',
    latestVitals: {
      bloodPressureSystolic: 118,
      bloodPressureDiastolic: 78,
      heartRate: 70,
      temperature: 98.4,
      oxygenSaturation: 97,
      respiratoryRate: 15,
      weight: 170,
      painLevel: 0,
      recordedAt: new Date(Date.now() - 10 * 60 * 60 * 1000),
      recordedBy: caregivers[2],
      notes: 'Patient in excellent condition',
    },
    alertStatus: 'normal',
    trend: 'stable',
    vitalHistory: [],
    alerts: [],
    recordedBy: caregivers[2],
  },
];

// Generate history for all patients
mockVitalsData.forEach(patient => {
  patient.vitalHistory = generateVitalHistory(patient.latestVitals, 30);
});
