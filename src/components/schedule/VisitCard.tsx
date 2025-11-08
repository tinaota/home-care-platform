import { Visit, Patient, Caregiver } from '@/types/schedule';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VisitCardProps {
  visit: Visit;
  patient: Patient;
  caregiver: Caregiver;
  onClick: () => void;
}

const statusConfig = {
  'scheduled': {
    bg: 'bg-muted',
    border: 'border-border',
    text: 'Scheduled',
    dotColor: 'bg-muted-foreground'
  },
  'confirmed': {
    bg: 'bg-success/10',
    border: 'border-success',
    text: 'Confirmed',
    dotColor: 'bg-success'
  },
  'in-progress': {
    bg: 'bg-primary/10',
    border: 'border-primary',
    text: 'In Progress',
    dotColor: 'bg-primary'
  },
  'completed': {
    bg: 'bg-muted/50',
    border: 'border-l-4 border-l-success border-y border-r border-border',
    text: 'Completed',
    dotColor: 'bg-success'
  },
  'missed': {
    bg: 'bg-destructive/10',
    border: 'border-destructive',
    text: 'Missed',
    dotColor: 'bg-destructive'
  }
};

const visitTypeLabels = {
  'personal-care': 'Personal Care',
  'skilled-nursing': 'Skilled Nursing',
  'therapy': 'Therapy',
  'companion': 'Companion',
  'assessment': 'Assessment'
};

export function VisitCard({ visit, patient, caregiver, onClick }: VisitCardProps) {
  const status = statusConfig[visit.status];
  const endHour = parseInt(visit.startTime.split(':')[0]) + Math.floor(visit.duration / 60);
  const endMinute = visit.duration % 60;
  const endTime = `${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`;
  const heightMultiplier = visit.duration / 60;

  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-lg p-3 border cursor-pointer transition-all hover:shadow-md',
        status.bg,
        status.border
      )}
      style={{ height: `${heightMultiplier * 60}px`, minHeight: '60px' }}
    >
      <div className="flex flex-col h-full gap-1">
        <div className="flex items-start justify-between">
          <div className="text-xs font-bold text-foreground">
            {visit.startTime} - {endTime}
          </div>
          <div className="flex items-center gap-1">
            <div className={cn('h-2 w-2 rounded-full', status.dotColor)} />
            <span className="text-[10px] text-muted-foreground">{status.text}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 mt-1">
          <Avatar className="h-6 w-6">
            <AvatarFallback className="text-[10px] bg-primary/20">
              {patient.initials}
            </AvatarFallback>
          </Avatar>
          <div className="text-sm font-semibold text-foreground truncate">
            {patient.name}
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <User className="h-3 w-3" />
          <span className="truncate">{caregiver.name}</span>
        </div>

        <Badge variant="secondary" className="text-[10px] w-fit mt-auto">
          {visitTypeLabels[visit.visitType]}
        </Badge>
      </div>
    </div>
  );
}
