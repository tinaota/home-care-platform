import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CreateVisitFormData, VisitType } from '@/types/schedule';
import { mockPatients, mockCaregivers } from '@/data/mockScheduleData';

interface CreateVisitModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateVisit: (data: CreateVisitFormData) => void;
}

const visitTypes: { value: VisitType; label: string }[] = [
  { value: 'personal-care', label: 'Personal Care' },
  { value: 'skilled-nursing', label: 'Skilled Nursing' },
  { value: 'therapy', label: 'Therapy' },
  { value: 'companion', label: 'Companion' },
  { value: 'assessment', label: 'Assessment' }
];

const durations = [
  { value: 30, label: '30 minutes' },
  { value: 60, label: '1 hour' },
  { value: 90, label: '1.5 hours' },
  { value: 120, label: '2 hours' },
  { value: 180, label: '3 hours' },
  { value: 240, label: '4 hours' }
];

// Generate time slots in 15-min increments
const generateTimeSlots = () => {
  const slots: string[] = [];
  for (let hour = 8; hour <= 20; hour++) {
    for (let min = 0; min < 60; min += 15) {
      const time = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
      slots.push(time);
    }
  }
  return slots;
};

const timeSlots = generateTimeSlots();

export function CreateVisitModal({ open, onOpenChange, onCreateVisit }: CreateVisitModalProps) {
  const [patientId, setPatientId] = useState<string>('');
  const [caregiverId, setCaregiverId] = useState<string>('');
  const [visitType, setVisitType] = useState<VisitType>('personal-care');
  const [date, setDate] = useState<Date>();
  const [startTime, setStartTime] = useState<string>('09:00');
  const [duration, setDuration] = useState<number>(60);
  const [notes, setNotes] = useState<string>('');

  const handleSubmit = () => {
    if (!patientId || !caregiverId || !date) {
      return;
    }

    onCreateVisit({
      patientId,
      caregiverId,
      visitType,
      date,
      startTime,
      duration,
      notes: notes || undefined
    });

    // Reset form
    setPatientId('');
    setCaregiverId('');
    setVisitType('personal-care');
    setDate(undefined);
    setStartTime('09:00');
    setDuration(60);
    setNotes('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Visit</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="patient">Patient *</Label>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger id="patient">
                <SelectValue placeholder="Select patient" />
              </SelectTrigger>
              <SelectContent>
                {mockPatients.map(patient => (
                  <SelectItem key={patient.id} value={patient.id}>
                    {patient.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="caregiver">Caregiver *</Label>
            <Select value={caregiverId} onValueChange={setCaregiverId}>
              <SelectTrigger id="caregiver">
                <SelectValue placeholder="Select caregiver" />
              </SelectTrigger>
              <SelectContent>
                {mockCaregivers.map(caregiver => (
                  <SelectItem key={caregiver.id} value={caregiver.id}>
                    {caregiver.name} - {caregiver.credentials}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="visitType">Visit Type *</Label>
            <Select value={visitType} onValueChange={(value) => setVisitType(value as VisitType)}>
              <SelectTrigger id="visitType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {visitTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time *</Label>
              <Select value={startTime} onValueChange={setStartTime}>
                <SelectTrigger id="startTime">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {timeSlots.map(time => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="duration">Duration *</Label>
            <Select value={duration.toString()} onValueChange={(value) => setDuration(parseInt(value))}>
              <SelectTrigger id="duration">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {durations.map(d => (
                  <SelectItem key={d.value} value={d.value.toString()}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any special instructions or notes..."
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={!patientId || !caregiverId || !date}
          >
            Create Visit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
