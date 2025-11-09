export interface Caregiver {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  photo?: string;
  initials: string;
  dateOfBirth: Date;
  gender: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  employment: {
    jobTitle: string;
    hireDate: Date;
    employmentType: 'Full-Time' | 'Part-Time' | 'Per Diem';
    supervisor: string;
  };
  certifications: Array<{
    type: string;
    number: string;
    state: string;
    expirationDate: Date;
    status: 'Active' | 'Expiring Soon' | 'Expired';
  }>;
  skills: string[];
  languages: string[];
  availability: {
    status: 'Available' | 'On Visit' | 'Off Duty' | 'On Leave';
    currentLocation?: string;
    nextVisit?: {
      time: string;
      patientName: string;
    };
    returnsAt?: string;
  };
  schedule: {
    regularHours: Array<{
      day: string;
      hours: string;
      notes?: string;
    }>;
  };
  performance: {
    rating: number;
    totalReviews: number;
    patientSatisfaction: number;
    onTimeRate: number;
    documentationQuality: number;
    visitCompletion: number;
  };
  assignedPatients: number;
  visitsThisWeek: number;
  totalVisitsCompleted: number;
  experience: number; // years
  isOnline: boolean;
}

export interface CaregiverReview {
  id: string;
  caregiverId: string;
  reviewerName: string;
  reviewerType: 'Patient' | 'Coordinator';
  date: Date;
  rating: number;
  comment: string;
  strengths?: string[];
  improvements?: string[];
}

export interface CaregiverAward {
  id: string;
  caregiverId: string;
  title: string;
  date: Date;
  icon: string;
}

