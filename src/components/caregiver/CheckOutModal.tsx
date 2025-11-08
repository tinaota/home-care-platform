import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { CheckCircle } from 'lucide-react';
import { CaregiverVisit, PatientInfo } from '@/types/caregiver';

interface CheckOutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visit: CaregiverVisit | null;
  patient: PatientInfo | null;
  onConfirmCheckOut: () => void;
}

export function CheckOutModal({ open, onOpenChange, visit, patient, onConfirmCheckOut }: CheckOutModalProps) {
  const [stage, setStage] = useState<'checklist' | 'confirm' | 'success'>('checklist');
  const [checklist, setChecklist] = useState({
    tasks: false,
    vitals: false,
    notes: false,
    photos: false,
    safety: false
  });

  useEffect(() => {
    if (open) {
      setStage('checklist');
      setChecklist({
        tasks: false,
        vitals: false,
        notes: false,
        photos: false,
        safety: false
      });
    }
  }, [open]);

  if (!visit || !patient) return null;

  const allChecked = Object.values(checklist).every(v => v);

  const calculateDuration = () => {
    if (!visit.checkInTime) return '0h 0m';
    const now = new Date();
    const diff = Math.floor((now.getTime() - visit.checkInTime.getTime()) / (1000 * 60));
    const hours = Math.floor(diff / 60);
    const minutes = diff % 60;
    return `${hours}h ${minutes}m`;
  };

  const handleConfirm = () => {
    setStage('confirm');
  };

  const handleFinalConfirm = () => {
    onConfirmCheckOut();
    setStage('success');
    setTimeout(() => {
      onOpenChange(false);
    }, 3000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        {stage === 'checklist' && (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl">Complete Visit</DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <p className="text-lg">Are you ready to complete this visit?</p>

              <div className="space-y-4">
                <h3 className="font-semibold">Completion Checklist:</h3>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="tasks"
                      checked={checklist.tasks}
                      onCheckedChange={(checked) =>
                        setChecklist({ ...checklist, tasks: checked as boolean })
                      }
                    />
                    <label htmlFor="tasks" className="text-sm cursor-pointer">
                      All care tasks completed
                    </label>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="vitals"
                      checked={checklist.vitals}
                      onCheckedChange={(checked) =>
                        setChecklist({ ...checklist, vitals: checked as boolean })
                      }
                    />
                    <label htmlFor="vitals" className="text-sm cursor-pointer">
                      Vitals recorded (if required)
                    </label>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="notes"
                      checked={checklist.notes}
                      onCheckedChange={(checked) =>
                        setChecklist({ ...checklist, notes: checked as boolean })
                      }
                    />
                    <label htmlFor="notes" className="text-sm cursor-pointer">
                      Notes documented
                    </label>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="photos"
                      checked={checklist.photos}
                      onCheckedChange={(checked) =>
                        setChecklist({ ...checklist, photos: checked as boolean })
                      }
                    />
                    <label htmlFor="photos" className="text-sm cursor-pointer">
                      Photos uploaded (if needed)
                    </label>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="safety"
                      checked={checklist.safety}
                      onCheckedChange={(checked) =>
                        setChecklist({ ...checklist, safety: checked as boolean })
                      }
                    />
                    <label htmlFor="safety" className="text-sm cursor-pointer">
                      Patient is safe and comfortable
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full"
                >
                  Review Documentation
                </Button>

                <Button
                  onClick={handleConfirm}
                  className="w-full"
                  size="lg"
                  disabled={!allChecked}
                >
                  Check Out & Complete
                </Button>

                <Button
                  onClick={() => onOpenChange(false)}
                  variant="outline"
                  className="w-full"
                >
                  Not Yet
                </Button>
              </div>
            </div>
          </>
        )}

        {stage === 'confirm' && (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl">Confirm Check-Out</DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <div className="bg-muted/50 p-6 rounded-lg space-y-4">
                <h3 className="font-semibold text-lg">Visit Summary</h3>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Check-in time:</span>
                    <span className="font-medium">
                      {visit.checkInTime?.toLocaleTimeString() || '--'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Check-out time:</span>
                    <span className="font-medium">
                      {new Date().toLocaleTimeString()}
                    </span>
                  </div>
                  
                  <div className="flex justify-between pt-2 border-t">
                    <span className="font-semibold">Total duration:</span>
                    <span className="font-bold text-primary text-lg">
                      {calculateDuration()}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-center text-muted-foreground">
                Are you sure you want to check out?
              </p>

              <div className="space-y-2">
                <Button
                  onClick={handleFinalConfirm}
                  className="w-full"
                  size="lg"
                >
                  Confirm Check-Out
                </Button>
                <Button
                  onClick={() => setStage('checklist')}
                  variant="outline"
                  className="w-full"
                >
                  Go Back
                </Button>
              </div>
            </div>
          </>
        )}

        {stage === 'success' && (
          <div className="py-12 text-center space-y-6">
            <CheckCircle className="h-20 w-20 text-success mx-auto" />
            <div>
              <h2 className="text-2xl font-bold mb-2">Visit completed successfully!</h2>
              <h3 className="text-xl font-semibold mb-4">{patient.name}</h3>
              
              <div className="bg-primary/5 p-4 rounded-lg inline-block">
                <p className="text-sm text-muted-foreground mb-1">Visit duration</p>
                <p className="text-2xl font-bold text-primary">
                  {calculateDuration()}
                </p>
              </div>
              
              <p className="text-sm text-muted-foreground mt-4">
                Check-out time: {new Date().toLocaleTimeString()}
              </p>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg text-sm space-y-2">
              <p>Your documentation has been submitted for review</p>
              <p className="text-primary font-medium">
                Time until you can edit: 14:35
              </p>
            </div>

            <p className="text-sm text-muted-foreground">
              Returning to schedule...
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
