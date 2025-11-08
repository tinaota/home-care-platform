import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { Visit, Patient, Caregiver } from '@/types/schedule';
import { Phone, Mail, MapPin, AlertCircle, User } from 'lucide-react';

interface VisitDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visit: Visit | null;
  patient: Patient | null;
  caregiver: Caregiver | null;
}

const statusConfig = {
  'scheduled': { label: 'Scheduled', className: 'bg-muted text-muted-foreground' },
  'confirmed': { label: 'Confirmed', className: 'bg-success/20 text-success' },
  'in-progress': { label: 'In Progress', className: 'bg-primary/20 text-primary' },
  'completed': { label: 'Completed', className: 'bg-success/20 text-success' },
  'missed': { label: 'Missed', className: 'bg-destructive/20 text-destructive' }
};

const visitTypeLabels = {
  'personal-care': 'Personal Care',
  'skilled-nursing': 'Skilled Nursing',
  'therapy': 'Therapy',
  'companion': 'Companion',
  'assessment': 'Assessment'
};

export function VisitDetailModal({ open, onOpenChange, visit, patient, caregiver }: VisitDetailModalProps) {
  if (!visit || !patient || !caregiver) return null;

  const status = statusConfig[visit.status];
  const endHour = parseInt(visit.startTime.split(':')[0]) + Math.floor(visit.duration / 60);
  const endMinute = visit.duration % 60;
  const endTime = `${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Visit Details</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4">
          {/* Left Column - Patient Info */}
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-3">Patient Information</h3>
              <div className="flex flex-col items-center text-center mb-4">
                <Avatar className="h-20 w-20 mb-2">
                  <AvatarFallback className="text-xl bg-primary/20">
                    {patient.initials}
                  </AvatarFallback>
                </Avatar>
                <h4 className="text-lg font-bold">{patient.name}</h4>
                <p className="text-sm text-muted-foreground">
                  {patient.age} years, {patient.gender}
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                  <span className="text-muted-foreground">{patient.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{patient.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{patient.email}</span>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium">Primary Diagnosis:</span>
                  <p className="text-muted-foreground mt-1">{patient.diagnosis}</p>
                </div>

                {patient.allergies && (
                  <Alert variant="destructive" className="mt-3">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Allergies:</strong> {patient.allergies}
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <Separator className="my-4" />

              <div className="text-sm">
                <span className="font-medium">Emergency Contact:</span>
                <div className="mt-2 text-muted-foreground">
                  <p>{patient.emergencyContact.name}</p>
                  <p>{patient.emergencyContact.relationship}</p>
                  <p className="flex items-center gap-2 mt-1">
                    <Phone className="h-3 w-3" />
                    {patient.emergencyContact.phone}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Center Column - Visit Details */}
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-3">Visit Details</h3>
              <div className="space-y-3">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-bold">
                    {visit.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </p>
                  <p className="text-lg font-semibold mt-1">
                    {visit.startTime} - {endTime}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Duration: {visit.duration} minutes
                  </p>
                </div>

                <div className="flex items-center gap-2 justify-center">
                  <Badge variant="secondary">
                    {visitTypeLabels[visit.visitType]}
                  </Badge>
                  <Badge className={status.className}>
                    {status.label}
                  </Badge>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold mb-3">Care Plan</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Tasks:</p>
                  <div className="space-y-2">
                    {visit.carePlan.tasks.map((task, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <Checkbox id={`task-${index}`} disabled />
                        <label
                          htmlFor={`task-${index}`}
                          className="text-sm text-muted-foreground leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {task}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-1">Special Instructions:</p>
                  <p className="text-sm text-muted-foreground">
                    {visit.carePlan.specialInstructions}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium mb-1">Required Equipment:</p>
                  <p className="text-sm text-muted-foreground">
                    {visit.carePlan.requiredEquipment}
                  </p>
                </div>
              </div>
            </div>

            {visit.notes && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium mb-1">Additional Notes:</p>
                  <p className="text-sm text-muted-foreground">{visit.notes}</p>
                </div>
              </>
            )}
          </div>

          {/* Right Column - Caregiver Info */}
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-3">Caregiver Assignment</h3>
              <div className="flex flex-col items-center text-center mb-4">
                <Avatar className="h-16 w-16 mb-2">
                  <AvatarFallback className="text-lg bg-secondary/20">
                    {caregiver.initials}
                  </AvatarFallback>
                </Avatar>
                <h4 className="text-lg font-bold">{caregiver.name}</h4>
                <p className="text-sm text-muted-foreground">{caregiver.credentials}</p>
              </div>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex items-center gap-2 justify-center">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{caregiver.phone}</span>
                </div>
                <div className="flex items-center gap-2 justify-center">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{caregiver.email}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Button variant="outline" className="w-full">
                  Change Caregiver
                </Button>
                <Button variant="outline" className="w-full">
                  Contact Caregiver
                </Button>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold mb-3">Visit History</h3>
              <div className="space-y-2">
                <div className="text-sm p-3 bg-muted/50 rounded-lg">
                  <p className="font-medium">Previous Visit</p>
                  <p className="text-muted-foreground text-xs mt-1">
                    Nov 6, 2024 • {caregiver.name}
                  </p>
                  <Badge variant="secondary" className="mt-2 text-xs">
                    Completed
                  </Badge>
                </div>
                <Button variant="link" className="w-full p-0 h-auto text-sm">
                  View Full History →
                </Button>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <Button variant="ghost" className="text-destructive">
            Delete Visit
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            <Button>Save Changes</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
