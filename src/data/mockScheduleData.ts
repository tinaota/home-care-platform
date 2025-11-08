import { Patient, Caregiver, Visit } from '@/types/schedule';

export const mockPatients: Patient[] = [
  {
    id: 'p1',
    name: 'Alice Johnson',
    age: 78,
    gender: 'Female',
    address: '123 Oak Street, Springfield, IL 62701',
    phone: '(555) 234-5678',
    email: 'alice.johnson@email.com',
    diagnosis: 'Type 2 Diabetes, Hypertension',
    allergies: 'Penicillin',
    emergencyContact: {
      name: 'Robert Johnson',
      phone: '(555) 234-5679',
      relationship: 'Son'
    },
    initials: 'AJ'
  },
  {
    id: 'p2',
    name: 'Bob Smith',
    age: 65,
    gender: 'Male',
    address: '456 Maple Avenue, Springfield, IL 62702',
    phone: '(555) 345-6789',
    email: 'bob.smith@email.com',
    diagnosis: 'Post-stroke recovery',
    emergencyContact: {
      name: 'Linda Smith',
      phone: '(555) 345-6790',
      relationship: 'Wife'
    },
    initials: 'BS'
  },
  {
    id: 'p3',
    name: 'Carol Davis',
    age: 82,
    gender: 'Female',
    address: '789 Pine Road, Springfield, IL 62703',
    phone: '(555) 456-7890',
    email: 'carol.davis@email.com',
    diagnosis: "Alzheimer's Disease (early stage)",
    allergies: 'Sulfa drugs, Shellfish',
    emergencyContact: {
      name: 'Jennifer Davis',
      phone: '(555) 456-7891',
      relationship: 'Daughter'
    },
    initials: 'CD'
  }
];

export const mockCaregivers: Caregiver[] = [
  {
    id: 'c1',
    name: 'Mario Silver',
    credentials: 'CNA, CPR Certified',
    phone: '(555) 111-2222',
    email: 'mario.silver@caresync.com',
    status: 'available',
    initials: 'MS'
  },
  {
    id: 'c2',
    name: 'Sarah Chen',
    credentials: 'RN, BSN',
    phone: '(555) 222-3333',
    email: 'sarah.chen@caresync.com',
    status: 'on-visit',
    currentPatient: 'Alice Johnson',
    initials: 'SC'
  },
  {
    id: 'c3',
    name: 'James Wilson',
    credentials: 'CNA, Home Health Aide',
    phone: '(555) 333-4444',
    email: 'james.wilson@caresync.com',
    status: 'available',
    initials: 'JW'
  }
];

// Helper to get date for current week
const getWeekDate = (dayOffset: number, hour: number, minute: number = 0): Date => {
  const today = new Date();
  const currentDay = today.getDay(); // 0 = Sunday
  const monday = new Date(today);
  monday.setDate(today.getDate() - currentDay + 1); // Get Monday of current week
  
  const targetDate = new Date(monday);
  targetDate.setDate(monday.getDate() + dayOffset);
  targetDate.setHours(hour, minute, 0, 0);
  return targetDate;
};

