import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, startOfWeek, endOfWeek, addMonths, subMonths, addWeeks, subWeeks } from 'date-fns';

interface CaregiverCalendarViewProps {
  visits: any[];
  patients: any[];
  onVisitClick: (visit: any) => void;
  onContactPatient: (visit: any) => void;
  onGetDirections: (visit: any) => void;
}

type CalendarView = 'month' | 'week';

export function CaregiverCalendarView({ 
  visits, 
  patients, 
  onVisitClick,
  onContactPatient,
  onGetDirections 
}: CaregiverCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarView, setCalendarView] = useState<CalendarView>('month');

  const getVisitsForDate = (date: Date) => {
    return visits.filter(visit => 
      isSameDay(new Date(visit.scheduled_start), date)
    );
  };

  const getPatientName = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    return patient?.profiles?.full_name || 'Unknown Patient';
  };

  const getPatientInitials = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    const name = patient?.profiles?.full_name || '??';
    return name.split(' ').map((n: string) => n[0]).join('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-success/10 text-success border-success/20';
      case 'in-progress':
        return 'bg-primary/10 text-primary border-primary/20';
      case 'scheduled':
        return 'bg-muted text-foreground border-border';
      default:
        return 'bg-muted text-foreground border-border';
    }
  };

  const handlePrevious = () => {
    if (calendarView === 'month') {
      setCurrentDate(subMonths(currentDate, 1));
    } else {
      setCurrentDate(subWeeks(currentDate, 1));
    }
  };

  const handleNext = () => {
    if (calendarView === 'month') {
      setCurrentDate(addMonths(currentDate, 1));
    } else {
      setCurrentDate(addWeeks(currentDate, 1));
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);
    
    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
      <div className="space-y-4">
        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map(day => (
            <div key={day} className="text-center font-semibold text-sm text-muted-foreground py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-2">
          {days.map(day => {
            const dayVisits = getVisitsForDate(day);
            const isToday = isSameDay(day, new Date());
            const isCurrentMonth = isSameMonth(day, currentDate);

            return (
              <Card
                key={day.toISOString()}
                className={`p-2 min-h-[120px] ${
                  !isCurrentMonth ? 'opacity-40' : ''
                } ${isToday ? 'ring-2 ring-primary' : ''}`}
              >
                <div className="flex flex-col h-full">
                  <div className={`text-sm font-medium mb-1 ${
                    isToday ? 'text-primary' : 'text-foreground'
                  }`}>
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-1 flex-1 overflow-y-auto">
                    {dayVisits.slice(0, 3).map(visit => (
                      <button
                        key={visit.id}
                        onClick={() => onVisitClick(visit)}
                        className={`w-full text-left text-xs p-1 rounded border ${getStatusColor(visit.status)} hover:opacity-80 transition-opacity`}
                      >
                        <div className="font-medium truncate">
                          {format(new Date(visit.scheduled_start), 'HH:mm')}
                        </div>
                        <div className="truncate text-xs opacity-80">
                          {getPatientInitials(visit.patient_id)}
                        </div>
                      </button>
                    ))}
                    {dayVisits.length > 3 && (
                      <div className="text-xs text-muted-foreground text-center">
                        +{dayVisits.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate);
    const weekEnd = endOfWeek(currentDate);
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
    const hours = Array.from({ length: 24 }, (_, i) => i);

    return (
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Day headers */}
          <div className="grid grid-cols-8 gap-2 mb-2">
            <div className="text-sm font-semibold text-muted-foreground">Time</div>
            {days.map(day => {
              const isToday = isSameDay(day, new Date());
              return (
                <div
                  key={day.toISOString()}
                  className={`text-center ${isToday ? 'text-primary font-bold' : 'text-muted-foreground'}`}
                >
                  <div className="text-sm font-semibold">{format(day, 'EEE')}</div>
                  <div className={`text-lg ${isToday ? 'bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center mx-auto' : ''}`}>
                    {format(day, 'd')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Time slots */}
          <div className="space-y-0 border rounded-lg overflow-hidden">
            {hours.map(hour => (
              <div key={hour} className="grid grid-cols-8 gap-0 border-b last:border-b-0">
                <div className="p-2 text-xs text-muted-foreground border-r bg-muted/30">
                  {format(new Date().setHours(hour, 0), 'HH:mm')}
                </div>
                {days.map(day => {
                  const dayVisits = getVisitsForDate(day).filter(visit => {
                    const visitHour = new Date(visit.scheduled_start).getHours();
                    return visitHour === hour;
                  });

                  return (
                    <div key={`${day.toISOString()}-${hour}`} className="p-1 border-r last:border-r-0 min-h-[60px] bg-background">
                      {dayVisits.map(visit => (
                        <button
                          key={visit.id}
                          onClick={() => onVisitClick(visit)}
                          className={`w-full text-left text-xs p-2 rounded mb-1 border ${getStatusColor(visit.status)} hover:opacity-80 transition-opacity`}
                        >
                          <div className="font-medium">
                            {format(new Date(visit.scheduled_start), 'HH:mm')} - {format(new Date(visit.scheduled_end), 'HH:mm')}
                          </div>
                          <div className="truncate mt-1">
                            {getPatientName(visit.patient_id)}
                          </div>
                          <Badge variant="outline" className="text-xs mt-1">
                            {visit.visit_type}
                          </Badge>
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Calendar Controls */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePrevious}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleToday}>
            Today
          </Button>
          <Button variant="outline" size="sm" onClick={handleNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2 ml-4">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <span className="text-lg font-semibold">
              {calendarView === 'month' 
                ? format(currentDate, 'MMMM yyyy')
                : `Week of ${format(startOfWeek(currentDate), 'MMM d, yyyy')}`
              }
            </span>
          </div>
        </div>

        <div className="flex border rounded-lg overflow-hidden">
          <Button
            variant={calendarView === 'month' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setCalendarView('month')}
            className="rounded-none"
          >
            Month
          </Button>
          <Button
            variant={calendarView === 'week' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setCalendarView('week')}
            className="rounded-none"
          >
            Week
          </Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-success/10 border border-success/20" />
          <span className="text-sm text-muted-foreground">Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-primary/10 border border-primary/20" />
          <span className="text-sm text-muted-foreground">In Progress</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-muted border border-border" />
          <span className="text-sm text-muted-foreground">Scheduled</span>
        </div>
      </div>

      {/* Calendar View */}
      {calendarView === 'month' ? renderMonthView() : renderWeekView()}
    </div>
  );
}
