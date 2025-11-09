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
