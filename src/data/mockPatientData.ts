import { CaregiverVisit, PatientInfo } from '@/types/caregiver';

export const mockPatientProfile: PatientInfo = {
  id: 'patient-alice',
  name: 'Alice Johnson',
  photo: undefined,
  initials: 'AJ',
  age: 72,
  gender: 'Female',
  address: '456 Oak Avenue, Springfield, IL 62704',
  phone: '(555) 234-5678',
  allergies: [
    { name: 'Penicillin', severity: 'Severe' },
    { name: 'Shellfish', severity: 'Moderate' }
  ],
  medications: [
    {
      name: 'Lisinopril',
      dosage: '10mg',
      frequency: 'Once daily',
      time: '8:00 AM',
      purpose: 'Blood pressure management'
    },
    {
      name: 'Metformin',
      dosage: '500mg',
      frequency: 'Twice daily',
      time: '8:00 AM, 6:00 PM',
      purpose: 'Type 2 diabetes management'
    },
    {
      name: 'Aspirin',
      dosage: '81mg',
      frequency: 'Once daily',
      time: '8:00 AM',
      purpose: 'Heart health'
    }
  ],
  diagnoses: {
    primary: 'Hypertension',
    secondary: ['Type 2 Diabetes', 'Osteoarthritis'],
    specialNotes: ['Fall risk - use walker', 'Hard of hearing - speak clearly']
  },
  emergencyContacts: [
    {
      name: 'John Johnson',
      relationship: 'Son',
      phone: '(555) 111-2222'
    },
    {
      name: 'Mary Wilson',
      relationship: 'Daughter',
      phone: '(555) 333-4444'
    }
  ],
  carePlan: {
    personalCare: ['Bathing assistance', 'Dressing assistance', 'Grooming'],
    medication: ['Medication reminders', 'Medication administration assistance'],
    mealPrep: ['Breakfast preparation', 'Lunch preparation', 'Ensure hydration'],
    housekeeping: ['Light cleaning', 'Laundry assistance'],
    other: ['Companionship', 'Light exercise/walking'],
    equipmentNeeded: ['Walker', 'Blood pressure monitor', 'Glucose meter']
  }
};

export const mockCaregivers = [
  {
    id: 'cg-mario',
    name: 'Mario Silver',
    credentials: 'CNA',
    photo: undefined,
    initials: 'MS',
    yearsWithCompany: 2,
    languages: ['English', 'Spanish'],
    bio: 'Mario has 5 years of experience in home healthcare and specializes in elderly care and companionship.',
    specialties: ['Personal Care', 'Dementia Care', 'Companion Care']
  },
  {
    id: 'cg-sarah',
    name: 'Sarah Chen',
    credentials: 'RN',
    photo: undefined,
    initials: 'SC',
    yearsWithCompany: 4,
    languages: ['English', 'Mandarin'],
    bio: 'Sarah is a registered nurse with extensive experience in chronic disease management and patient education.',
    specialties: ['Skilled Nursing', 'Medication Management', 'Wound Care']
  }
];

export const mockPatientVisits: CaregiverVisit[] = [
  {
    id: 'pv-1',
    patientId: 'patient-alice',
    date: new Date(), // Today
    startTime: '10:00 AM',
    endTime: '11:30 AM',
    duration: 90,
    visitType: 'Personal Care',
    status: 'upcoming',
    specialInstructions: 'Patient prefers morning visits. Ring doorbell, dog will bark but is friendly.',
    accessNotes: 'Gate code: #1234, parking available in driveway'
  },
  {
    id: 'pv-2',
    patientId: 'patient-alice',
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    startTime: '2:00 PM',
    endTime: '3:30 PM',
    duration: 90,
    visitType: 'Personal Care',
    status: 'upcoming',
    specialInstructions: 'Assistance with bathing and medication reminders'
  },
  {
    id: 'pv-3',
    patientId: 'patient-alice',
    date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 4 days from now
    startTime: '10:00 AM',
    endTime: '11:30 AM',
    duration: 90,
    visitType: 'Skilled Nursing',
    status: 'upcoming'
  },
  {
    id: 'pv-4',
    patientId: 'patient-alice',
    date: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    startTime: '8:00 AM',
    endTime: '9:30 AM',
    duration: 90,
    visitType: 'Personal Care',
    status: 'completed',
    checkInTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
    checkOutTime: new Date(Date.now() - 30 * 60 * 1000)
  },
  {
    id: 'pv-5',
    patientId: 'patient-alice',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    startTime: '10:00 AM',
    endTime: '11:30 AM',
    duration: 90,
    visitType: 'Personal Care',
    status: 'completed',
    checkInTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    checkOutTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000)
  }
];

export const mockPatientVitals = [
  {
    date: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    bloodPressureSystolic: 120,
    bloodPressureDiastolic: 80,
    heartRate: 72,
    temperature: 98.6,
    oxygenSaturation: 98,
    weight: 150,
    recordedBy: 'Mario Silver'
  },
  {
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    bloodPressureSystolic: 118,
    bloodPressureDiastolic: 78,
    heartRate: 74,
    temperature: 98.4,
    oxygenSaturation: 97,
    weight: 149,
    recordedBy: 'Sarah Chen'
  },
  {
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    bloodPressureSystolic: 122,
    bloodPressureDiastolic: 82,
    heartRate: 70,
    temperature: 98.7,
    oxygenSaturation: 98,
    weight: 148,
    recordedBy: 'Mario Silver'
  },
  {
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    bloodPressureSystolic: 119,
    bloodPressureDiastolic: 79,
    heartRate: 73,
    temperature: 98.5,
    oxygenSaturation: 97,
    weight: 148,
    recordedBy: 'Sarah Chen'
  },
  {
    date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    bloodPressureSystolic: 121,
    bloodPressureDiastolic: 81,
    heartRate: 71,
    temperature: 98.6,
    oxygenSaturation: 98,
    weight: 147,
    recordedBy: 'Mario Silver'
  }
];

export const mockRecentActivity = [
  {
    id: 'act-1',
    type: 'visit',
    description: 'Visit with Mario Silver completed',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    icon: 'check'
  },
  {
    id: 'act-2',
    type: 'vitals',
    description: 'Your vital signs were recorded',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    icon: 'heart',
    details: 'BP: 120/80, HR: 72 bpm, Temp: 98.6°F, SpO2: 98%'
  },
  {
    id: 'act-3',
    type: 'message',
    description: 'New message from Care Coordinator',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    icon: 'message',
    details: 'Your care plan has been updated for the month'
  },
  {
    id: 'act-4',
    type: 'document',
    description: 'Care plan updated',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    icon: 'file'
  },
  {
    id: 'act-5',
    type: 'visit',
    description: 'Visit with Sarah Chen completed',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    icon: 'check'
  }
];

export const getVisitCaregiver = (visitId: string) => {
  const visit = mockPatientVisits.find(v => v.id === visitId);
  if (!visit) return null;
  
  // Alternate between caregivers
  const caregiverIndex = mockPatientVisits.indexOf(visit) % 2;
  return mockCaregivers[caregiverIndex];
};
