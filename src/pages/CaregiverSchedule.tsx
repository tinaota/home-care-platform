import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { VisitCard } from '@/components/caregiver/VisitCard';
import { CheckInModal } from '@/components/caregiver/CheckInModal';
import { CheckOutModal } from '@/components/caregiver/CheckOutModal';
import { CaregiverCalendarView } from '@/components/caregiver/CaregiverCalendarView';
import { CaregiverVisit } from '@/types/caregiver';
import { CheckCircle, Clock, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

type ViewMode = 'list' | 'calendar';
type DateFilter = 'today' | 'week' | 'custom';
type StatusFilter = 'all' | 'upcoming' | 'completed';

export default function CaregiverSchedule() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [visits, setVisits] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [checkOutModalOpen, setCheckOutModalOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<any | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [remainingCount, setRemainingCount] = useState(0);
  const pageSize = 5;

  useEffect(() => {
    if (user) {
      fetchVisitsAndPatients();
    }
  }, [user, currentPage, viewMode]);

  // Real-time subscription for visit updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('visits-changes')
      .on(
        'postgres_changes',
        {
          event: '*', // Listen to all events (INSERT, UPDATE, DELETE)
          schema: 'public',
          table: 'visits',
          filter: `caregiver_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('Real-time visit update:', payload);
          // Refetch data when any change occurs
          fetchVisitsAndPatients();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchVisitsAndPatients = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      
      // Fetch total count
      const { count, error: countError } = await supabase
        .from('visits')
        .select('*', { count: 'exact', head: true })
        .eq('caregiver_id', user.id);

      if (countError) throw countError;
      setTotalCount(count || 0);

      // Fetch completed count
      const { count: completedCountData, error: completedError } = await supabase
        .from('visits')
        .select('*', { count: 'exact', head: true })
        .eq('caregiver_id', user.id)
        .eq('status', 'completed');

      if (completedError) throw completedError;
      setCompletedCount(completedCountData || 0);
      setRemainingCount((count || 0) - (completedCountData || 0));

      // For calendar view, fetch all visits without pagination
      // For list view, use pagination
      const isCalendarMode = viewMode === 'calendar';
      
      const query = supabase
        .from('visits')
        .select('*')
        .eq('caregiver_id', user.id)
        .order('scheduled_start', { ascending: true });

      const { data: visitsData, error: visitsError } = isCalendarMode
        ? await query
        : await query.range((currentPage - 1) * pageSize, currentPage * pageSize - 1);

      if (visitsError) throw visitsError;

      // Get unique patient IDs from visits
      const patientIds = [...new Set(visitsData?.map(v => v.patient_id) || [])];

      // Fetch patient details
      const { data: patientsData, error: patientsError } = await supabase
        .from('patients')
        .select('*, profiles(full_name, avatar_url)')
        .in('id', patientIds);

      if (patientsError) throw patientsError;

      setVisits(visitsData || []);
      setPatients(patientsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load visits');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Use counts from database for accurate totals
  const totalVisits = totalCount;
  const completedVisits = completedCount;
  const remainingVisits = remainingCount;
  const totalHours = visits.reduce((acc, v) => {
    const start = new Date(v.scheduled_start);
    const end = new Date(v.scheduled_end);
    return acc + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  }, 0);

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

  const handleContactPatient = (visit: any) => {
    const patient = patients.find(p => p.id === visit.patient_id);
    if (patient?.phone) {
      window.open(`tel:${patient.phone}`);
    }
  };

  const handleGetDirections = (visit: any) => {
    const patient = patients.find(p => p.id === visit.patient_id);
    if (patient?.address) {
      const address = encodeURIComponent(patient.address);
      window.open(`https://www.google.com/maps/search/?api=1&query=${address}`, '_blank');
    }
  };

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    setCurrentPage(1); // Reset pagination when switching views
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
            <Select value={dateFilter} onValueChange={(v) => {
              setDateFilter(v as DateFilter);
              setCurrentPage(1);
            }}>
              <SelectTrigger className="w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="custom">Custom Date</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={(v) => {
              setStatusFilter(v as StatusFilter);
              setCurrentPage(1);
            }}>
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

        {/* Calendar or List View */}
        {viewMode === 'calendar' ? (
          <div className="space-y-4">
            {loading ? (
              <Card className="p-12 text-center">
                <p className="text-lg text-muted-foreground">Loading visits...</p>
              </Card>
            ) : (
              <CaregiverCalendarView
                visits={visits}
                patients={patients}
                onVisitClick={handleViewDetails}
                onContactPatient={handleContactPatient}
                onGetDirections={handleGetDirections}
              />
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {loading ? (
              <Card className="p-12 text-center">
                <p className="text-lg text-muted-foreground">Loading visits...</p>
              </Card>
            ) : filteredVisits.length > 0 ? (
              filteredVisits.map((visit, index) => {
                const patient = patients.find(p => p.id === visit.patient_id);
                if (!patient) return null;

                // Convert DB visit to CaregiverVisit format
                const caregiverVisit: CaregiverVisit = {
                  id: visit.id,
                  patientId: visit.patient_id,
                  date: new Date(visit.scheduled_start),
                  startTime: new Date(visit.scheduled_start).toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit',
                    hour12: false 
                  }),
                  endTime: new Date(visit.scheduled_end).toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit',
                    hour12: false 
                  }),
                  duration: (new Date(visit.scheduled_end).getTime() - new Date(visit.scheduled_start).getTime()) / (1000 * 60),
                  visitType: visit.visit_type || 'Personal Care',
                  status: visit.status === 'completed' ? 'completed' : 'upcoming',
                  specialInstructions: visit.notes || '',
                  accessNotes: ''
                };

                const patientInfo = {
                  id: patient.id,
                  name: patient.profiles?.full_name || 'Unknown Patient',
                  initials: patient.profiles?.full_name?.split(' ').map((n: string) => n[0]).join('') || '??',
                  age: patient.date_of_birth ? new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear() : 0,
                  gender: 'Unknown',
                  address: patient.address || '',
                  phone: patient.phone || '',
                  allergies: [],
                  medications: [],
                  diagnoses: {
                    primary: '',
                    secondary: [],
                    specialNotes: []
                  },
                  emergencyContacts: [],
                  carePlan: {
                    personalCare: [],
                    medication: [],
                    mealPrep: [],
                    housekeeping: [],
                    other: [],
                    equipmentNeeded: []
                  }
                };

                return (
                  <VisitCard
                    key={visit.id}
                    visit={caregiverVisit}
                    patient={patientInfo}
                    isNextVisit={index === nextVisitIndex}
                    onCheckIn={() => handleCheckIn(caregiverVisit)}
                    onViewDetails={() => handleViewDetails(caregiverVisit)}
                    onContactPatient={() => handleContactPatient(visit)}
                    onGetDirections={() => handleGetDirections(visit)}
                  />
                );
              })
            ) : (
              <Card className="p-12 text-center">
                <p className="text-lg text-muted-foreground">No visits found</p>
              </Card>
            )}
          </div>
        )}

        {/* Pagination - only show in list view */}
        {viewMode === 'list' && totalCount > pageSize && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t pt-4">
            <p className="text-sm text-muted-foreground">
              Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, totalCount)} of {totalCount} visits
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <div className="hidden sm:flex items-center gap-1">
                {Array.from({ length: Math.ceil(totalCount / pageSize) }, (_, i) => i + 1).map(page => (
                  <Button
                    key={page}
                    variant={currentPage === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className="w-10"
                  >
                    {page}
                  </Button>
                ))}
              </div>
              <div className="sm:hidden">
                <span className="text-sm text-muted-foreground px-2">
                  Page {currentPage} of {Math.ceil(totalCount / pageSize)}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(Math.ceil(totalCount / pageSize), p + 1))}
                disabled={currentPage === Math.ceil(totalCount / pageSize)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      <CheckInModal
        open={checkInModalOpen}
        onOpenChange={setCheckInModalOpen}
        visit={selectedVisit}
        patient={selectedVisit ? patients.find(p => p.id === selectedVisit.patientId) : null}
        onConfirmCheckIn={handleConfirmCheckIn}
      />

      <CheckOutModal
        open={checkOutModalOpen}
        onOpenChange={setCheckOutModalOpen}
        visit={selectedVisit}
        patient={selectedVisit ? patients.find(p => p.id === selectedVisit.patientId) : null}
        onConfirmCheckOut={handleConfirmCheckOut}
      />
    </DashboardLayout>
  );
}
