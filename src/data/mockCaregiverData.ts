import { CaregiverVisit, PatientInfo, VisitHistory } from '@/types/caregiver';

// Helper to create today's date with specific time
const getTodayAt = (timeStr: string): Date => {
  const today = new Date();
  const [hours, minutes] = timeStr.split(':').map(Number);
  today.setHours(hours, minutes, 0, 0);
  return today;
};

export const mockCaregiverPatients: PatientInfo[] = [
  {
    id: 'cp1',
    name: 'Alice Johnson',
    initials: 'AJ',
    age: 78,
    gender: 'Female',
    address: '123 Oak Street, Springfield, IL 62701',
    phone: '(555) 234-5678',
    allergies: [
      { name: 'Penicillin', severity: 'Severe' },
      { name: 'Latex', severity: 'Moderate' }
    ],
    medications: [
      {
        name: 'Metformin',
        dosage: '500mg',
        frequency: 'Twice daily',
        time: '8:00 AM, 8:00 PM',
        purpose: 'Type 2 Diabetes'
      },
      {
        name: 'Lisinopril',
        dosage: '10mg',
        frequency: 'Once daily',
        time: '8:00 AM',
        purpose: 'Blood pressure control'
      },
      {
        name: 'Aspirin',
        dosage: '81mg',
        frequency: 'Once daily',
        time: '8:00 AM',
        purpose: 'Cardiovascular health'
      }
    ],
    diagnoses: {
      primary: 'Type 2 Diabetes Mellitus',
      secondary: ['Hypertension', 'Osteoarthritis'],
      specialNotes: ['Fall risk - use walker', 'Hard of hearing - speak clearly']
    },
    emergencyContacts: [
      {
        name: 'Robert Johnson',
        relationship: 'Son',
        phone: '(555) 234-5679'
      },
      {
        name: 'Mary Johnson',
        relationship: 'Daughter',
        phone: '(555) 234-5680'
      }
    ],
    carePlan: {
      personalCare: ['Bathing assistance', 'Dressing assistance', 'Grooming'],
      medication: ['Administer morning medications', 'Monitor blood glucose'],
      mealPrep: ['Prepare breakfast', 'Diabetic-friendly meal planning'],
      housekeeping: ['Light cleaning', 'Laundry'],
      other: ['Companionship', 'Exercise encouragement'],
      equipmentNeeded: ['Walker', 'Shower chair', 'Blood glucose monitor']
    }
  },
  {
    id: 'cp2',
    name: 'Bob Smith',
    initials: 'BS',
    age: 65,
    gender: 'Male',
    address: '456 Maple Avenue, Springfield, IL 62702',
    phone: '(555) 345-6789',
    allergies: [
      { name: 'Shellfish', severity: 'Severe' }
    ],
    medications: [
      {
        name: 'Warfarin',
        dosage: '5mg',
        frequency: 'Once daily',
        time: '6:00 PM',
        purpose: 'Blood thinner (post-stroke)'
      },
      {
        name: 'Atorvastatin',
        dosage: '40mg',
        frequency: 'Once daily',
        time: '8:00 PM',
        purpose: 'Cholesterol management'
      }
    ],
    diagnoses: {
      primary: 'Post-stroke recovery (CVA)',
      secondary: ['Left-sided weakness', 'Dysphagia'],
      specialNotes: ['Speech therapy ongoing', 'Requires modified diet (soft foods)', 'Left arm weakness']
    },
    emergencyContacts: [
      {
        name: 'Linda Smith',
        relationship: 'Wife',
        phone: '(555) 345-6790'
      }
    ],
    carePlan: {
      personalCare: ['Bathing assistance (modified)', 'Dressing assistance - left side'],
      medication: ['Medication administration', 'INR monitoring coordination'],
      mealPrep: ['Prepare soft-textured meals', 'Monitor swallowing'],
      housekeeping: [],
      other: ['Physical therapy exercises', 'Range of motion exercises', 'Walking practice with walker'],
      equipmentNeeded: ['Walker', 'Adaptive eating utensils', 'Blood pressure monitor']
    }
  },
  {
    id: 'cp3',
    name: 'Carol Davis',
    initials: 'CD',
    age: 82,
    gender: 'Female',
    address: '789 Pine Road, Springfield, IL 62703',
    phone: '(555) 456-7890',
    allergies: [
      { name: 'Sulfa drugs', severity: 'Severe' },
      { name: 'Shellfish', severity: 'Moderate' }
    ],
    medications: [
      {
        name: 'Donepezil',
        dosage: '10mg',
        frequency: 'Once daily',
        time: '8:00 PM',
        purpose: "Alzheimer's disease"
      },
      {
        name: 'Memantine',
        dosage: '10mg',
        frequency: 'Twice daily',
        time: '8:00 AM, 8:00 PM',
        purpose: "Alzheimer's disease"
      }
    ],
    diagnoses: {
      primary: "Alzheimer's Disease (early-moderate stage)",
      secondary: ['Osteoporosis', 'Mild hearing loss'],
      specialNotes: ['May be confused about time/place', 'Needs gentle redirection', 'Enjoys gardening activities', 'Keep routine consistent']
    },
    emergencyContacts: [
      {
        name: 'Jennifer Davis',
        relationship: 'Daughter',
        phone: '(555) 456-7891'
      }
    ],
    carePlan: {
      personalCare: ['Full bathing assistance', 'Dressing assistance', 'Grooming'],
      medication: ['Medication reminders', 'Ensure medications taken'],
      mealPrep: ['Prepare meals', 'Monitor eating', 'Hydration reminders'],
      housekeeping: ['Light cleaning', 'Safety checks'],
      other: ['Companionship', 'Memory activities', 'Cognitive stimulation', 'Medication organization'],
      equipmentNeeded: ['Medication organizer', 'Calendar/clock', 'Shower chair']
    }
  },
  {
    id: 'cp4',
    name: 'David Lee',
    initials: 'DL',
    age: 72,
    gender: 'Male',
    address: '321 Elm Street, Springfield, IL 62704',
    phone: '(555) 567-8901',
    allergies: [],
    medications: [
      {
        name: 'Gabapentin',
        dosage: '300mg',
        frequency: 'Three times daily',
        time: '8:00 AM, 2:00 PM, 8:00 PM',
        purpose: 'Neuropathic pain'
      }
    ],
    diagnoses: {
      primary: 'Diabetic neuropathy',
      secondary: ['Type 2 Diabetes', 'Obesity'],
      specialNotes: ['Foot care critical', 'Weight loss program', 'Pain management']
    },
    emergencyContacts: [
      {
        name: 'Susan Lee',
        relationship: 'Wife',
        phone: '(555) 567-8902'
      }
    ],
    carePlan: {
      personalCare: ['Bathing assistance', 'Foot care inspection', 'Nail care'],
      medication: ['Medication administration', 'Pain assessment'],
      mealPrep: ['Diabetic meal preparation', 'Portion control support'],
      housekeeping: ['Light cleaning'],
      other: ['Exercise encouragement', 'Pain monitoring'],
      equipmentNeeded: ['Diabetic foot care supplies']
    }
  }
];