export const mockCaregivers: Caregiver[] = [
  {
    id: 'cg-001',
    employeeId: 'CG-2024-001',
    firstName: 'Mario',
    lastName: 'Silver',
    fullName: 'Mario Silver',
    email: 'mario.silver@caresync.com',
    phone: '(555) 123-4567',
    initials: 'MS',
    dateOfBirth: new Date('1988-03-15'),
    gender: 'Male',
    address: '123 Oak Street',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94102',
    emergencyContact: {
      name: 'Lisa Silver',
      relationship: 'Spouse',
      phone: '(555) 123-4568',
    },
    employment: {
      jobTitle: 'CNA',
      hireDate: new Date('2023-01-15'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'CNA License',
        number: 'CNA-CA-12345',
        state: 'CA',
        expirationDate: new Date('2025-01-15'),
        status: 'Expiring Soon',
      },
      {
        type: 'CPR',
        number: 'CPR-2023-456',
        state: 'CA',
        expirationDate: new Date('2026-05-10'),
        status: 'Active',
      },
    ],
    skills: ['Wound Care', 'Dementia Care', 'Diabetes Management', 'Fall Prevention'],
    languages: ['English', 'Spanish'],
    availability: {
      status: 'Available',
      currentLocation: 'Office',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '8:00 AM - 5:00 PM', notes: 'Preferred' },
        { day: 'Tuesday', hours: '8:00 AM - 5:00 PM', notes: 'Preferred' },
        { day: 'Wednesday', hours: 'Off', notes: 'Regular day off' },
        { day: 'Thursday', hours: '8:00 AM - 5:00 PM' },
        { day: 'Friday', hours: '8:00 AM - 5:00 PM' },
      ],
    },
    performance: {
      rating: 4.8,
      totalReviews: 24,
      patientSatisfaction: 96,
      onTimeRate: 98,
      documentationQuality: 98,
      visitCompletion: 99,
    },
    assignedPatients: 8,
    visitsThisWeek: 12,
    totalVisitsCompleted: 248,
    experience: 5,
    isOnline: true,
  },
  {
    id: 'cg-002',
    employeeId: 'CG-2024-002',
    firstName: 'Sarah',
    lastName: 'Chen',
    fullName: 'Sarah Chen',
    email: 'sarah.chen@caresync.com',
    phone: '(555) 234-5678',
    initials: 'SC',
    dateOfBirth: new Date('1985-07-22'),
    gender: 'Female',
    address: '456 Pine Avenue',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94103',
    emergencyContact: {
      name: 'Michael Chen',
      relationship: 'Brother',
      phone: '(555) 234-5679',
    },
    employment: {
      jobTitle: 'RN',
      hireDate: new Date('2021-03-10'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'RN License',
        number: 'RN-CA-67890',
        state: 'CA',
        expirationDate: new Date('2026-06-30'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2023-789',
        state: 'CA',
        expirationDate: new Date('2025-08-15'),
        status: 'Active',
      },
    ],
    skills: ['IV Therapy', 'Wound Care', 'Medication Management', 'Pain Management'],
    languages: ['English', 'Mandarin'],
    availability: {
      status: 'On Visit',
      nextVisit: {
        time: '2:00 PM',
        patientName: 'Robert Smith',
      },
      returnsAt: '2:00 PM',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Tuesday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Wednesday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Thursday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Friday', hours: '7:00 AM - 3:00 PM' },
      ],
    },
    performance: {
      rating: 4.9,
      totalReviews: 31,
      patientSatisfaction: 98,
      onTimeRate: 99,
      documentationQuality: 99,
      visitCompletion: 100,
    },
    assignedPatients: 6,
    visitsThisWeek: 10,
    totalVisitsCompleted: 412,
    experience: 7,
    isOnline: true,
  },
  {
    id: 'cg-003',
    employeeId: 'CG-2024-003',
    firstName: 'James',
    lastName: 'Wilson',
    fullName: 'James Wilson',
    email: 'james.wilson@caresync.com',
    phone: '(555) 345-6789',
    initials: 'JW',
    dateOfBirth: new Date('1992-11-08'),
    gender: 'Male',
    address: '789 Elm Street',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94104',
    emergencyContact: {
      name: 'Mary Wilson',
      relationship: 'Mother',
      phone: '(555) 345-6780',
    },
    employment: {
      jobTitle: 'CNA',
      hireDate: new Date('2022-06-01'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'CNA License',
        number: 'CNA-CA-23456',
        state: 'CA',
        expirationDate: new Date('2025-06-01'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2024-123',
        state: 'CA',
        expirationDate: new Date('2026-02-20'),
        status: 'Active',
      },
    ],
    skills: ['Personal Care', 'Mobility Assistance', 'Meal Preparation'],
    languages: ['English'],
    availability: {
      status: 'Available',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '9:00 AM - 6:00 PM' },
        { day: 'Tuesday', hours: '9:00 AM - 6:00 PM' },
        { day: 'Wednesday', hours: '9:00 AM - 6:00 PM' },
        { day: 'Thursday', hours: '9:00 AM - 6:00 PM' },
        { day: 'Friday', hours: '9:00 AM - 6:00 PM' },
      ],
    },
    performance: {
      rating: 4.6,
      totalReviews: 18,
      patientSatisfaction: 94,
      onTimeRate: 96,
      documentationQuality: 95,
      visitCompletion: 98,
    },
    assignedPatients: 10,
    visitsThisWeek: 15,
    totalVisitsCompleted: 189,
    experience: 3,
    isOnline: true,
  },
  {
    id: 'cg-004',
    employeeId: 'CG-2024-004',
    firstName: 'Emily',
    lastName: 'Rodriguez',
    fullName: 'Emily Rodriguez',
    email: 'emily.rodriguez@caresync.com',
    phone: '(555) 456-7890',
    initials: 'ER',
    dateOfBirth: new Date('1990-05-18'),
    gender: 'Female',
    address: '321 Maple Drive',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94105',
    emergencyContact: {
      name: 'Carlos Rodriguez',
      relationship: 'Father',
      phone: '(555) 456-7891',
    },
    employment: {
      jobTitle: 'CNA',
      hireDate: new Date('2021-09-15'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'CNA License',
        number: 'CNA-CA-34567',
        state: 'CA',
        expirationDate: new Date('2025-09-15'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2024-234',
        state: 'CA',
        expirationDate: new Date('2026-01-10'),
        status: 'Active',
      },
    ],
    skills: ['Dementia Care', 'Alzheimer\'s Care', 'Personal Care', 'Communication'],
    languages: ['English', 'Spanish'],
    availability: {
      status: 'Off Duty',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '8:00 AM - 4:00 PM' },
        { day: 'Tuesday', hours: '8:00 AM - 4:00 PM' },
        { day: 'Wednesday', hours: '8:00 AM - 4:00 PM' },
        { day: 'Thursday', hours: '8:00 AM - 4:00 PM' },
        { day: 'Friday', hours: 'Off' },
      ],
    },
    performance: {
      rating: 5.0,
      totalReviews: 22,
      patientSatisfaction: 100,
      onTimeRate: 100,
      documentationQuality: 98,
      visitCompletion: 100,
    },
    assignedPatients: 5,
    visitsThisWeek: 8,
    totalVisitsCompleted: 276,
    experience: 4,
    isOnline: false,
  },
  {
    id: 'cg-005',
    employeeId: 'CG-2024-005',
    firstName: 'David',
    lastName: 'Martinez',
    fullName: 'David Martinez',
    email: 'david.martinez@caresync.com',
    phone: '(555) 567-8901',
    initials: 'DM',
    dateOfBirth: new Date('1995-09-25'),
    gender: 'Male',
    address: '654 Birch Lane',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94106',
    emergencyContact: {
      name: 'Rosa Martinez',
      relationship: 'Mother',
      phone: '(555) 567-8902',
    },
    employment: {
      jobTitle: 'HHA',
      hireDate: new Date('2023-04-20'),
      employmentType: 'Part-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'HHA Certificate',
        number: 'HHA-CA-45678',
        state: 'CA',
        expirationDate: new Date('2025-04-20'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2024-345',
        state: 'CA',
        expirationDate: new Date('2025-12-05'),
        status: 'Active',
      },
    ],
    skills: ['Personal Care', 'Companionship', 'Light Housekeeping', 'Meal Preparation'],
    languages: ['English', 'Spanish'],
    availability: {
      status: 'Available',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '10:00 AM - 3:00 PM' },
        { day: 'Tuesday', hours: '10:00 AM - 3:00 PM' },
        { day: 'Wednesday', hours: '10:00 AM - 3:00 PM' },
        { day: 'Thursday', hours: 'Off' },
        { day: 'Friday', hours: '10:00 AM - 3:00 PM' },
      ],
    },
    performance: {
      rating: 4.4,
      totalReviews: 12,
      patientSatisfaction: 92,
      onTimeRate: 94,
      documentationQuality: 93,
      visitCompletion: 97,
    },
    assignedPatients: 7,
    visitsThisWeek: 9,
    totalVisitsCompleted: 98,
    experience: 2,
    isOnline: true,
  },
  {
    id: 'cg-006',
    employeeId: 'CG-2024-006',
    firstName: 'Lisa',
    lastName: 'Thompson',
    fullName: 'Lisa Thompson',
    email: 'lisa.thompson@caresync.com',
    phone: '(555) 678-9012',
    initials: 'LT',
    dateOfBirth: new Date('1987-12-30'),
    gender: 'Female',
    address: '987 Cedar Court',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94107',
    emergencyContact: {
      name: 'John Thompson',
      relationship: 'Spouse',
      phone: '(555) 678-9013',
    },
    employment: {
      jobTitle: 'LVN',
      hireDate: new Date('2020-02-15'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'LVN License',
        number: 'LVN-CA-56789',
        state: 'CA',
        expirationDate: new Date('2026-02-15'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2023-456',
        state: 'CA',
        expirationDate: new Date('2025-10-20'),
        status: 'Active',
      },
    ],
    skills: ['Medication Administration', 'Wound Care', 'Vital Signs', 'Patient Education'],
    languages: ['English'],
    availability: {
      status: 'On Visit',
      nextVisit: {
        time: '3:30 PM',
        patientName: 'Alice Johnson',
      },
      returnsAt: '3:30 PM',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '7:00 AM - 4:00 PM' },
        { day: 'Tuesday', hours: '7:00 AM - 4:00 PM' },
        { day: 'Wednesday', hours: '7:00 AM - 4:00 PM' },
        { day: 'Thursday', hours: '7:00 AM - 4:00 PM' },
        { day: 'Friday', hours: '7:00 AM - 12:00 PM' },
      ],
    },
    performance: {
      rating: 4.7,
      totalReviews: 28,
      patientSatisfaction: 95,
      onTimeRate: 97,
      documentationQuality: 96,
      visitCompletion: 99,
    },
    assignedPatients: 9,
    visitsThisWeek: 13,
    totalVisitsCompleted: 324,
    experience: 8,
    isOnline: true,
  },
  // Adding 12 more caregivers for a total of 18
  {
    id: 'cg-007',
    employeeId: 'CG-2024-007',
    firstName: 'Michael',
    lastName: 'Brown',
    fullName: 'Michael Brown',
    email: 'michael.brown@caresync.com',
    phone: '(555) 789-0123',
    initials: 'MB',
    dateOfBirth: new Date('1991-04-12'),
    gender: 'Male',
    address: '147 Willow Way',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94108',
    emergencyContact: {
      name: 'Susan Brown',
      relationship: 'Sister',
      phone: '(555) 789-0124',
    },
    employment: {
      jobTitle: 'CNA',
      hireDate: new Date('2022-11-01'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'CNA License',
        number: 'CNA-CA-67890',
        state: 'CA',
        expirationDate: new Date('2025-11-01'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2024-567',
        state: 'CA',
        expirationDate: new Date('2026-03-15'),
        status: 'Active',
      },
    ],
    skills: ['Diabetes Management', 'Vital Signs Monitoring', 'Patient Care'],
    languages: ['English'],
    availability: {
      status: 'Available',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '8:00 AM - 5:00 PM' },
        { day: 'Tuesday', hours: '8:00 AM - 5:00 PM' },
        { day: 'Wednesday', hours: '8:00 AM - 5:00 PM' },
        { day: 'Thursday', hours: '8:00 AM - 5:00 PM' },
        { day: 'Friday', hours: '8:00 AM - 5:00 PM' },
      ],
    },
    performance: {
      rating: 4.5,
      totalReviews: 15,
      patientSatisfaction: 93,
      onTimeRate: 95,
      documentationQuality: 94,
      visitCompletion: 98,
    },
    assignedPatients: 6,
    visitsThisWeek: 11,
    totalVisitsCompleted: 156,
    experience: 3,
    isOnline: true,
  },
  {
    id: 'cg-008',
    employeeId: 'CG-2024-008',
    firstName: 'Jennifer',
    lastName: 'Lee',
    fullName: 'Jennifer Lee',
    email: 'jennifer.lee@caresync.com',
    phone: '(555) 890-1234',
    initials: 'JL',
    dateOfBirth: new Date('1989-08-20'),
    gender: 'Female',
    address: '258 Spruce Street',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94109',
    emergencyContact: {
      name: 'David Lee',
      relationship: 'Husband',
      phone: '(555) 890-1235',
    },
    employment: {
      jobTitle: 'RN',
      hireDate: new Date('2020-07-10'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'RN License',
        number: 'RN-CA-78901',
        state: 'CA',
        expirationDate: new Date('2026-07-10'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2023-678',
        state: 'CA',
        expirationDate: new Date('2025-11-25'),
        status: 'Active',
      },
    ],
    skills: ['IV Therapy', 'Wound Care', 'Post-Surgical Care', 'Pain Management'],
    languages: ['English', 'Korean'],
    availability: {
      status: 'Available',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Tuesday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Wednesday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Thursday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Friday', hours: '7:00 AM - 3:00 PM' },
      ],
    },
    performance: {
      rating: 4.8,
      totalReviews: 26,
      patientSatisfaction: 97,
      onTimeRate: 98,
      documentationQuality: 97,
      visitCompletion: 99,
    },
    assignedPatients: 7,
    visitsThisWeek: 12,
    totalVisitsCompleted: 367,
    experience: 6,
    isOnline: true,
  },
  {
    id: 'cg-009',
    employeeId: 'CG-2024-009',
    firstName: 'Robert',
    lastName: 'Garcia',
    fullName: 'Robert Garcia',
    email: 'robert.garcia@caresync.com',
    phone: '(555) 901-2345',
    initials: 'RG',
    dateOfBirth: new Date('1993-02-14'),
    gender: 'Male',
    address: '369 Poplar Place',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94110',
    emergencyContact: {
      name: 'Maria Garcia',
      relationship: 'Mother',
      phone: '(555) 901-2346',
    },
    employment: {
      jobTitle: 'HHA',
      hireDate: new Date('2023-08-15'),
      employmentType: 'Part-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'HHA Certificate',
        number: 'HHA-CA-89012',
        state: 'CA',
        expirationDate: new Date('2025-08-15'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2024-789',
        state: 'CA',
        expirationDate: new Date('2026-04-10'),
        status: 'Active',
      },
    ],
    skills: ['Personal Care', 'Mobility Assistance', 'Companionship'],
    languages: ['English', 'Spanish'],
    availability: {
      status: 'Off Duty',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '1:00 PM - 6:00 PM' },
        { day: 'Tuesday', hours: '1:00 PM - 6:00 PM' },
        { day: 'Wednesday', hours: '1:00 PM - 6:00 PM' },
        { day: 'Thursday', hours: '1:00 PM - 6:00 PM' },
        { day: 'Friday', hours: 'Off' },
      ],
    },
    performance: {
      rating: 4.3,
      totalReviews: 10,
      patientSatisfaction: 90,
      onTimeRate: 92,
      documentationQuality: 91,
      visitCompletion: 96,
    },
    assignedPatients: 5,
    visitsThisWeek: 7,
    totalVisitsCompleted: 72,
    experience: 1,
    isOnline: false,
  },
  {
    id: 'cg-010',
    employeeId: 'CG-2024-010',
    firstName: 'Amanda',
    lastName: 'White',
    fullName: 'Amanda White',
    email: 'amanda.white@caresync.com',
    phone: '(555) 012-3456',
    initials: 'AW',
    dateOfBirth: new Date('1986-06-08'),
    gender: 'Female',
    address: '741 Ash Avenue',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94111',
    emergencyContact: {
      name: 'Thomas White',
      relationship: 'Spouse',
      phone: '(555) 012-3457',
    },
    employment: {
      jobTitle: 'CNA',
      hireDate: new Date('2021-05-20'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'CNA License',
        number: 'CNA-CA-90123',
        state: 'CA',
        expirationDate: new Date('2025-05-20'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2023-890',
        state: 'CA',
        expirationDate: new Date('2025-09-30'),
        status: 'Active',
      },
    ],
    skills: ['Wound Care', 'Fall Prevention', 'Personal Care', 'Vital Signs'],
    languages: ['English'],
    availability: {
      status: 'Available',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '8:00 AM - 4:00 PM' },
        { day: 'Tuesday', hours: '8:00 AM - 4:00 PM' },
        { day: 'Wednesday', hours: '8:00 AM - 4:00 PM' },
        { day: 'Thursday', hours: '8:00 AM - 4:00 PM' },
        { day: 'Friday', hours: '8:00 AM - 4:00 PM' },
      ],
    },
    performance: {
      rating: 4.7,
      totalReviews: 21,
      patientSatisfaction: 95,
      onTimeRate: 97,
      documentationQuality: 96,
      visitCompletion: 99,
    },
    assignedPatients: 8,
    visitsThisWeek: 14,
    totalVisitsCompleted: 289,
    experience: 5,
    isOnline: true,
  },
  {
    id: 'cg-011',
    employeeId: 'CG-2024-011',
    firstName: 'Kevin',
    lastName: 'Patel',
    fullName: 'Kevin Patel',
    email: 'kevin.patel@caresync.com',
    phone: '(555) 123-4560',
    initials: 'KP',
    dateOfBirth: new Date('1994-10-05'),
    gender: 'Male',
    address: '852 Redwood Road',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94112',
    emergencyContact: {
      name: 'Priya Patel',
      relationship: 'Sister',
      phone: '(555) 123-4561',
    },
    employment: {
      jobTitle: 'CNA',
      hireDate: new Date('2023-02-10'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'CNA License',
        number: 'CNA-CA-01234',
        state: 'CA',
        expirationDate: new Date('2025-02-10'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2024-901',
        state: 'CA',
        expirationDate: new Date('2026-01-20'),
        status: 'Active',
      },
    ],
    skills: ['Personal Care', 'Medication Reminders', 'Mobility Assistance'],
    languages: ['English', 'Hindi', 'Gujarati'],
    availability: {
      status: 'On Visit',
      nextVisit: {
        time: '4:00 PM',
        patientName: 'Margaret Brown',
      },
      returnsAt: '4:00 PM',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '9:00 AM - 6:00 PM' },
        { day: 'Tuesday', hours: '9:00 AM - 6:00 PM' },
        { day: 'Wednesday', hours: '9:00 AM - 6:00 PM' },
        { day: 'Thursday', hours: '9:00 AM - 6:00 PM' },
        { day: 'Friday', hours: '9:00 AM - 6:00 PM' },
      ],
    },
    performance: {
      rating: 4.6,
      totalReviews: 14,
      patientSatisfaction: 94,
      onTimeRate: 96,
      documentationQuality: 95,
      visitCompletion: 98,
    },
    assignedPatients: 9,
    visitsThisWeek: 13,
    totalVisitsCompleted: 134,
    experience: 2,
    isOnline: true,
  },
  {
    id: 'cg-012',
    employeeId: 'CG-2024-012',
    firstName: 'Nicole',
    lastName: 'Anderson',
    fullName: 'Nicole Anderson',
    email: 'nicole.anderson@caresync.com',
    phone: '(555) 234-5601',
    initials: 'NA',
    dateOfBirth: new Date('1988-01-28'),
    gender: 'Female',
    address: '963 Hickory Hill',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94113',
    emergencyContact: {
      name: 'Paul Anderson',
      relationship: 'Brother',
      phone: '(555) 234-5602',
    },
    employment: {
      jobTitle: 'LVN',
      hireDate: new Date('2020-10-05'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'LVN License',
        number: 'LVN-CA-12345',
        state: 'CA',
        expirationDate: new Date('2026-10-05'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2024-012',
        state: 'CA',
        expirationDate: new Date('2026-02-28'),
        status: 'Active',
      },
    ],
    skills: ['Medication Administration', 'Wound Care', 'Catheter Care', 'Patient Education'],
    languages: ['English'],
    availability: {
      status: 'Available',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '7:00 AM - 4:00 PM' },
        { day: 'Tuesday', hours: '7:00 AM - 4:00 PM' },
        { day: 'Wednesday', hours: '7:00 AM - 4:00 PM' },
        { day: 'Thursday', hours: '7:00 AM - 4:00 PM' },
        { day: 'Friday', hours: '7:00 AM - 4:00 PM' },
      ],
    },
    performance: {
      rating: 4.8,
      totalReviews: 25,
      patientSatisfaction: 97,
      onTimeRate: 98,
      documentationQuality: 98,
      visitCompletion: 100,
    },
    assignedPatients: 6,
    visitsThisWeek: 10,
    totalVisitsCompleted: 345,
    experience: 9,
    isOnline: true,
  },
  {
    id: 'cg-013',
    employeeId: 'CG-2024-013',
    firstName: 'Christopher',
    lastName: 'Taylor',
    fullName: 'Christopher Taylor',
    email: 'chris.taylor@caresync.com',
    phone: '(555) 345-6012',
    initials: 'CT',
    dateOfBirth: new Date('1991-09-17'),
    gender: 'Male',
    address: '159 Cypress Circle',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94114',
    emergencyContact: {
      name: 'Linda Taylor',
      relationship: 'Mother',
      phone: '(555) 345-6013',
    },
    employment: {
      jobTitle: 'CNA',
      hireDate: new Date('2022-03-15'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'CNA License',
        number: 'CNA-CA-23456',
        state: 'CA',
        expirationDate: new Date('2025-03-15'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2024-123',
        state: 'CA',
        expirationDate: new Date('2025-12-10'),
        status: 'Active',
      },
    ],
    skills: ['Personal Care', 'Dementia Care', 'Fall Prevention', 'Vital Signs'],
    languages: ['English'],
    availability: {
      status: 'Available',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '8:00 AM - 5:00 PM' },
        { day: 'Tuesday', hours: '8:00 AM - 5:00 PM' },
        { day: 'Wednesday', hours: '8:00 AM - 5:00 PM' },
        { day: 'Thursday', hours: '8:00 AM - 5:00 PM' },
        { day: 'Friday', hours: '8:00 AM - 5:00 PM' },
      ],
    },
    performance: {
      rating: 4.5,
      totalReviews: 17,
      patientSatisfaction: 93,
      onTimeRate: 95,
      documentationQuality: 94,
      visitCompletion: 98,
    },
    assignedPatients: 11,
    visitsThisWeek: 16,
    totalVisitsCompleted: 198,
    experience: 3,
    isOnline: true,
  },
  {
    id: 'cg-014',
    employeeId: 'CG-2024-014',
    firstName: 'Angela',
    lastName: 'Kim',
    fullName: 'Angela Kim',
    email: 'angela.kim@caresync.com',
    phone: '(555) 456-7012',
    initials: 'AK',
    dateOfBirth: new Date('1990-11-22'),
    gender: 'Female',
    address: '357 Magnolia Street',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94115',
    emergencyContact: {
      name: 'James Kim',
      relationship: 'Husband',
      phone: '(555) 456-7013',
    },
    employment: {
      jobTitle: 'RN',
      hireDate: new Date('2019-08-20'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'RN License',
        number: 'RN-CA-34567',
        state: 'CA',
        expirationDate: new Date('2026-08-20'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2023-234',
        state: 'CA',
        expirationDate: new Date('2025-11-15'),
        status: 'Active',
      },
    ],
    skills: ['IV Therapy', 'Wound Care', 'Medication Management', 'Post-Surgical Care'],
    languages: ['English', 'Korean'],
    availability: {
      status: 'On Visit',
      nextVisit: {
        time: '1:00 PM',
        patientName: 'William Davis',
      },
      returnsAt: '1:00 PM',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Tuesday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Wednesday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Thursday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Friday', hours: '7:00 AM - 3:00 PM' },
      ],
    },
    performance: {
      rating: 4.9,
      totalReviews: 34,
      patientSatisfaction: 99,
      onTimeRate: 99,
      documentationQuality: 99,
      visitCompletion: 100,
    },
    assignedPatients: 5,
    visitsThisWeek: 9,
    totalVisitsCompleted: 456,
    experience: 10,
    isOnline: true,
  },
  {
    id: 'cg-015',
    employeeId: 'CG-2024-015',
    firstName: 'Daniel',
    lastName: 'Nguyen',
    fullName: 'Daniel Nguyen',
    email: 'daniel.nguyen@caresync.com',
    phone: '(555) 567-8012',
    initials: 'DN',
    dateOfBirth: new Date('1993-07-03'),
    gender: 'Male',
    address: '468 Dogwood Drive',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94116',
    emergencyContact: {
      name: 'Linh Nguyen',
      relationship: 'Sister',
      phone: '(555) 567-8013',
    },
    employment: {
      jobTitle: 'HHA',
      hireDate: new Date('2023-09-10'),
      employmentType: 'Part-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'HHA Certificate',
        number: 'HHA-CA-45678',
        state: 'CA',
        expirationDate: new Date('2025-09-10'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2024-345',
        state: 'CA',
        expirationDate: new Date('2026-05-05'),
        status: 'Active',
      },
    ],
    skills: ['Personal Care', 'Meal Preparation', 'Light Housekeeping', 'Companionship'],
    languages: ['English', 'Vietnamese'],
    availability: {
      status: 'Available',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '2:00 PM - 7:00 PM' },
        { day: 'Tuesday', hours: '2:00 PM - 7:00 PM' },
        { day: 'Wednesday', hours: '2:00 PM - 7:00 PM' },
        { day: 'Thursday', hours: 'Off' },
        { day: 'Friday', hours: '2:00 PM - 7:00 PM' },
      ],
    },
    performance: {
      rating: 4.2,
      totalReviews: 8,
      patientSatisfaction: 89,
      onTimeRate: 91,
      documentationQuality: 90,
      visitCompletion: 95,
    },
    assignedPatients: 4,
    visitsThisWeek: 6,
    totalVisitsCompleted: 64,
    experience: 1,
    isOnline: true,
  },
  {
    id: 'cg-016',
    employeeId: 'CG-2024-016',
    firstName: 'Rachel',
    lastName: 'Moore',
    fullName: 'Rachel Moore',
    email: 'rachel.moore@caresync.com',
    phone: '(555) 678-9012',
    initials: 'RM',
    dateOfBirth: new Date('1987-03-19'),
    gender: 'Female',
    address: '579 Walnut Way',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94117',
    emergencyContact: {
      name: 'Steven Moore',
      relationship: 'Spouse',
      phone: '(555) 678-9013',
    },
    employment: {
      jobTitle: 'CNA',
      hireDate: new Date('2021-12-01'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'CNA License',
        number: 'CNA-CA-56789',
        state: 'CA',
        expirationDate: new Date('2025-12-01'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2024-456',
        state: 'CA',
        expirationDate: new Date('2026-01-25'),
        status: 'Active',
      },
    ],
    skills: ['Wound Care', 'Diabetes Management', 'Personal Care', 'Vital Signs'],
    languages: ['English'],
    availability: {
      status: 'Available',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '8:00 AM - 4:00 PM' },
        { day: 'Tuesday', hours: '8:00 AM - 4:00 PM' },
        { day: 'Wednesday', hours: '8:00 AM - 4:00 PM' },
        { day: 'Thursday', hours: '8:00 AM - 4:00 PM' },
        { day: 'Friday', hours: '8:00 AM - 4:00 PM' },
      ],
    },
    performance: {
      rating: 4.7,
      totalReviews: 20,
      patientSatisfaction: 96,
      onTimeRate: 97,
      documentationQuality: 96,
      visitCompletion: 99,
    },
    assignedPatients: 7,
    visitsThisWeek: 11,
    totalVisitsCompleted: 267,
    experience: 4,
    isOnline: true,
  },
  {
    id: 'cg-017',
    employeeId: 'CG-2024-017',
    firstName: 'Brian',
    lastName: 'Johnson',
    fullName: 'Brian Johnson',
    email: 'brian.johnson@caresync.com',
    phone: '(555) 789-0123',
    initials: 'BJ',
    dateOfBirth: new Date('1989-12-11'),
    gender: 'Male',
    address: '680 Cherry Lane',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94118',
    emergencyContact: {
      name: 'Karen Johnson',
      relationship: 'Mother',
      phone: '(555) 789-0124',
    },
    employment: {
      jobTitle: 'CNA',
      hireDate: new Date('2022-08-25'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'CNA License',
        number: 'CNA-CA-67890',
        state: 'CA',
        expirationDate: new Date('2025-08-25'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2024-567',
        state: 'CA',
        expirationDate: new Date('2025-12-30'),
        status: 'Active',
      },
    ],
    skills: ['Personal Care', 'Fall Prevention', 'Mobility Assistance', 'Dementia Care'],
    languages: ['English'],
    availability: {
      status: 'Available',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '9:00 AM - 6:00 PM' },
        { day: 'Tuesday', hours: '9:00 AM - 6:00 PM' },
        { day: 'Wednesday', hours: '9:00 AM - 6:00 PM' },
        { day: 'Thursday', hours: '9:00 AM - 6:00 PM' },
        { day: 'Friday', hours: '9:00 AM - 6:00 PM' },
      ],
    },
    performance: {
      rating: 4.4,
      totalReviews: 13,
      patientSatisfaction: 91,
      onTimeRate: 93,
      documentationQuality: 92,
      visitCompletion: 97,
    },
    assignedPatients: 12,
    visitsThisWeek: 17,
    totalVisitsCompleted: 176,
    experience: 3,
    isOnline: true,
  },
  {
    id: 'cg-018',
    employeeId: 'CG-2024-018',
    firstName: 'Sophia',
    lastName: 'Davis',
    fullName: 'Sophia Davis',
    email: 'sophia.davis@caresync.com',
    phone: '(555) 890-1234',
    initials: 'SD',
    dateOfBirth: new Date('1984-05-06'),
    gender: 'Female',
    address: '791 Pecan Place',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94119',
    emergencyContact: {
      name: 'Mark Davis',
      relationship: 'Spouse',
      phone: '(555) 890-1235',
    },
    employment: {
      jobTitle: 'RN',
      hireDate: new Date('2018-11-15'),
      employmentType: 'Full-Time',
      supervisor: 'Jennifer Martinez',
    },
    certifications: [
      {
        type: 'RN License',
        number: 'RN-CA-78901',
        state: 'CA',
        expirationDate: new Date('2026-11-15'),
        status: 'Active',
      },
      {
        type: 'CPR',
        number: 'CPR-2023-678',
        state: 'CA',
        expirationDate: new Date('2025-10-05'),
        status: 'Active',
      },
    ],
    skills: ['IV Therapy', 'Wound Care', 'Pain Management', 'Patient Education', 'Catheter Care'],
    languages: ['English'],
    availability: {
      status: 'Available',
    },
    schedule: {
      regularHours: [
        { day: 'Monday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Tuesday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Wednesday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Thursday', hours: '7:00 AM - 3:00 PM' },
        { day: 'Friday', hours: '7:00 AM - 3:00 PM' },
      ],
    },
    performance: {
      rating: 4.9,
      totalReviews: 38,
      patientSatisfaction: 99,
      onTimeRate: 100,
      documentationQuality: 99,
      visitCompletion: 100,
    },
    assignedPatients: 6,
    visitsThisWeek: 11,
    totalVisitsCompleted: 523,
    experience: 12,
    isOnline: true,
  },
];

