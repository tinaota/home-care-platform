import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, MapPin, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { PatientInfo, CaregiverVisit } from '@/types/caregiver';

interface CheckInModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visit: CaregiverVisit | null;
  patient: PatientInfo | null;
  onConfirmCheckIn: (lateReason?: string) => void;
}

export function CheckInModal({ open, onOpenChange, visit, patient, onConfirmCheckIn }: CheckInModalProps) {
  const navigate = useNavigate();
  const [stage, setStage] = useState<'verifying' | 'confirm' | 'success'>('verifying');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lateReason, setLateReason] = useState('');
  const [otherReason, setOtherReason] = useState('');

  useEffect(() => {
    if (open) {
      setStage('verifying');
      setLateReason('');
      setOtherReason('');
      
      // Simulate location verification
      const timer = setTimeout(() => {
        setStage('confirm');
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!visit || !patient) return null;

  const isLate = () => {
    if (!visit) return false;
    const now = new Date();
    const scheduledStart = new Date(visit.date);
    const diffMinutes = Math.floor((now.getTime() - scheduledStart.getTime()) / (1000 * 60));
    return diffMinutes > 15;
  };

  const getLateMinutes = () => {
    const now = new Date();
    const scheduledStart = new Date(visit.date);
    return Math.floor((now.getTime() - scheduledStart.getTime()) / (1000 * 60));
  };

  const handleConfirm = () => {
    const reason = lateReason === 'other' ? otherReason : lateReason;
    onConfirmCheckIn(isLate() ? reason : undefined);
    setStage('success');
    setTimeout(() => {
      onOpenChange(false);
      navigate(`/visit/${visit.id}/documentation`);
    }, 3000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        {stage === 'verifying' && (
          <div className="py-12 text-center space-y-6">
            <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto" />
            <div>
              <h2 className="text-2xl font-bold mb-2">Verifying Location...</h2>
              <p className="text-muted-foreground">
                Confirming you're at the correct location
              </p>
            </div>
          </div>
        )}

        {stage === 'confirm' && (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl">Check In to Visit</DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarFallback className="text-2xl bg-primary/20">
                    {patient.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-bold">{patient.name}</h3>
                  <p className="text-muted-foreground">{visit.visitType}</p>
                </div>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                <div className="flex items-center gap-2 text-success">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-semibold">Location verified</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <span className="text-muted-foreground">{patient.address}</span>
                </div>
                <p className="text-xs text-success pl-7">GPS verification successful</p>
              </div>

              <div className="bg-primary/5 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5 text-primary" />
                  <span className="font-semibold">Current Time</span>
                </div>
                <p className="text-2xl font-bold text-primary pl-7">
                  {currentTime.toLocaleTimeString()}
                </p>
              </div>

              {isLate() && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>You're checking in late by {getLateMinutes()} minutes</strong>
                    <div className="mt-3 space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor="lateReason">Reason for late arrival *</Label>
                        <Select value={lateReason} onValueChange={setLateReason}>
                          <SelectTrigger id="lateReason">
                            <SelectValue placeholder="Select a reason" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="traffic">Traffic delay</SelectItem>
                            <SelectItem value="previous-visit">Previous visit ran long</SelectItem>
                            <SelectItem value="emergency">Personal emergency</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {lateReason === 'other' && (
                        <div className="space-y-2">
                          <Label htmlFor="otherReason">Please specify</Label>
                          <Textarea
                            id="otherReason"
                            value={otherReason}
                            onChange={(e) => setOtherReason(e.target.value)}
                            placeholder="Enter reason..."
                            rows={2}
                          />
                        </div>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Button
                  onClick={handleConfirm}
                  className="w-full"
                  size="lg"
                  disabled={isLate() && !lateReason}
                >
                  Confirm Check-In
                </Button>
                <Button
                  onClick={() => onOpenChange(false)}
                  variant="outline"
                  className="w-full"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </>
        )}

        {stage === 'success' && (
          <div className="py-12 text-center space-y-6">
            <CheckCircle className="h-20 w-20 text-success mx-auto" />
            <div>
              <h2 className="text-2xl font-bold mb-2">Checked in successfully!</h2>
              <p className="text-lg text-muted-foreground mb-1">
                {currentTime.toLocaleTimeString()}
              </p>
              <p className="text-muted-foreground">{patient.name}</p>
            </div>
            <div className="bg-primary/5 p-4 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Visit duration</p>
              <p className="text-2xl font-bold text-primary">00:00:03</p>
            </div>
            <p className="text-sm text-muted-foreground">
              Redirecting to visit documentation...
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