export const mockCaregiverVisits: CaregiverVisit[] = [
  {
    id: 'cv1',
    patientId: 'cp1',
    date: getTodayAt('08:00'),
    startTime: '08:00',
    endTime: '09:30',
    duration: 90,
    visitType: 'Personal Care',
    status: 'upcoming',
    specialInstructions: 'Patient prefers morning showers. Has weekly pill organizer that needs to be filled today.',
    accessNotes: 'Key is under the blue flower pot by the front door. Ring doorbell twice.'
  },
  {
    id: 'cv2',
    patientId: 'cp2',
    date: getTodayAt('10:00'),
    startTime: '10:00',
    endTime: '11:30',
    duration: 90,
    visitType: 'Skilled Nursing',
    status: 'upcoming',
    specialInstructions: 'Focus on physical therapy exercises today. Wife will be present.',
    accessNotes: 'Use front entrance. Doorbell is loud - one ring is sufficient.'
  },
  {
    id: 'cv3',
    patientId: 'cp3',
    date: getTodayAt('13:00'),
    startTime: '13:00',
    endTime: '15:00',
    duration: 120,
    visitType: 'Companion Care',
    status: 'upcoming',
    specialInstructions: 'Patient enjoys looking at photo albums. Daughter may call during visit to check in.',
    accessNotes: 'Code for keypad entry: 5824. Located at side door.'
  },
  {
    id: 'cv4',
    patientId: 'cp1',
    date: getTodayAt('15:00'),
    startTime: '15:00',
    endTime: '15:30',
    duration: 30,
    visitType: 'Medication Assist',
    status: 'upcoming',
    specialInstructions: 'Afternoon medication check and blood glucose monitoring.',
    accessNotes: 'Same as morning visit - key under blue pot.'
  },
  {
    id: 'cv5',
    patientId: 'cp4',
    date: getTodayAt('17:00'),
    startTime: '17:00',
    endTime: '18:30',
    duration: 90,
    visitType: 'Personal Care',
    status: 'upcoming',
    specialInstructions: 'Careful foot inspection required. Patient reports increased pain this week.',
    accessNotes: 'Garage code: 1234. Enter through garage to kitchen.'
  }
];

export const mockVisitHistory: Record<string, VisitHistory[]> = {
  cp1: [
    {
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      caregiverName: 'Sarah Chen',
      duration: 90,
      notes: 'Morning care completed. Blood sugar levels stable at 128.'
    },
    {
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      caregiverName: 'Mario Silver',
      duration: 90,
      notes: 'Personal care and medication administration. Patient in good spirits.'
    }
  ],
  cp2: [
    {
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      caregiverName: 'Sarah Chen',
      duration: 90,
      notes: 'PT exercises completed. Patient showing improvement in left arm strength.'
    }
  ],
  cp3: [
    {
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      caregiverName: 'James Wilson',
      duration: 120,
      notes: 'Companionship visit. Patient oriented x3. Enjoyed gardening discussion.'
    }
  ]
};
