import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface FlagSupervisorModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (flag: any) => void;
}

export function FlagSupervisorModal({ open, onClose, onSubmit }: FlagSupervisorModalProps) {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [urgency, setUrgency] = useState<'normal' | 'urgent'>('normal');
  const [assignedTo, setAssignedTo] = useState('any');

  const reasonOptions = [
    'Safety concern',
    'Suspected abuse/neglect',
    'Licensing violation',
    'Systematic issue with caregiver',
    'Complex clinical decision needed',
    'Other (specify below)',
  ];

  const supervisors = [
    { id: 'any', name: 'Any available supervisor' },
    { id: 'sup-1', name: 'Dr. Sarah Johnson' },
    { id: 'sup-2', name: 'Michael Thompson' },
    { id: 'sup-3', name: 'Lisa Anderson' },
  ];

  const handleSubmit = () => {
    if (!reason) {
      alert('Please select a reason for flagging');
      return;
    }

    if (details.length < 50) {
      alert('Please provide detailed context (at least 50 characters)');
      return;
    }

    onSubmit({
      id: `flag-${Date.now()}`,
      flagged_by: 'Current Coordinator',
      flagged_at: new Date().toISOString(),
      reason,
      details,
      urgency,
      assigned_to: assignedTo === 'any' ? undefined : assignedTo,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Flag for Supervisor Review</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Reason */}
          <div>
            <Label htmlFor="reason" className="text-base mb-3 block">
              Reason for flagging *
            </Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue placeholder="Select reason..." />
              </SelectTrigger>
              <SelectContent className="bg-background">
                {reasonOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Details */}
          <div>
            <Label htmlFor="details" className="text-base mb-2 block">
              Details *
            </Label>
            <Textarea
              id="details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Provide full context for supervisor. Be specific about the concern and any relevant patient/caregiver history..."
              className="min-h-[150px]"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Minimum 50 characters ({details.length}/50)
            </p>
          </div>

          {/* Urgency */}
          <div>
            <Label className="text-base mb-3 block">Urgency</Label>
            <RadioGroup value={urgency} onValueChange={(v) => setUrgency(v as any)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="normal" id="normal-flag" />
                <label htmlFor="normal-flag" className="text-sm cursor-pointer">
                  Normal - standard review process
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="urgent" id="urgent-flag" />
                <label htmlFor="urgent-flag" className="text-sm cursor-pointer">
                  Urgent - needs immediate attention
                </label>
              </div>
            </RadioGroup>
          </div>

          {/* Assign To */}
          <div>
            <Label htmlFor="assign" className="text-base mb-3 block">
              Assign to
            </Label>
            <Select value={assignedTo} onValueChange={setAssignedTo}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-background">
                {supervisors.map((supervisor) => (
                  <SelectItem key={supervisor.id} value={supervisor.id}>
                    {supervisor.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Warning */}
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              ⚠️ <strong>Important:</strong> Once flagged, this documentation will be removed from your queue
              and assigned to the selected supervisor. The caregiver and relevant parties will be notified.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="destructive"
            disabled={!reason || details.length < 50}
          >
            Flag for Review
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
