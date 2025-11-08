import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface NewMessageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewMessageModal({ open, onOpenChange }: NewMessageModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [recipients, setRecipients] = useState<any[]>([]);
  const [selectedRecipient, setSelectedRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (open && user) {
      fetchRecipients();
    }
  }, [open, user]);

  const fetchRecipients = async () => {
    if (!user) return;

    // Fetch all users except current user
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .neq('id', user.id);

    if (profiles) {
      // Fetch roles separately
      const profilesWithRoles = await Promise.all(
        profiles.map(async (p) => {
          const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', p.id)
            .single();
          
          return {
            ...p,
            role: roleData,
          };
        })
      );

      setRecipients(profilesWithRoles);
    }
  };

  const handleSend = async () => {
    if (!selectedRecipient || !message.trim() || message.trim().length < 10) {
      toast({
        title: 'Error',
        description: 'Please select a recipient and write a message (at least 10 characters).',
        variant: 'destructive',
      });
      return;
    }

    setSending(true);
    try {
      // Create conversation
      const { data: conversation, error: convError } = await supabase
        .from('conversations')
        .insert({
          subject: subject || null,
        })
        .select()
        .single();

      if (convError) throw convError;

      // Add participants
      await supabase.from('conversation_participants').insert([
        { conversation_id: conversation.id, user_id: user!.id },
        { conversation_id: conversation.id, user_id: selectedRecipient },
      ]);

      // Send first message
      const { error: msgError } = await supabase.from('messages').insert({
        conversation_id: conversation.id,
        sender_id: user!.id,
        content: message.trim(),
        is_urgent: isUrgent,
        delivered_at: new Date().toISOString(),
      });

      if (msgError) throw msgError;

      toast({
        title: 'Success',
        description: 'Message sent successfully!',
      });

      // Reset and close
      setSelectedRecipient('');
      setSubject('');
      setMessage('');
      setIsUrgent(false);
      onOpenChange(false);
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: 'Error',
        description: 'Failed to send message. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSending(false);
    }
  };

  const isCoordinator = user?.role === 'coordinator';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>New Message</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* To */}
          <div className="space-y-2">
            <Label htmlFor="recipient">To</Label>
            <Select value={selectedRecipient} onValueChange={setSelectedRecipient}>
              <SelectTrigger>
                <SelectValue placeholder="Select recipient..." />
              </SelectTrigger>
              <SelectContent>
                {recipients.map((recipient) => (
                  <SelectItem key={recipient.id} value={recipient.id}>
                    <div className="flex items-center gap-2">
                      <Avatar className="w-6 h-6">
                        <AvatarImage src={recipient.avatar_url} />
                        <AvatarFallback>
                          {recipient.full_name?.charAt(0) || '?'}
                        </AvatarFallback>
                      </Avatar>
                      <span>{recipient.full_name}</span>
                      <Badge variant="secondary" className="text-xs ml-2">
                        {recipient.role?.role || 'User'}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Subject */}
          <div className="space-y-2">
            <Label htmlFor="subject">Subject (optional)</Label>
            <Input
              id="subject"
              placeholder="What's this about?"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          {/* Message */}
          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              placeholder="Type your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[120px]"
            />
            <p className="text-xs text-muted-foreground">
              Minimum 10 characters ({message.length}/10)
            </p>
          </div>

          {/* Urgent */}
          {isCoordinator && (
            <div className="flex items-center space-x-2">
              <Checkbox
                id="urgent"
                checked={isUrgent}
                onCheckedChange={(checked) => setIsUrgent(checked as boolean)}
              />
              <Label htmlFor="urgent" className="cursor-pointer">
                Mark as urgent
              </Label>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={sending}>
            {sending ? 'Sending...' : 'Send Message'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
