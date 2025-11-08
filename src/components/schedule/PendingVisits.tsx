import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Clock, User, Calendar } from 'lucide-react';
import { Visit, Patient, Caregiver } from '@/types/schedule';
import { format } from 'date-fns';

interface PendingVisitsProps {
  visits: Visit[];
  patients: Patient[];
  caregivers: Caregiver[];
  onVisitClick?: (visit: Visit) => void;
}

export function PendingVisits({ visits, patients, caregivers, onVisitClick }: PendingVisitsProps) {
  const pendingVisits = visits
    .filter(visit => visit.status === 'scheduled' || visit.status === 'confirmed')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 10); // Show next 10 pending visits

  const getVisitTypeLabel = (type: string) => {
    return type.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const getStatusColor = (status: string) => {
    return status === 'confirmed' ? 'text-primary' : 'text-warning';
  };

  return (
    <Card className="flex flex-col">
      <div className="flex items-center gap-2 p-4 border-b">
        <Calendar className="h-5 w-5 text-warning" />
        <h3 className="text-lg font-semibold text-foreground">Pending Visits</h3>
      </div>

      {pendingVisits.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No pending visits
        </div>
      ) : (
        <div className="overflow-y-auto p-4 space-y-3" style={{ maxHeight: '300px' }}>
          {pendingVisits.map((visit) => {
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
                    <AvatarFallback className="bg-warning/20 text-warning group-hover:bg-warning/30">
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
                      <div className={`flex items-center gap-1 ${getStatusColor(visit.status)}`}>
                        <span className="capitalize">{visit.status}</span>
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
