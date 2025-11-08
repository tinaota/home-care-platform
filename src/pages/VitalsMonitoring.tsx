import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AlertSidebar } from '@/components/vitals/AlertSidebar';
import { VitalsFilters } from '@/components/vitals/VitalsFilters';
import { VitalsTable } from '@/components/vitals/VitalsTable';
import { PatientVitalsModal } from '@/components/vitals/PatientVitalsModal';
import { ConfigureAlertsModal } from '@/components/vitals/ConfigureAlertsModal';
import { mockVitalsData } from '@/data/mockVitalsData';

export type AlertStatus = 'all' | 'critical' | 'concerning' | 'normal';
export type DateRange = 'today' | 'last7days' | 'last30days' | 'custom';

export default function VitalsMonitoring() {
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  const [configureAlertsOpen, setConfigureAlertsOpen] = useState(false);
  const [filters, setFilters] = useState({
    patientId: 'all',
    alertStatus: 'all' as AlertStatus,
    dateRange: 'last7days' as DateRange,
    caregiverId: 'all',
  });

  const handlePatientSelect = (patientId: string) => {
    setSelectedPatient(patientId);
  };

  const handleCloseModal = () => {
    setSelectedPatient(null);
  };

  const filteredData = mockVitalsData.filter((patient) => {
    if (filters.patientId !== 'all' && patient.id !== filters.patientId) return false;
    if (filters.alertStatus !== 'all' && patient.alertStatus !== filters.alertStatus) return false;
    if (filters.caregiverId !== 'all' && patient.recordedBy.id !== filters.caregiverId) return false;
    return true;
  });

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-4rem)] gap-6">
        {/* Alert Priority Sidebar */}
        <AlertSidebar onPatientSelect={handlePatientSelect} />

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-foreground mb-2">Vitals Monitoring</h1>
            <p className="text-muted-foreground">Track and analyze patient vital signs across your patient population</p>
          </div>

          <VitalsFilters
            filters={filters}
            onFiltersChange={setFilters}
            onConfigureAlerts={() => setConfigureAlertsOpen(true)}
          />

          <VitalsTable
            data={filteredData}
            onPatientSelect={handlePatientSelect}
          />
        </div>
      </div>

      {selectedPatient && (
        <PatientVitalsModal
          patientId={selectedPatient}
          open={!!selectedPatient}
          onClose={handleCloseModal}
        />
      )}

      <ConfigureAlertsModal
        open={configureAlertsOpen}
        onClose={() => setConfigureAlertsOpen(false)}
      />
    </DashboardLayout>
  );
}
