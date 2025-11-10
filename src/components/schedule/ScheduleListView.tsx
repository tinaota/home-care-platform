import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Visit, Patient, Caregiver } from '@/types/schedule';
import { Clock, MapPin, User, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface ScheduleListViewProps {
  visits: Visit[];
  patients: Patient[];
  caregivers: Caregiver[];
  onVisitClick: (visit: Visit) => void;
}

export function ScheduleListView({
  visits,
  patients,
  caregivers,
  onVisitClick,
}: ScheduleListViewProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'missed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getVisitTypeColor = (type: string) => {
    switch (type) {
      case 'personal-care':
        return 'bg-purple-100 text-purple-800';
      case 'skilled-nursing':
        return 'bg-blue-100 text-blue-800';
      case 'therapy':
        return 'bg-green-100 text-green-800';
      case 'companion':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Sort visits by date and time
  const sortedVisits = [...visits].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    if (dateA !== dateB) return dateA - dateB;

    const timeA = parseInt(a.startTime.split(':')[0]);
    const timeB = parseInt(b.startTime.split(':')[0]);
    return timeA - timeB;
  });

  // Group visits by date
  const visitsByDate = sortedVisits.reduce((acc, visit) => {
    const dateKey = format(new Date(visit.date), 'yyyy-MM-dd');
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(visit);
    return acc;
  }, {} as Record<string, Visit[]>);

  return (
    <div className="space-y-6">
      {Object.entries(visitsByDate).map(([dateKey, dateVisits]) => {
        const date = new Date(dateKey);
        const isToday = format(new Date(), 'yyyy-MM-dd') === dateKey;

        return (
          <div key={dateKey}>
            {/* Date Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 mb-4">
              <div
                className={cn(
                  'flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg w-full sm:w-auto',
                  isToday ? 'bg-primary text-primary-foreground' : 'bg-muted'
                )}
              >
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm sm:text-base truncate">
                    {format(date, 'EEEE, MMMM d, yyyy')}
                  </div>
                  {isToday && <div className="text-xs opacity-90">Today</div>}
                </div>
                <Badge variant="secondary" className="sm:hidden">{dateVisits.length}</Badge>
              </div>
              <div className="hidden sm:block flex-1 h-px bg-border" />
              <Badge variant="secondary" className="hidden sm:inline-flex">{dateVisits.length} visits</Badge>
            </div>

            {/* Visit Cards */}
            <div className="grid gap-3">
              {dateVisits.map((visit) => {
                const patient = patients.find((p) => p.id === visit.patientId);
                const caregiver = caregivers.find((c) => c.id === visit.caregiverId);

                if (!patient || !caregiver) return null;

                return (
                  <Card
                    key={visit.id}
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => onVisitClick(visit)}
                  >
                    <CardContent className="p-3 sm:p-4">
                      <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
                        {/* Time */}
                        <div className="flex sm:flex-col items-center sm:justify-center gap-3 sm:gap-0 w-full sm:w-auto sm:min-w-[80px] p-3 bg-muted rounded-lg">
                          <Clock className="w-5 h-5 text-muted-foreground sm:mb-1" />
                          <div className="flex-1 sm:text-center">
                            <div className="font-bold text-lg">{visit.startTime}</div>
                            <div className="text-xs text-muted-foreground">
                              {visit.duration} min
                            </div>
                          </div>
                        </div>

                        {/* Main Content */}
                        <div className="flex-1 min-w-0 w-full">
                          <div className="flex flex-col sm:flex-row items-start justify-between gap-2 sm:gap-4 mb-3">
                            <div className="w-full sm:w-auto">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <h3 className="font-semibold text-base sm:text-lg">{patient.name}</h3>
                                <Badge className={getStatusColor(visit.status)} variant="secondary">
                                  {visit.status}
                                </Badge>
                              </div>
                              <Badge className={getVisitTypeColor(visit.visitType)} variant="secondary">
                                {visit.visitType.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                              </Badge>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
                            {/* Patient Info */}
                            <div className="flex items-center gap-2">
                              <Avatar className="w-8 h-8 shrink-0">
                                <AvatarImage src={patient.photo} />
                                <AvatarFallback>{patient.initials}</AvatarFallback>
                              </Avatar>
                              <div className="min-w-0">
                                <div className="text-muted-foreground text-xs">Patient</div>
                                <div className="font-medium truncate">{patient.name}</div>
                              </div>
                            </div>

                            {/* Caregiver Info */}
                            <div className="flex items-center gap-2">
                              <Avatar className="w-8 h-8 shrink-0">
                                <AvatarImage src={caregiver.photo} />
                                <AvatarFallback>{caregiver.initials}</AvatarFallback>
                              </Avatar>
                              <div className="min-w-0 flex-1">
                                <div className="text-muted-foreground text-xs">Caregiver</div>
                                <div className="font-medium truncate">
                                  {caregiver.name}
                                </div>
                                <Badge variant="secondary" className="text-xs mt-0.5">
                                  {caregiver.credentials}
                                </Badge>
                              </div>
                            </div>

                            {/* Address */}
                            <div className="flex items-start gap-2 col-span-1 sm:col-span-2">
                              <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                              <div className="min-w-0">
                                <div className="text-muted-foreground text-xs">Location</div>
                                <div className="text-sm break-words">{patient.address}</div>
                              </div>
                            </div>

                            {/* Notes */}
                            {visit.notes && (
                              <div className="col-span-1 sm:col-span-2 p-3 bg-muted rounded-lg">
                                <div className="text-xs text-muted-foreground mb-1">Notes</div>
                                <div className="text-sm break-words">{visit.notes}</div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        );
      })}

      {sortedVisits.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No visits scheduled</h3>
          <p className="text-muted-foreground">Create a new visit to get started</p>
        </div>
      )}
    </div>
  );
}
