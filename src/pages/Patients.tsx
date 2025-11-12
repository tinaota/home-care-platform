import React, { useState, useMemo, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { PatientStatsBar } from '@/components/patients/PatientStatsBar';
import { PatientSearchBar } from '@/components/patients/PatientSearchBar';
import { PatientCard } from '@/components/patients/PatientCard';
import { PatientsList } from '@/components/patients/PatientsList';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

export default function Patients() {
  const { user, activeRole } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [careLevelFilter, setCareLevelFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name-asc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedPatients, setSelectedPatients] = useState<string[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    discharged: 0,
  });

  useEffect(() => {
    if (user) {
      fetchPatients();
    }
  }, [user, activeRole]);

  const fetchPatients = async () => {
    try {
      setLoading(true);

      let patientsData;
      let patientsError;

      // If caregiver, only fetch assigned patients
      if (activeRole === 'caregiver') {
        // First get the patient IDs assigned to this caregiver
        const { data: assignedPatientIds, error: assignError } = await supabase
          .from('caregiver_patients')
          .select('patient_id')
          .eq('caregiver_id', user?.id)
          .eq('is_active', true);

        if (assignError) throw assignError;

        const patientIds = assignedPatientIds?.map(a => a.patient_id) || [];

        // Then fetch those patients
        const { data, error } = await supabase
          .from('patients')
          .select(`
            *,
            profiles:user_id (
              full_name,
              email,
              avatar_url
            )
          `)
          .in('id', patientIds);
        patientsData = data;
        patientsError = error;
      } else {
        // Coordinators see all patients
        const { data, error } = await supabase
          .from('patients')
          .select(`
            *,
            profiles:user_id (
              full_name,
              email,
              avatar_url
            )
          `);
        patientsData = data;
        patientsError = error;
      }

      if (patientsError) throw patientsError;

      // Fetch caregiver assignments for all patients
      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('caregiver_patients')
        .select('patient_id, caregiver_id, is_active')
        .eq('is_active', true);

      if (assignmentsError) throw assignmentsError;

      // Fetch caregiver profiles
      const caregiverIds = [...new Set(assignmentsData?.map((a) => a.caregiver_id) || [])];
      const { data: caregiversData, error: caregiversError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', caregiverIds);

      if (caregiversError) throw caregiversError;

      // Group assignments by patient_id for multiple caregivers
      const assignmentsByPatient = (assignmentsData || []).reduce((acc, assignment) => {
        if (!acc[assignment.patient_id]) {
          acc[assignment.patient_id] = [];
        }
        acc[assignment.patient_id].push(assignment);
        return acc;
      }, {} as Record<string, typeof assignmentsData>);

      // Transform the data to match the expected format
      const transformedPatients = (patientsData || []).map((patient) => {
        const patientAssignments = assignmentsByPatient[patient.id] || [];
        const caregiverNames = patientAssignments
          .map((assignment) => {
            const caregiver = caregiversData?.find((c) => c.id === assignment.caregiver_id);
            return caregiver?.full_name;
          })
          .filter(Boolean)
          .join(', ');
        
        const primaryCaregiverId = patientAssignments[0]?.caregiver_id;
        
        // Calculate age from date_of_birth
        const age = patient.date_of_birth
          ? new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear()
          : 0;

        // Get initials from full_name
        const initials = patient.profiles?.full_name
          ? patient.profiles.full_name
              .split(' ')
              .map((n: string) => n[0])
              .join('')
              .toUpperCase()
          : '??';

        return {
          id: patient.id,
          user_id: patient.user_id,
          full_name: patient.profiles?.full_name || 'Unknown Patient',
          date_of_birth: patient.date_of_birth || '',
          age: age,
          gender: 'Other',
          mrn: `MR-${patient.id.slice(0, 8)}`,
          initials: initials,
          address: patient.address || '',
          phone: patient.phone || '',
          email: patient.profiles?.email || '',
          status: 'active', // Default status since table doesn't have this field
          care_level: 'medium', // Default care level
          primary_caregiver_id: primaryCaregiverId,
          primary_caregiver_name: caregiverNames || 'Unassigned',
          primary_diagnosis: Array.isArray(patient.medical_conditions) && patient.medical_conditions.length > 0
            ? patient.medical_conditions[0]
            : '',
          medical_conditions: Array.isArray(patient.medical_conditions) ? patient.medical_conditions : [],
          allergies: Array.isArray(patient.allergies) ? patient.allergies : [],
          medications: Array.isArray(patient.medications) ? patient.medications : [],
          emergency_contact_name: patient.emergency_contact_name || '',
          emergency_contact_phone: patient.emergency_contact_phone || '',
          emergency_contact_relationship: '',
          admission_date: patient.created_at,
          total_visits: 0, // Would need to query visits table
          alert_count: 0,
          care_plan: patient.care_plan || '',
          fall_risk: false,
          dnr_status: false,
          notes: [],
        };
      });

      setPatients(transformedPatients);

      // Calculate stats
      const statsData = {
        total: transformedPatients.length,
        active: transformedPatients.filter((p) => p.status === 'active').length,
        pending: transformedPatients.filter((p) => p.status === 'pending').length,
        discharged: transformedPatients.filter((p) => p.status === 'discharged').length,
      };
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching patients:', error);
      toast.error('Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort patients
  const filteredPatients = useMemo(() => {
    let filtered = [...patients];

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((p) => p.status === statusFilter);
    }

    // Apply care level filter
    if (careLevelFilter !== 'all') {
      filtered = filtered.filter((p) => p.care_level === careLevelFilter);
    }

    // Apply search
    if (searchTerm.length >= 2) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.full_name.toLowerCase().includes(term) ||
          p.mrn.toLowerCase().includes(term) ||
          p.address.toLowerCase().includes(term) ||
          p.primary_diagnosis.toLowerCase().includes(term)
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return a.full_name.localeCompare(b.full_name);
        case 'name-desc':
          return b.full_name.localeCompare(a.full_name);
        case 'recent':
          return (
            new Date(b.admission_date).getTime() - new Date(a.admission_date).getTime()
          );
        case 'care-level': {
          const levelOrder = { high: 3, medium: 2, low: 1 };
          return levelOrder[b.care_level] - levelOrder[a.care_level];
        }
        default:
          return 0;
      }
    });

    return filtered;
  }, [patients, searchTerm, statusFilter, careLevelFilter, sortBy]);

  const handleStatusFilterChange = (status: string) => {
    setStatusFilter(status);
  };

  const handleSelectPatient = (id: string) => {
    setSelectedPatients((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectedPatients(checked ? filteredPatients.map((p) => p.id) : []);
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Page Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Patients</h1>
            <p className="text-muted-foreground">
              Manage patient information and care
            </p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add New Patient
          </Button>
        </div>

        {/* Stats Bar */}
        <PatientStatsBar
          stats={stats}
          onFilterChange={handleStatusFilterChange}
          activeFilter={statusFilter}
        />

        {/* Search & Filter Bar */}
        <PatientSearchBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          careLevelFilter={careLevelFilter}
          onCareLevelChange={setCareLevelFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {loading ? 'Loading...' : `Showing ${filteredPatients.length} of ${patients.length} patients`}
          </p>
          {selectedPatients.length > 0 && (
            <p className="text-sm text-primary font-medium">
              {selectedPatients.length} selected
            </p>
          )}
        </div>

        {/* Patients Grid/List */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading patients...</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPatients.map((patient) => (
              <PatientCard key={patient.id} patient={patient} />
            ))}
          </div>
        ) : (
          <PatientsList
            patients={filteredPatients}
            selectedPatients={selectedPatients}
            onSelectPatient={handleSelectPatient}
            onSelectAll={handleSelectAll}
          />
        )}

        {/* Empty State */}
        {!loading && filteredPatients.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No patients found</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
