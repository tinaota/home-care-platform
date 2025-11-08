import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Activity, Clock, User } from 'lucide-react';
import { Visit, Patient, Caregiver } from '@/types/schedule';
import { format } from 'date-fns';

interface InProgressVisitsProps {
  visits: Visit[];
  patients: Patient[];
  caregivers: Caregiver[];
  onVisitClick?: (visit: Visit) => void;
}

export function InProgressVisits({ visits, patients, caregivers, onVisitClick }: InProgressVisitsProps) {
  const inProgressVisits = visits
    .filter(visit => visit.status === 'in-progress')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const getVisitTypeLabel = (type: string) => {
    return type.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <Card className="flex flex-col">
      <div className="flex items-center gap-2 p-4 border-b">
        <Activity className="h-5 w-5 text-primary animate-pulse" />
        <h3 className="text-lg font-semibold text-foreground">In Progress</h3>
      </div>

      {inProgressVisits.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No visits in progress
        </div>
      ) : (
        <div className="overflow-y-auto p-4 space-y-3" style={{ maxHeight: '300px' }}>
          {inProgressVisits.map((visit) => {
            const patient = patients.find(p => p.id === visit.patientId);
            const caregiver = caregivers.find(c => c.id === visit.caregiverId);
            
            if (!patient || !caregiver) return null;

            return (
              <button
                key={visit.id}
                onClick={() => onVisitClick?.(visit)}
                className="w-full text-left p-4 rounded-lg border-2 border-primary bg-primary/5 hover:bg-primary/10 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/20 text-primary group-hover:bg-primary/30">
                      {patient.initials}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{patient.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {getVisitTypeLabel(visit.visitType)}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(visit.date), 'MMM d')}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {visit.startTime}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        <span className="truncate">{caregiver.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{visit.duration} min</span>
                      </div>
                      <div className="flex items-center gap-1 text-primary">
                        <Activity className="h-3 w-3 animate-pulse" />
                        <span>Active</span>
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
}
