import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { CheckCircle, Clock, User } from 'lucide-react';
import { Visit, Patient, Caregiver } from '@/types/schedule';
import { format } from 'date-fns';

interface CompletedVisitsProps {
  visits: Visit[];
  patients: Patient[];
  caregivers: Caregiver[];
  onVisitClick?: (visit: Visit) => void;
}

export function CompletedVisits({ visits, patients, caregivers, onVisitClick }: CompletedVisitsProps) {
  const completedVisits = visits
    .filter(visit => visit.status === 'completed')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10); // Show last 10 completed visits

  const getVisitTypeLabel = (type: string) => {
    return type.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <Card className="flex flex-col">
      <div className="flex items-center gap-2 p-4 border-b">
        <CheckCircle className="h-5 w-5 text-success" />
        <h3 className="text-lg font-semibold text-foreground">Completed Visits</h3>
      </div>

      {completedVisits.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No completed visits yet
        </div>
      ) : (
        <div className="overflow-y-auto p-4 space-y-3" style={{ maxHeight: '400px' }}>
          {completedVisits.map((visit) => {
            const patient = patients.find(p => p.id === visit.patientId);
            const caregiver = caregivers.find(c => c.id === visit.caregiverId);
            
            if (!patient || !caregiver) return null;

            return (
              <button
                key={visit.id}
                onClick={() => onVisitClick?.(visit)}
                className="w-full text-left p-4 rounded-lg border border-border hover:border-primary hover:bg-accent/50 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-success/20 text-success group-hover:bg-success/30">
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
