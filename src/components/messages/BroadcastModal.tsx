import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface BroadcastModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BroadcastModal({ open, onOpenChange }: BroadcastModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [allCaregivers, setAllCaregivers] = useState(false);
  const [allPatients, setAllPatients] = useState(false);
  const [recipients, setRecipients] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (open && user) {
      fetchRecipients();
    }
  }, [open, user]);

  const fetchRecipients = async () => {
    if (!user) return;

    const { data: profiles } = await supabase
      .from('profiles')
      .select('*, role:user_roles(role)')
      .neq('id', user.id);

    if (profiles) {
      setRecipients(profiles.map((p) => p.id));
    }
  };

  const handleSend = async () => {
    if (!message.trim()) {
      toast({
        title: 'Error',
        description: 'Please write a message.',
        variant: 'destructive',
      });
      return;
    }

    if (!allCaregivers && !allPatients && recipients.length === 0) {
      toast({
        title: 'Error',
        description: 'Please select at least one recipient.',
        variant: 'destructive',
      });
      return;
    }

    setSending(true);
    try {
      // Get all recipients based on selections
      let recipientIds: string[] = [];

      if (allCaregivers || allPatients) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id')
          .neq('id', user!.id);

        if (profiles) {
          // Filter by role
          const profilesWithRoles = await Promise.all(
            profiles.map(async (p) => {
              const { data: roleData } = await supabase
                .from('user_roles')
                .select('role')
                .eq('user_id', p.id)
                .single();
              
              return {
                ...p,
                role: roleData?.role,
              };
            })
          );

          recipientIds = profilesWithRoles
            .filter((p) => {
              if (allCaregivers && p.role === 'caregiver') return true;
              if (allPatients && p.role === 'patient') return true;
              return false;
            })
            .map((p) => p.id);
        }
      } else {
        recipientIds = recipients;
      }

      // Create individual conversations with each recipient
      for (const recipientId of recipientIds) {
        // Create conversation
        const { data: conversation, error: convError } = await supabase
          .from('conversations')
          .insert({
            is_broadcast: true,
          })
          .select()
          .single();

        if (convError) throw convError;

        // Add participants
        await supabase.from('conversation_participants').insert([
          { conversation_id: conversation.id, user_id: user!.id },
          { conversation_id: conversation.id, user_id: recipientId },
        ]);

        // Send message
        await supabase.from('messages').insert({
          conversation_id: conversation.id,
          sender_id: user!.id,
          content: message.trim(),
          delivered_at: new Date().toISOString(),
        });
      }

      toast({
        title: 'Success',
        description: `Broadcast sent to ${recipientIds.length} recipient(s)!`,
      });

      // Reset and close
      setAllCaregivers(false);
      setAllPatients(false);
      setMessage('');
      onOpenChange(false);
    } catch (error) {
      console.error('Error sending broadcast:', error);
      toast({
        title: 'Error',
        description: 'Failed to send broadcast. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>New Broadcast</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Recipients */}
          <div className="space-y-3">
            <Label>Recipients</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="all-caregivers"
                  checked={allCaregivers}
                  onCheckedChange={(checked) => setAllCaregivers(checked as boolean)}
                />
                <Label htmlFor="all-caregivers" className="cursor-pointer">
                  All Caregivers
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="all-patients"
                  checked={allPatients}
                  onCheckedChange={(checked) => setAllPatients(checked as boolean)}
                />
                <Label htmlFor="all-patients" className="cursor-pointer">
                  All Patients
                </Label>
              </div>
            </div>
          </div>

          {/* Message */}
          <div className="space-y-2">
            <Label htmlFor="broadcast-message">Message</Label>
            <Textarea
              id="broadcast-message"
              placeholder="Type your broadcast message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[150px]"
            />
          </div>

          {/* Preview */}
          <div className="bg-muted rounded-lg p-4">
            <p className="text-sm font-semibold mb-2">Preview</p>
            <div className="bg-background rounded p-3 text-sm">
              {message || 'Your message will appear here...'}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              This message will be sent as individual conversations to all selected recipients.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={sending}>
            {sending ? 'Sending...' : 'Send Broadcast'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