export const mockCaregiverReviews: CaregiverReview[] = [
  {
    id: 'rev-001',
    caregiverId: 'cg-001',
    reviewerName: 'Alice Johnson',
    reviewerType: 'Patient',
    date: new Date('2024-11-07'),
    rating: 5,
    comment: 'Mario is wonderful! Very patient and kind with my mother.',
  },
  {
    id: 'rev-002',
    caregiverId: 'cg-001',
    reviewerName: 'Robert Smith',
    reviewerType: 'Patient',
    date: new Date('2024-11-05'),
    rating: 5,
    comment: 'Best caregiver we\'ve had! Always on time and very professional.',
  },
  {
    id: 'rev-003',
    caregiverId: 'cg-001',
    reviewerName: 'Jennifer Martinez',
    reviewerType: 'Coordinator',
    date: new Date('2024-10-01'),
    rating: 5,
    comment: 'Excellent caregiver. Consistently professional and delivers high-quality care.',
    strengths: ['Patient care', 'Communication', 'Reliability'],
    improvements: ['Documentation detail'],
  },
];

export const mockCaregiverAwards: CaregiverAward[] = [
  {
    id: 'award-001',
    caregiverId: 'cg-001',
    title: 'Caregiver of the Month',
    date: new Date('2024-09-01'),
    icon: '🏆',
  },
  {
    id: 'award-002',
    caregiverId: 'cg-001',
    title: 'Perfect Attendance - Q3 2024',
    date: new Date('2024-10-01'),
    icon: '⭐',
  },
];
