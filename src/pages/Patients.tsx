import React, { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { PatientStatsBar } from '@/components/patients/PatientStatsBar';
import { PatientSearchBar } from '@/components/patients/PatientSearchBar';
import { PatientCard } from '@/components/patients/PatientCard';
import { PatientsList } from '@/components/patients/PatientsList';
import { mockPatients, getPatientStats } from '@/data/mockPatientsData';

export default function Patients() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [careLevelFilter, setCareLevelFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name-asc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedPatients, setSelectedPatients] = useState<string[]>([]);

  const stats = getPatientStats();

  // Filter and sort patients
  const filteredPatients = useMemo(() => {
    let filtered = [...mockPatients];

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
  }, [searchTerm, statusFilter, careLevelFilter, sortBy]);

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
            Showing {filteredPatients.length} of {mockPatients.length} patients
          </p>
          {selectedPatients.length > 0 && (
            <p className="text-sm text-primary font-medium">
              {selectedPatients.length} selected
            </p>
          )}
        </div>

        {/* Patients Grid/List */}
        {viewMode === 'grid' ? (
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
        {filteredPatients.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No patients found</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
