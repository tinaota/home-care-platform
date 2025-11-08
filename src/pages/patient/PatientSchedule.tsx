import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { mockPatientVisits, getVisitCaregiver } from '@/data/mockPatientData';
import { Calendar, List, MessageSquare, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from 'date-fns';
import { cn } from '@/lib/utils';

export default function PatientSchedule() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentMonth] = useState(new Date());

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });

  const getVisitsForDate = (date: Date) => {
    return mockPatientVisits.filter(visit =>
      isSameDay(visit.date, date)
    );
  };

  const filteredVisits = mockPatientVisits.filter(visit => {
    if (statusFilter === 'upcoming') return visit.status === 'upcoming';
    if (statusFilter === 'past') return visit.status === 'completed';
    return true;
  });

  const VisitCard = ({ visit }: { visit: typeof mockPatientVisits[0] }) => {
    const caregiver = getVisitCaregiver(visit.id);
    const isPast = visit.status === 'completed';

    return (
      <Card className={cn(
        "p-6 hover:shadow-md transition-shadow",
        isPast && "opacity-75"
      )}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <p className="text-lg font-bold">
                {visit.startTime} - {visit.endTime}
              </p>
              {visit.status === 'completed' ? (
                <Badge className="bg-success">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Completed
                </Badge>
              ) : (
                <Badge variant="secondary">Confirmed</Badge>
              )}
            </div>

            <Badge variant="outline" className="mb-3">{visit.visitType}</Badge>

            {caregiver && (
              <div className="flex items-center gap-3 mt-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback>{caregiver.initials}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{caregiver.name}, {caregiver.credentials}</p>
                  <Button variant="link" className="p-0 h-auto text-sm">
                    View Profile
                  </Button>
                </div>
              </div>
            )}

            <p className="text-sm text-muted-foreground mt-3">
              Duration: {Math.floor(visit.duration / 60)}h {visit.duration % 60}m
            </p>

            {visit.specialInstructions && (
              <p className="text-sm text-muted-foreground mt-2">
                <strong>Notes:</strong> {visit.specialInstructions}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate(`/patient/visit/${visit.id}`)}
            >
              {isPast ? 'View Summary' : 'View Details'}
            </Button>
            {!isPast && (
              <>
                <Button size="sm" variant="secondary">
                  Request Reschedule
                </Button>
                <Button size="sm" variant="ghost">
                  <MessageSquare className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">My Care Schedule</h1>
          <div className="flex items-center gap-3">
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)}>
              <TabsList>
                <TabsTrigger value="calendar">
                  <Calendar className="h-4 w-4 mr-2" />
                  Calendar
                </TabsTrigger>
                <TabsTrigger value="list">
                  <List className="h-4 w-4 mr-2" />
                  List
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        {viewMode === 'calendar' ? (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Calendar */}
            <div className="lg:col-span-2">
              <Card className="p-6">
                <div className="mb-6">
                  <h2 className="text-xl font-bold">
                    {format(currentMonth, 'MMMM yyyy')}
                  </h2>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center text-sm font-semibold text-muted-foreground p-2">
                      {day}
                    </div>
                  ))}
                  
                  {days.map((day, idx) => {
                    const visits = getVisitsForDate(day);
                    const hasVisits = visits.length > 0;

                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedDate(day)}
                        className={cn(
                          "aspect-square p-2 rounded-lg border transition-all",
                          "hover:border-primary hover:bg-primary/5",
                          isToday(day) && "bg-primary/10 border-primary font-bold",
                          hasVisits && "border-primary/50",
                          selectedDate && isSameDay(selectedDate, day) && "bg-primary text-primary-foreground"
                        )}
                      >
                        <div className="text-sm">{format(day, 'd')}</div>
                        {hasVisits && (
                          <div className="flex gap-1 justify-center mt-1">
                            {visits.map((v, i) => (
                              <div
                                key={i}
                                className={cn(
                                  "h-1.5 w-1.5 rounded-full",
                                  v.visitType === 'Personal Care' && "bg-primary",
                                  v.visitType === 'Skilled Nursing' && "bg-success",
                                  v.visitType === 'Companion Care' && "bg-purple-500"
                                )}
                              />
                            ))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </Card>
            </div>

            {/* Selected Date Visits */}
            <div>
              {selectedDate ? (
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold">
                      Visits on {format(selectedDate, 'MMM d')}
                    </h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedDate(null)}
                    >
                      ×
                    </Button>
                  </div>

                  {getVisitsForDate(selectedDate).length > 0 ? (
                    <div className="space-y-3">
                      {getVisitsForDate(selectedDate).map(visit => (
                        <VisitCard key={visit.id} visit={visit} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        No visits scheduled for this day
                      </p>
                    </div>
                  )}
                </Card>
              ) : (
                <Card className="p-6">
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Select a date to view visits
                    </p>
                  </div>
                </Card>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Filters */}
            <Card className="p-4">
              <div className="flex gap-4">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Visits</SelectItem>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="past">Past</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </Card>

            {/* Visit List */}
            <div className="space-y-4">
              {filteredVisits.length > 0 ? (
                filteredVisits.map(visit => (
                  <VisitCard key={visit.id} visit={visit} />
                ))
              ) : (
                <Card className="p-12 text-center">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No visits found</p>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Request a Visit */}
        <Card className="p-6 bg-primary/5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold mb-1">Need to Request a Visit?</h3>
              <p className="text-sm text-muted-foreground">
                If you need additional care or an urgent visit, let us know
              </p>
            </div>
            <Button size="lg">
              <AlertCircle className="h-4 w-4 mr-2" />
              Request a Visit
            </Button>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
