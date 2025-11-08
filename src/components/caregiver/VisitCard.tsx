import { CaregiverVisit, PatientInfo } from '@/types/caregiver';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, MapPin, Phone, Eye, Navigation } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VisitCardProps {
  visit: CaregiverVisit;
  patient: PatientInfo;
  isNextVisit?: boolean;
  onCheckIn: () => void;
  onViewDetails: () => void;
  onContactPatient: () => void;
  onGetDirections: () => void;
}

const getStatusInfo = (visit: CaregiverVisit, isNextVisit: boolean) => {
  const now = new Date();
  const startTime = new Date(visit.date);
  const timeDiff = Math.floor((startTime.getTime() - now.getTime()) / (1000 * 60));

  if (visit.status === 'completed') {
    return {
      borderColor: 'border-l-success',
      badge: <Badge className="bg-success text-success-foreground">Completed</Badge>,
      showCheckIn: false,
      statusText: null
    };
  }

  if (visit.status === 'checked-in') {
    return {
      borderColor: 'border-l-primary',
      badge: <Badge className="bg-primary text-primary-foreground">In Progress</Badge>,
      showCheckIn: false,
      statusText: null
    };
  }

  if (visit.status === 'late') {
    return {
      borderColor: 'border-l-destructive',
      badge: <Badge variant="destructive">Late</Badge>,
      showCheckIn: true,
      statusText: 'Overdue'
    };
  }

  // Upcoming
  if (timeDiff > 15) {
    return {
      borderColor: 'border-l-muted-foreground',
      badge: null,
      showCheckIn: false,
      statusText: `Starts in ${timeDiff} min`
    };
  } else if (timeDiff > 0) {
    return {
      borderColor: 'border-l-muted-foreground',
      badge: null,
      showCheckIn: true,
      statusText: `Starts in ${timeDiff} min`
    };
  } else {
    return {
      borderColor: 'border-l-warning',
      badge: null,
      showCheckIn: true,
      statusText: isNextVisit ? 'Ready to check in' : 'Check in now'
    };
  }
};

export function VisitCard({
  visit,
  patient,
  isNextVisit = false,
  onCheckIn,
  onViewDetails,
  onContactPatient,
  onGetDirections
}: VisitCardProps) {
  const statusInfo = getStatusInfo(visit, isNextVisit);

  return (
    <div
      className={cn(
        'bg-card rounded-lg border border-l-4 transition-all hover:shadow-md',
        statusInfo.borderColor,
        isNextVisit && 'bg-primary/5 p-6',
        !isNextVisit && 'p-5'
      )}
    >
      {isNextVisit && (
        <div className="mb-3">
          <Badge className="bg-primary text-primary-foreground font-semibold">
            NEXT VISIT
          </Badge>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-6">
        {/* Left Section */}
        <div className="flex-1 space-y-3">
          <div className="flex items-start gap-4">
            <Avatar className="h-14 w-14 flex-shrink-0">
              <AvatarFallback className="text-lg bg-primary/20">
                {patient.initials}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <h3 className="text-xl font-bold text-foreground mb-1">
                {patient.name}
              </h3>
              
              <div className="flex items-center gap-2 text-lg font-bold text-primary mb-2">
                <Clock className="h-5 w-5" />
                <span>{visit.startTime} - {visit.endTime}</span>
              </div>

              <div className="flex items-start gap-2 text-sm text-muted-foreground mb-2">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p>{patient.address}</p>
                  <button
                    onClick={onGetDirections}
                    className="text-primary hover:underline text-xs mt-1"
                  >
                    Get Directions →
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Badge variant="secondary">{visit.visitType}</Badge>
                <span className="text-sm text-muted-foreground">
                  {Math.floor(visit.duration / 60)}h {visit.duration % 60}m
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex flex-col items-end justify-between gap-3 min-w-[200px]">
          <div className="w-full">
            {statusInfo.badge}
            {statusInfo.statusText && (
              <p className="text-sm text-muted-foreground mt-2 text-right">
                {statusInfo.statusText}
              </p>
            )}
            {statusInfo.showCheckIn && (
              <Button
                onClick={onCheckIn}
                className={cn(
                  'w-full mt-3',
                  isNextVisit && 'animate-pulse'
                )}
                size="lg"
              >
                Check In
              </Button>
            )}
            {visit.status === 'checked-in' && (
              <Button
                onClick={onViewDetails}
                className="w-full mt-3"
                size="lg"
              >
                Continue Visit
              </Button>
            )}
          </div>

          <div className="flex gap-2 w-full">
            <Button
              variant="outline"
              size="icon"
              onClick={onViewDetails}
              title="View Details"
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={onContactPatient}
              title="Contact Patient"
            >
              <Phone className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={onGetDirections}
              title="Get Directions"
            >
              <Navigation className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
