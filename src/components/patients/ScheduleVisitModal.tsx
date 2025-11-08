import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface ScheduleVisitModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId: string;
  patientName: string;
  onVisitCreated?: () => void;
}

interface Caregiver {
  id: string;
  full_name: string;
}

export function ScheduleVisitModal({ open, onOpenChange, patientId, patientName, onVisitCreated }: ScheduleVisitModalProps) {
  const { toast } = useToast();
  const [date, setDate] = useState<Date>();
  const [startTime, setStartTime] = useState('09:00');
  const [duration, setDuration] = useState('60');
  const [visitType, setVisitType] = useState('personal-care');
  const [caregiverId, setCaregiverId] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [caregivers, setCaregivers] = useState<Caregiver[]>([]);

  // Load caregivers when modal opens
  useEffect(() => {
    if (open) {
      loadCaregivers();
    }
  }, [open]);

  const loadCaregivers = async () => {
    try {
      // Get caregivers by querying profiles with caregiver role
      const { data: caregiverRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id')
        .eq('role', 'caregiver');

      if (rolesError) throw rolesError;

      if (caregiverRoles && caregiverRoles.length > 0) {
        const caregiverIds = caregiverRoles.map(r => r.user_id);
        
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', caregiverIds);

        if (profilesError) throw profilesError;

        setCaregivers(profiles || []);
      }
    } catch (error) {
      console.error('Error loading caregivers:', error);
      toast({
        title: 'Warning',
        description: 'Could not load caregivers. You can still schedule the visit.',
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!date) {
      toast({
        title: 'Error',
        description: 'Please select a date for the visit',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      // Create scheduled_start timestamp
      const [hours, minutes] = startTime.split(':');
      const scheduledStart = new Date(date);
      scheduledStart.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      // Calculate scheduled_end based on duration
      const scheduledEnd = new Date(scheduledStart);
      scheduledEnd.setMinutes(scheduledEnd.getMinutes() + parseInt(duration));

      // Insert visit into database
      const { data, error } = await supabase
        .from('visits')
        .insert({
          patient_id: patientId,
          caregiver_id: caregiverId || null,
          scheduled_start: scheduledStart.toISOString(),
          scheduled_end: scheduledEnd.toISOString(),
          visit_type: visitType,
          status: 'scheduled',
          notes: notes || null,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'Visit Scheduled',
        description: `Visit scheduled for ${patientName} on ${format(date, 'PPP')} at ${startTime}`,
      });

      // Call callback if provided
      if (onVisitCreated) {
        onVisitCreated();
      }

      // Close modal and reset form
      onOpenChange(false);
      setDate(undefined);
      setStartTime('09:00');
      setDuration('60');
      setVisitType('personal-care');
      setCaregiverId('');
      setNotes('');
    } catch (error: any) {
      console.error('Error scheduling visit:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to schedule visit. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Schedule Visit for {patientName}</DialogTitle>
          <DialogDescription>
            Create a new visit appointment for this patient
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Visit Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time *</Label>
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes) *</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="90">1.5 hours</SelectItem>
                  <SelectItem value="120">2 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="visitType">Visit Type *</Label>
              <Select value={visitType} onValueChange={setVisitType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal-care">Personal Care</SelectItem>
                  <SelectItem value="skilled-nursing">Skilled Nursing</SelectItem>
                  <SelectItem value="therapy">Therapy</SelectItem>
                  <SelectItem value="companion">Companion Care</SelectItem>
                  <SelectItem value="assessment">Assessment</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="caregiver">Assign Caregiver (Optional)</Label>
              <Select value={caregiverId} onValueChange={setCaregiverId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a caregiver or leave unassigned" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Unassigned</SelectItem>
                  {caregivers.map((caregiver) => (
                    <SelectItem key={caregiver.id} value={caregiver.id}>
                      {caregiver.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Visit Notes</Label>
            <Textarea
              id="notes"
              placeholder="Add any special instructions or notes for this visit..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Scheduling...
                </>
              ) : (
                'Schedule Visit'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
