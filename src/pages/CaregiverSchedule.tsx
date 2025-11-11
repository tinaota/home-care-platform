import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { VisitCard } from '@/components/caregiver/VisitCard';
import { CheckInModal } from '@/components/caregiver/CheckInModal';
import { CheckOutModal } from '@/components/caregiver/CheckOutModal';
import { mockCaregiverVisits, mockCaregiverPatients } from '@/data/mockCaregiverData';
import { CaregiverVisit } from '@/types/caregiver';
import { CheckCircle, Clock, Calendar } from 'lucide-react';
import { toast } from 'sonner';

type ViewMode = 'list' | 'calendar';
type DateFilter = 'today' | 'week' | 'custom';
type StatusFilter = 'all' | 'upcoming' | 'completed';

export default function CaregiverSchedule() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [visits, setVisits] = useState<CaregiverVisit[]>(mockCaregiverVisits.slice(0, 5));
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [checkOutModalOpen, setCheckOutModalOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<CaregiverVisit | null>(null);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const totalVisits = visits.length;
  const completedVisits = visits.filter(v => v.status === 'completed').length;
  const remainingVisits = totalVisits - completedVisits;
  const totalHours = visits.reduce((acc, v) => acc + v.duration, 0) / 60;

  const filteredVisits = visits.filter(v => {
    if (statusFilter === 'upcoming' && v.status === 'completed') return false;
    if (statusFilter === 'completed' && v.status !== 'completed') return false;
    return true;
  });

  const getNextVisitIndex = () => {
    const now = new Date();
    const upcomingVisits = filteredVisits
      .map((v, index) => ({ visit: v, index }))
      .filter(({ visit }) => visit.status !== 'completed' && new Date(visit.date) >= now)
      .sort((a, b) => new Date(a.visit.date).getTime() - new Date(b.visit.date).getTime());
    
    return upcomingVisits.length > 0 ? upcomingVisits[0].index : -1;
  };

  const nextVisitIndex = getNextVisitIndex();

  const handleCheckIn = (visit: CaregiverVisit) => {
    setSelectedVisit(visit);
    setCheckInModalOpen(true);
  };

  const handleConfirmCheckIn = (lateReason?: string) => {
    if (!selectedVisit) return;

    setVisits(visits.map(v => 
      v.id === selectedVisit.id 
        ? { ...v, status: 'checked-in', checkInTime: new Date(), lateReason } 
        : v
    ));

    toast.success('Checked in successfully');
    setTimeout(() => {
      navigate(`/visit/${selectedVisit.id}`);
    }, 3000);
  };

  const handleCheckOut = (visit: CaregiverVisit) => {
    setSelectedVisit(visit);
    setCheckOutModalOpen(true);
  };

  const handleConfirmCheckOut = () => {
    if (!selectedVisit) return;

    setVisits(visits.map(v => 
      v.id === selectedVisit.id 
        ? { ...v, status: 'completed', checkOutTime: new Date() } 
        : v
    ));

    toast.success('Visit completed successfully');
  };

  const handleViewDetails = (visit: CaregiverVisit) => {
    navigate(`/visit/${visit.id}`);
  };

  const handleContactPatient = (visit: CaregiverVisit) => {
    const patient = mockCaregiverPatients.find(p => p.id === visit.patientId);
    if (patient) {
      window.open(`tel:${patient.phone}`);
    }
  };

  const handleGetDirections = (visit: CaregiverVisit) => {
    const patient = mockCaregiverPatients.find(p => p.id === visit.patientId);
    if (patient) {
      const address = encodeURIComponent(patient.address);
      window.open(`https://www.google.com/maps/search/?api=1&query=${address}`, '_blank');
    }
  };

  const handleViewModeChange = (mode: ViewMode) => {
    if (mode === 'calendar') {
      toast.info('Coming soon', {
        description: 'Calendar view will be available soon.'
      });
      return;
    }
    setViewMode(mode);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">My Schedule</h1>
          <p className="text-xl text-muted-foreground">{today}</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Visits</p>
                <p className="text-3xl font-bold">{totalVisits}</p>
              </div>
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-3xl font-bold text-success">{completedVisits}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Remaining</p>
                <p className="text-3xl font-bold text-primary">{remainingVisits}</p>
              </div>
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Hours Today</p>
                <p className="text-3xl font-bold">{totalHours.toFixed(1)}</p>
              </div>
              <Clock className="h-8 w-8 text-muted-foreground" />
            </div>
          </Card>
        </div>

        {/* Filters & Controls */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="flex border rounded-lg overflow-hidden">
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => handleViewModeChange('list')}
                className="rounded-none"
              >
                List
              </Button>
              <Button
                variant={viewMode === 'calendar' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => handleViewModeChange('calendar')}
                className="rounded-none"
              >
                Calendar
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Select value={dateFilter} onValueChange={(v) => setDateFilter(v as DateFilter)}>
              <SelectTrigger className="w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="custom">Custom Date</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
              <SelectTrigger className="w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="upcoming">Upcoming</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Visit List */}
        <div className="space-y-4">
          {filteredVisits.map((visit, index) => {
            const patient = mockCaregiverPatients.find(p => p.id === visit.patientId);
            if (!patient) return null;

            return (
              <VisitCard
                key={visit.id}
                visit={visit}
                patient={patient}
                isNextVisit={index === nextVisitIndex}
                onCheckIn={() => handleCheckIn(visit)}
                onViewDetails={() => handleViewDetails(visit)}
                onContactPatient={() => handleContactPatient(visit)}
                onGetDirections={() => handleGetDirections(visit)}
              />
            );
          })}

          {filteredVisits.length === 0 && (
            <Card className="p-12 text-center">
              <p className="text-lg text-muted-foreground">No visits found</p>
            </Card>
          )}
        </div>
      </div>

      <CheckInModal
        open={checkInModalOpen}
        onOpenChange={setCheckInModalOpen}
        visit={selectedVisit}
        patient={selectedVisit ? mockCaregiverPatients.find(p => p.id === selectedVisit.patientId) || null : null}
        onConfirmCheckIn={handleConfirmCheckIn}
      />

      <CheckOutModal
        open={checkOutModalOpen}
        onOpenChange={setCheckOutModalOpen}
        visit={selectedVisit}
        patient={selectedVisit ? mockCaregiverPatients.find(p => p.id === selectedVisit.patientId) || null : null}
        onConfirmCheckOut={handleConfirmCheckOut}
      />
    </DashboardLayout>
  );
}
