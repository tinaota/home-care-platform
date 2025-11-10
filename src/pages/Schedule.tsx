import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronLeft, ChevronRight, Plus, Calendar, List } from 'lucide-react';
import { VisitCard } from '@/components/schedule/VisitCard';
import { CreateVisitModal } from '@/components/schedule/CreateVisitModal';
import { VisitDetailModal } from '@/components/schedule/VisitDetailModal';
import { CaregiverAvailability } from '@/components/schedule/CaregiverAvailability';
import { CompletedVisits } from '@/components/schedule/CompletedVisits';
import { PendingVisits } from '@/components/schedule/PendingVisits';
import { InProgressVisits } from '@/components/schedule/InProgressVisits';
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

const getMonthDates = (baseDate: Date = new Date()) => {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  const startDay = firstDay.getDay();
  const startDate = new Date(firstDay);
  startDate.setDate(firstDay.getDate() - (startDay === 0 ? 6 : startDay - 1));
  
  const weeks: Date[][] = [];
  let currentDate = new Date(startDate);
  
  for (let week = 0; week < 6; week++) {
    const weekDates: Date[] = [];
    for (let day = 0; day < 7; day++) {
      weekDates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    weeks.push(weekDates);
    
    if (currentDate > lastDay && currentDate.getDate() > 7) break;
  }
  
  return weeks;
};

export default function Schedule() {
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('calendar');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [selectedCaregiverId, setSelectedCaregiverId] = useState<string | null>(null);
  const [visits, setVisits] = useState<Visit[]>(mockVisits);

  const weekDates = getWeekDates(currentDate);
  const monthWeeks = getMonthDates(currentDate);
  const dayDate = currentDate;

  const handlePrev = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() - 1);
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setMonth(newDate.getMonth() - 1);
    }
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() + 1);
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
  };

  const getDateRangeLabel = () => {
    if (viewMode === 'day') {
      return currentDate.toLocaleDateString('en-US', { 
        weekday: 'long',
        month: 'long', 
        day: 'numeric', 
        year: 'numeric' 
      });
    } else if (viewMode === 'week') {
      return `${weekDates[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - ${weekDates[6].toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`;
    } else {
      return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }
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

  const getVisitsForDay = (date: Date) => {
    return visits.filter(visit => {
      const visitDate = new Date(visit.date);
      const isSameDay = visitDate.toDateString() === date.toDateString();
      
      if (!isSameDay) return false;
      if (selectedCaregiverId && visit.caregiverId !== selectedCaregiverId) return false;
      
      return true;
    }).sort((a, b) => {
      const timeA = parseInt(a.startTime.replace(':', ''));
      const timeB = parseInt(b.startTime.replace(':', ''));
      return timeA - timeB;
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
        <div className="space-y-4">
          {/* Top Row - View Mode & Date Navigation */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              {/* Calendar/List Toggle */}
              <div className="flex border rounded-lg overflow-hidden">
                <Button
                  variant={displayMode === 'calendar' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setDisplayMode('calendar')}
                  className="rounded-none gap-2 flex-1 sm:flex-initial"
                >
                  <Calendar className="h-4 w-4" />
                  <span className="hidden sm:inline">Calendar</span>
                </Button>
                <Button
                  variant={displayMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setDisplayMode('list')}
                  className="rounded-none gap-2 flex-1 sm:flex-initial"
                >
                  <List className="h-4 w-4" />
                  <span className="hidden sm:inline">List</span>
                </Button>
              </div>

              {/* Time Period Toggle - Only show in calendar mode */}
              {displayMode === 'calendar' && (
                <div className="flex border rounded-lg overflow-hidden">
                  <Button
                    variant={viewMode === 'day' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => handleViewModeChange('day')}
                    className="rounded-none flex-1 sm:flex-initial"
                  >
                    Day
                  </Button>
                  <Button
                    variant={viewMode === 'week' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => handleViewModeChange('week')}
                    className="rounded-none flex-1 sm:flex-initial"
                  >
                    Week
                  </Button>
                  <Button
                    variant={viewMode === 'month' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => handleViewModeChange('month')}
                    className="rounded-none flex-1 sm:flex-initial"
                  >
                    Month
                  </Button>
                </div>
              )}
            </div>

            {/* Date Navigation */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={handlePrev} className="shrink-0">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="text-xs sm:text-sm font-medium min-w-0 text-center px-2 truncate">
                {getDateRangeLabel()}
              </div>
              <Button variant="outline" size="icon" onClick={handleNext} className="shrink-0">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Bottom Row - Filters & Actions */}
          <div className="flex flex-col sm:flex-row items-stretch gap-2">
            <div className="grid grid-cols-2 sm:flex sm:flex-1 gap-2">
              <Select defaultValue="all-caregivers">
                <SelectTrigger className="w-full sm:w-[150px]">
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
                <SelectTrigger className="w-full sm:w-[150px]">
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
                <SelectTrigger className="w-full sm:w-[150px] col-span-2 sm:col-span-1">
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
            </div>

            <Button onClick={() => setCreateModalOpen(true)} className="gap-2 w-full sm:w-auto">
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
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Main Calendar */}
            <div className="flex-1 bg-card rounded-lg border overflow-hidden">
              <div className="overflow-x-auto">
                <div className="inline-block min-w-full min-w-[600px] sm:min-w-full">
                  {/* Day View */}
                  {viewMode === 'day' && (
                    <>
                      {/* Day Header */}
                      <div className="grid grid-cols-2 border-b bg-muted/50">
                        <div className="p-4 text-sm font-medium text-muted-foreground">Time</div>
                        <div className="p-4 text-center border-l">
                          <div className="text-sm font-medium">
                            {dayDate.toLocaleDateString('en-US', { weekday: 'short' })}
                          </div>
                          <div className={cn(
                            "text-lg font-bold mt-1",
                            dayDate.toDateString() === new Date().toDateString() && "text-primary"
                          )}>
                            {dayDate.getDate()}
                          </div>
                        </div>
                      </div>

                      {/* Time Slots */}
                      <div className="relative">
                        {timeSlots.map((timeSlot) => {
                          const slotVisits = getVisitsForSlot(dayDate, timeSlot);
                          return (
                            <div key={timeSlot} className="grid grid-cols-2 border-b" style={{ minHeight: '60px' }}>
                              <div className="p-4 text-sm text-muted-foreground font-medium border-r bg-muted/20">
                                {timeSlot}
                              </div>
                              <div className="border-l p-2 relative">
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
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {/* Week View */}
                  {viewMode === 'week' && (
                    <>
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
                        {timeSlots.map((timeSlot) => (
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
                    </>
                  )}

                  {/* Month View */}
                  {viewMode === 'month' && (
                    <>
                      {/* Month Header */}
                      <div className="grid grid-cols-7 border-b bg-muted/50">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                          <div key={day} className="p-4 text-center text-sm font-medium text-muted-foreground border-l first:border-l-0">
                            {day}
                          </div>
                        ))}
                      </div>

                      {/* Month Grid */}
                      <div>
                        {monthWeeks.map((week, weekIndex) => (
                          <div key={weekIndex} className="grid grid-cols-7 border-b last:border-b-0">
                            {week.map((date, dateIndex) => {
                              const dayVisits = getVisitsForDay(date);
                              const isCurrentMonth = date.getMonth() === currentDate.getMonth();
                              const isToday = date.toDateString() === new Date().toDateString();
                              
                              return (
                                <div
                                  key={dateIndex}
                                  className={cn(
                                    "min-h-[120px] p-2 border-l first:border-l-0",
                                    !isCurrentMonth && "bg-muted/20"
                                  )}
                                >
                                  <div className={cn(
                                    "text-sm font-semibold mb-2",
                                    isToday && "text-primary",
                                    !isCurrentMonth && "text-muted-foreground"
                                  )}>
                                    {date.getDate()}
                                  </div>
                                  <div className="space-y-1">
                                    {dayVisits.slice(0, 3).map(visit => {
                                      const patient = mockPatients.find(p => p.id === visit.patientId);
                                      if (!patient) return null;

                                      return (
                                        <div
                                          key={visit.id}
                                          onClick={() => handleVisitClick(visit)}
                                          className={cn(
                                            "text-xs p-1 rounded cursor-pointer hover:opacity-80 truncate",
                                            visit.visitType === 'personal-care' && "bg-blue-500/20 text-blue-700 dark:text-blue-300",
                                            visit.visitType === 'skilled-nursing' && "bg-purple-500/20 text-purple-700 dark:text-purple-300",
                                            visit.visitType === 'therapy' && "bg-green-500/20 text-green-700 dark:text-green-300",
                                            visit.visitType === 'companion' && "bg-orange-500/20 text-orange-700 dark:text-orange-300"
                                          )}
                                        >
                                          {visit.startTime} {patient.name}
                                        </div>
                                      );
                                    })}
                                    {dayVisits.length > 3 && (
                                      <div className="text-xs text-muted-foreground pl-1">
                                        +{dayVisits.length - 3} more
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="w-full lg:w-80 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                <div className="bg-card rounded-lg border">
                  <CaregiverAvailability
                    caregivers={mockCaregivers}
                    onSelectCaregiver={setSelectedCaregiverId}
                  />
                </div>
                
                <InProgressVisits
                  visits={visits}
                  patients={mockPatients}
                  caregivers={mockCaregivers}
                  onVisitClick={handleVisitClick}
                />
                
                <PendingVisits
                  visits={visits}
                  patients={mockPatients}
                  caregivers={mockCaregivers}
                  onVisitClick={handleVisitClick}
                />
                
                <CompletedVisits
                  visits={visits}
                  patients={mockPatients}
                  caregivers={mockCaregivers}
                  onVisitClick={handleVisitClick}
                />
              </div>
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
