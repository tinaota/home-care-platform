import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronLeft, ChevronRight, Plus, Calendar, List } from 'lucide-react';
import { VisitCard } from '@/components/schedule/VisitCard';
import { CreateVisitModal } from '@/components/schedule/CreateVisitModal';
import { VisitDetailModal } from '@/components/schedule/VisitDetailModal';
import { CaregiverAvailability } from '@/components/schedule/CaregiverAvailability';
import { ScheduleListView } from '@/components/schedule/ScheduleListView';
import { mockPatients, mockCaregivers, mockVisits } from '@/data/mockScheduleData';
import { Visit, CreateVisitFormData } from '@/types/schedule';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type ViewMode = 'day' | 'week' | 'month';
type DisplayMode = 'calendar' | 'list';

const timeSlots = Array.from({ length: 13 }, (_, i) => {
  const hour = i + 8; // 8am to 8pm
  return `${hour.toString().padStart(2, '0')}:00`;
});

const getWeekDates = (baseDate: Date = new Date()) => {
  const current = new Date(baseDate);
  const day = current.getDay();
  const diff = current.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
  const monday = new Date(current.setDate(diff));
  
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    return date;
  });
};

export default function Schedule() {
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('calendar');
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [selectedCaregiverId, setSelectedCaregiverId] = useState<string | null>(null);
  const [visits, setVisits] = useState<Visit[]>(mockVisits);

  const weekDates = getWeekDates(currentWeek);

  const handlePrevWeek = () => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentWeek(newDate);
  };

  const handleNextWeek = () => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentWeek(newDate);
  };

  const handleViewModeChange = (mode: ViewMode) => {
    if (mode !== 'week') {
      toast.info('Coming soon', {
        description: `${mode.charAt(0).toUpperCase() + mode.slice(1)} view will be available soon.`
      });
      return;
    }
    setViewMode(mode);
  };

  const handleCreateVisit = (data: CreateVisitFormData) => {
    const newVisit: Visit = {
      id: `v${Date.now()}`,
      patientId: data.patientId,
      caregiverId: data.caregiverId,
      date: data.date,
      startTime: data.startTime,
      duration: data.duration,
      visitType: data.visitType,
      status: 'scheduled',
      notes: data.notes,
      carePlan: {
        tasks: ['Personal hygiene', 'Medication assistance', 'Vital signs check'],
        specialInstructions: 'Standard care protocol',
        requiredEquipment: 'None'
      }
    };

    setVisits([...visits, newVisit]);
    setCreateModalOpen(false);
    toast.success('Visit created successfully');
  };

  const handleVisitClick = (visit: Visit) => {
    setSelectedVisit(visit);
    setDetailModalOpen(true);
  };

  const getVisitsForSlot = (date: Date, timeSlot: string) => {
    return visits.filter(visit => {
      const visitDate = new Date(visit.date);
      const isSameDay = visitDate.toDateString() === date.toDateString();
      const visitHour = parseInt(visit.startTime.split(':')[0]);
      const slotHour = parseInt(timeSlot.split(':')[0]);
      
      if (!isSameDay) return false;
      if (selectedCaregiverId && visit.caregiverId !== selectedCaregiverId) return false;
      
      return visitHour === slotHour;
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Schedule</h1>
        </div>

        {/* Controls Bar */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            {/* Calendar/List Toggle */}
            <div className="flex border rounded-lg overflow-hidden">
              <Button
                variant={displayMode === 'calendar' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setDisplayMode('calendar')}
                className="rounded-none gap-2"
              >
                <Calendar className="h-4 w-4" />
                Calendar
              </Button>
              <Button
                variant={displayMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setDisplayMode('list')}
                className="rounded-none gap-2"
              >
                <List className="h-4 w-4" />
                List
              </Button>
            </div>

            {/* Time Period Toggle - Only show in calendar mode */}
            {displayMode === 'calendar' && (
              <div className="flex border rounded-lg overflow-hidden ml-2">
                <Button
                  variant={viewMode === 'day' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => handleViewModeChange('day')}
                  className="rounded-none"
                >
                  Day
                </Button>
                <Button
                  variant={viewMode === 'week' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => handleViewModeChange('week')}
                  className="rounded-none"
                >
                  Week
                </Button>
                <Button
                  variant={viewMode === 'month' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => handleViewModeChange('month')}
                  className="rounded-none"
                >
                  Month
                </Button>
              </div>
            )}

            <div className="flex items-center gap-2 ml-4">
              <Button variant="outline" size="icon" onClick={handlePrevWeek}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="text-sm font-medium min-w-[200px] text-center">
                {weekDates[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} -{' '}
                {weekDates[6].toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
              <Button variant="outline" size="icon" onClick={handleNextWeek}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Select defaultValue="all-caregivers">
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-caregivers">All Caregivers</SelectItem>
                {mockCaregivers.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select defaultValue="all-patients">
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-patients">All Patients</SelectItem>
                {mockPatients.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select defaultValue="all-types">
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-types">All Visit Types</SelectItem>
                <SelectItem value="personal-care">Personal Care</SelectItem>
                <SelectItem value="skilled-nursing">Skilled Nursing</SelectItem>
                <SelectItem value="therapy">Therapy</SelectItem>
                <SelectItem value="companion">Companion</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={() => setCreateModalOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Visit
            </Button>
          </div>
        </div>

        {/* Content Area */}
        {displayMode === 'list' ? (
          <ScheduleListView
            visits={visits}
            patients={mockPatients}
            caregivers={mockCaregivers}
            onVisitClick={handleVisitClick}
          />
        ) : (
          <div className="flex gap-4">
            {/* Main Calendar */}
            <div className="flex-1 bg-card rounded-lg border overflow-hidden">
            <div className="overflow-x-auto">
              <div className="inline-block min-w-full">
                {/* Week Header */}
                <div className="grid grid-cols-8 border-b bg-muted/50">
                  <div className="p-4 text-sm font-medium text-muted-foreground">Time</div>
                  {weekDates.map((date, i) => (
                    <div key={i} className="p-4 text-center border-l">
                      <div className="text-sm font-medium">
                        {date.toLocaleDateString('en-US', { weekday: 'short' })}
                      </div>
                      <div className={cn(
                        "text-lg font-bold mt-1",
                        date.toDateString() === new Date().toDateString() && "text-primary"
                      )}>
                        {date.getDate()}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Time Slots */}
                <div className="relative">
                  {timeSlots.map((timeSlot, timeIndex) => (
                    <div key={timeSlot} className="grid grid-cols-8 border-b" style={{ minHeight: '60px' }}>
                      <div className="p-4 text-sm text-muted-foreground font-medium border-r bg-muted/20">
                        {timeSlot}
                      </div>
                      {weekDates.map((date, dateIndex) => {
                        const slotVisits = getVisitsForSlot(date, timeSlot);
                        return (
                          <div
                            key={`${timeSlot}-${dateIndex}`}
                            className="border-l p-2 relative"
                          >
                            {slotVisits.map(visit => {
                              const patient = mockPatients.find(p => p.id === visit.patientId);
                              const caregiver = mockCaregivers.find(c => c.id === visit.caregiverId);
                              if (!patient || !caregiver) return null;

                              return (
                                <VisitCard
                                  key={visit.id}
                                  visit={visit}
                                  patient={patient}
                                  caregiver={caregiver}
                                  onClick={() => handleVisitClick(visit)}
                                />
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

            {/* Right Sidebar */}
            <div className="w-80 bg-card rounded-lg border">
              <CaregiverAvailability
                caregivers={mockCaregivers}
                onSelectCaregiver={setSelectedCaregiverId}
              />
            </div>
          </div>
        )}
      </div>

      <CreateVisitModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onCreateVisit={handleCreateVisit}
      />

      <VisitDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        visit={selectedVisit}
        patient={selectedVisit ? mockPatients.find(p => p.id === selectedVisit.patientId) || null : null}
        caregiver={selectedVisit ? mockCaregivers.find(c => c.id === selectedVisit.caregiverId) || null : null}
      />
    </DashboardLayout>
  );
}