export const mockVisits: Visit[] = [
  // Monday
  {
    id: 'v1',
    patientId: 'p1',
    caregiverId: 'c2',
    date: getWeekDate(0, 9),
    startTime: '09:00',
    duration: 60,
    visitType: 'skilled-nursing',
    status: 'completed',
    carePlan: {
      tasks: ['Vital signs check', 'Medication administration', 'Blood glucose monitoring'],
      specialInstructions: 'Patient prefers morning visits. Check blood sugar before breakfast.',
      requiredEquipment: 'Blood pressure monitor, glucometer'
    }
  },
  {
    id: 'v2',
    patientId: 'p2',
    caregiverId: 'c1',
    date: getWeekDate(0, 14),
    startTime: '14:00',
    duration: 90,
    visitType: 'therapy',
    status: 'completed',
    carePlan: {
      tasks: ['Physical therapy exercises', 'Range of motion', 'Walking assistance'],
      specialInstructions: 'Focus on left side weakness. Use walker for all ambulation.',
      requiredEquipment: 'Walker, therapy bands'
    }
  },
  // Tuesday
  {
    id: 'v3',
    patientId: 'p3',
    caregiverId: 'c3',
    date: getWeekDate(1, 10),
    startTime: '10:00',
    duration: 120,
    visitType: 'companion',
    status: 'completed',
    carePlan: {
      tasks: ['Meal preparation', 'Light housekeeping', 'Companionship'],
      specialInstructions: 'Patient enjoys conversation about gardening. Monitor for confusion.',
      requiredEquipment: 'None'
    }
  },
  {
    id: 'v4',
    patientId: 'p1',
    caregiverId: 'c2',
    date: getWeekDate(1, 15),
    startTime: '15:00',
    duration: 60,
    visitType: 'personal-care',
    status: 'completed',
    carePlan: {
      tasks: ['Personal hygiene', 'Medication assistance', 'Vital signs check'],
      specialInstructions: 'Assist with shower. Patient is mostly independent.',
      requiredEquipment: 'Shower chair'
    }
  },
  // Wednesday (today)
  {
    id: 'v5',
    patientId: 'p2',
    caregiverId: 'c1',
    date: getWeekDate(2, 9),
    startTime: '09:00',
    duration: 60,
    visitType: 'personal-care',
    status: 'in-progress',
    carePlan: {
      tasks: ['Personal hygiene', 'Medication assistance', 'Meal preparation'],
      specialInstructions: 'Patient needs assistance with dressing. Left side weakness.',
      requiredEquipment: 'Adaptive clothing aids'
    }
  },
  {
    id: 'v6',
    patientId: 'p3',
    caregiverId: 'c3',
    date: getWeekDate(2, 11),
    startTime: '11:00',
    duration: 90,
    visitType: 'companion',
    status: 'confirmed',
    carePlan: {
      tasks: ['Meal preparation', 'Medication reminders', 'Light housekeeping', 'Companionship'],
      specialInstructions: 'Patient may be confused about time. Gentle reminders needed.',
      requiredEquipment: 'Medication organizer'
    }
  },
  {
    id: 'v7',
    patientId: 'p1',
    caregiverId: 'c2',
    date: getWeekDate(2, 16),
    startTime: '16:00',
    duration: 60,
    visitType: 'skilled-nursing',
    status: 'confirmed',
    carePlan: {
      tasks: ['Vital signs check', 'Medication administration', 'Wound care'],
      specialInstructions: 'Check foot wound healing progress. Document any changes.',
      requiredEquipment: 'Wound care supplies, blood pressure monitor'
    }
  },
  // Thursday
  {
    id: 'v8',
    patientId: 'p2',
    caregiverId: 'c1',
    date: getWeekDate(3, 10),
    startTime: '10:00',
    duration: 90,
    visitType: 'therapy',
    status: 'scheduled',
    carePlan: {
      tasks: ['Physical therapy exercises', 'Balance training', 'Walking practice'],
      specialInstructions: 'Continue strengthening exercises. Patient making good progress.',
      requiredEquipment: 'Walker, therapy bands, balance pad'
    }
  },
  {
    id: 'v9',
    patientId: 'p3',
    caregiverId: 'c3',
    date: getWeekDate(3, 14),
    startTime: '14:00',
    duration: 120,
    visitType: 'personal-care',
    status: 'scheduled',
    carePlan: {
      tasks: ['Personal hygiene', 'Meal preparation', 'Light housekeeping', 'Companionship'],
      specialInstructions: 'Full assistance with shower. Patient prefers afternoon visits.',
      requiredEquipment: 'Shower chair, grab bars'
    }
  },
  // Friday
  {
    id: 'v10',
    patientId: 'p1',
    caregiverId: 'c2',
    date: getWeekDate(4, 9),
    startTime: '09:00',
    duration: 60,
    visitType: 'skilled-nursing',
    status: 'scheduled',
    carePlan: {
      tasks: ['Vital signs check', 'Medication administration', 'Blood glucose monitoring'],
      specialInstructions: 'Weekly diabetes check. Review medication compliance.',
      requiredEquipment: 'Blood pressure monitor, glucometer'
    }
  },
  {
    id: 'v11',
    patientId: 'p2',
    caregiverId: 'c1',
    date: getWeekDate(4, 11),
    startTime: '11:00',
    duration: 60,
    visitType: 'personal-care',
    status: 'scheduled',
    carePlan: {
      tasks: ['Personal hygiene', 'Medication assistance', 'Light housekeeping'],
      specialInstructions: 'Standard personal care visit.',
      requiredEquipment: 'None'
    }
  },
  {
    id: 'v12',
    patientId: 'p3',
    caregiverId: 'c3',
    date: getWeekDate(4, 15),
    startTime: '15:00',
    duration: 90,
    visitType: 'companion',
    status: 'scheduled',
    carePlan: {
      tasks: ['Meal preparation', 'Companionship', 'Light housekeeping'],
      specialInstructions: 'Patient enjoys baking. Can assist with simple recipes.',
      requiredEquipment: 'None'
    }
  },
  // Saturday
  {
    id: 'v13',
    patientId: 'p1',
    caregiverId: 'c1',
    date: getWeekDate(5, 10),
    startTime: '10:00',
    duration: 60,
    visitType: 'personal-care',
    status: 'scheduled',
    carePlan: {
      tasks: ['Personal hygiene', 'Meal preparation', 'Medication assistance'],
      specialInstructions: 'Weekend visit. Family may be present.',
      requiredEquipment: 'None'
    }
  },
  {
    id: 'v14',
    patientId: 'p2',
    caregiverId: 'c3',
    date: getWeekDate(5, 14),
    startTime: '14:00',
    duration: 60,
    visitType: 'personal-care',
    status: 'scheduled',
    carePlan: {
      tasks: ['Personal hygiene', 'Medication assistance'],
      specialInstructions: 'Standard care visit.',
      requiredEquipment: 'None'
    }
  },
  // Sunday
  {
    id: 'v15',
    patientId: 'p3',
    caregiverId: 'c2',
    date: getWeekDate(6, 11),
    startTime: '11:00',
    duration: 120,
    visitType: 'companion',
    status: 'scheduled',
    carePlan: {
      tasks: ['Meal preparation', 'Companionship', 'Medication reminders'],
      specialInstructions: 'Sunday family visit. Prepare lunch for patient and daughter.',
      requiredEquipment: 'None'
    }
  }
];
