import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface RevisionRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (request: any) => void;
}

export function RevisionRequestModal({ open, onClose, onSubmit }: RevisionRequestModalProps) {
  const [issues, setIssues] = useState<string[]>([]);
  const [otherIssue, setOtherIssue] = useState('');
  const [instructions, setInstructions] = useState('');
  const [priority, setPriority] = useState<'standard' | 'urgent'>('standard');
  const [notifyEmail, setNotifyEmail] = useState(false);
  const [notifySms, setNotifySms] = useState(false);

  const issueOptions = [
    'Missing task completion information',
    'Vitals need to be retaken',
    'More detailed observations needed',
    'Photos required',
    'Time discrepancy needs explanation',
  ];

  const handleIssueToggle = (issue: string) => {
    setIssues((prev) =>
      prev.includes(issue) ? prev.filter((i) => i !== issue) : [...prev, issue]
    );
  };

  const handleSubmit = () => {
    if (instructions.length < 20) {
      alert('Please provide specific instructions (at least 20 characters)');
      return;
    }

    const finalIssues = [...issues];
    if (otherIssue) finalIssues.push(otherIssue);

    onSubmit({
      id: `rev-${Date.now()}`,
      requested_by: 'Current Coordinator',
      requested_at: new Date().toISOString(),
      issues: finalIssues,
      instructions,
      priority,
      notify_via: ['app', ...(notifyEmail ? ['email'] : []), ...(notifySms ? ['sms'] : [])],
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Request Revision</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Issues Checklist */}
          <div>
            <Label className="text-base mb-3 block">What needs revision?</Label>
            <div className="space-y-2">
              {issueOptions.map((issue) => (
                <div key={issue} className="flex items-center space-x-2">
                  <Checkbox
                    checked={issues.includes(issue)}
                    onCheckedChange={() => handleIssueToggle(issue)}
                  />
                  <label className="text-sm cursor-pointer">{issue}</label>
                </div>
              ))}
              <div className="flex items-start space-x-2 mt-3">
                <Checkbox
                  checked={!!otherIssue}
                  onCheckedChange={(checked) => !checked && setOtherIssue('')}
                />
                <div className="flex-1">
                  <label className="text-sm cursor-pointer mb-2 block">Other:</label>
                  <Textarea
                    value={otherIssue}
                    onChange={(e) => setOtherIssue(e.target.value)}
                    placeholder="Specify other issue..."
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Specific Instructions */}
          <div>
            <Label htmlFor="instructions" className="text-base mb-2 block">
              Specific instructions *
            </Label>
            <Textarea
              id="instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Please explain exactly what the caregiver needs to fix..."
              className="min-h-[120px]"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Minimum 20 characters ({instructions.length}/20)
            </p>
          </div>

          {/* Priority */}
          <div>
            <Label className="text-base mb-3 block">Priority</Label>
            <RadioGroup value={priority} onValueChange={(v) => setPriority(v as any)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="standard" id="standard" />
                <label htmlFor="standard" className="text-sm cursor-pointer">
                  Standard - resubmit within 24 hours
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="urgent" id="urgent" />
                <label htmlFor="urgent" className="text-sm cursor-pointer">
                  Urgent - resubmit within 4 hours
                </label>
              </div>
            </RadioGroup>
          </div>

          {/* Notifications */}
          <div>
            <Label className="text-base mb-3 block">Notify caregiver via</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox checked disabled />
                <label className="text-sm text-muted-foreground">
                  In-app notification (always sent)
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox checked={notifyEmail} onCheckedChange={(c) => setNotifyEmail(c as boolean)} />
                <label className="text-sm cursor-pointer">Email</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  checked={notifySms}
                  onCheckedChange={(c) => setNotifySms(c as boolean)}
                  disabled={priority !== 'urgent'}
                />
                <label className="text-sm cursor-pointer">SMS (urgent only)</label>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-orange-600 hover:bg-orange-700"
            disabled={issues.length === 0 && !otherIssue}
          >
            Send Revision Request
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
