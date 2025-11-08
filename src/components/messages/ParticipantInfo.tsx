import { useState, useEffect } from 'react';
import { X, Mail, Phone, User, FileText, Bell, Archive, Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface ParticipantInfoProps {
  conversationId: string;
  onClose: () => void;
}

export function ParticipantInfo({ conversationId, onClose }: ParticipantInfoProps) {
  const [participant, setParticipant] = useState<any>(null);
  const [conversation, setConversation] = useState<any>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    fetchParticipantInfo();
    fetchConversationDetails();
  }, [conversationId]);

  const fetchParticipantInfo = async () => {
    const { data } = await supabase
      .from('conversation_participants')
      .select('*, profile:profiles!conversation_participants_user_id_fkey(*), role:user_roles(role)')
      .eq('conversation_id', conversationId)
      .single();

    if (data) {
      setParticipant(data);
      setIsMuted(data.is_muted);
    }
  };

  const fetchConversationDetails = async () => {
    const { data } = await supabase
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .single();

    if (data) {
      setConversation(data);
    }
  };

  const handleToggleMute = async () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);

    await supabase
      .from('conversation_participants')
      .update({ is_muted: newMutedState })
      .eq('conversation_id', conversationId);
  };

  const handleArchive = async () => {
    await supabase
      .from('conversation_participants')
      .update({ is_archived: true })
      .eq('conversation_id', conversationId);

    onClose();
  };

  if (!participant) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h3 className="font-semibold">Conversation Info</h3>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Participant Information */}
      <div className="p-6 border-b border-border text-center">
        <Avatar className="w-24 h-24 mx-auto mb-4">
          <AvatarImage src={participant.profile?.avatar_url} />
          <AvatarFallback className="text-2xl">
            {participant.profile?.full_name?.charAt(0) || '?'}
          </AvatarFallback>
        </Avatar>
        <h4 className="text-xl font-bold mb-2">{participant.profile?.full_name}</h4>
        <Badge variant="secondary" className="mb-4">
          {participant.role?.role || 'User'}
        </Badge>

        {/* Contact Info */}
        <div className="space-y-3 text-left">
          <div className="flex items-center gap-3 text-sm">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <a href={`mailto:${participant.profile?.email}`} className="text-primary hover:underline">
              {participant.profile?.email}
            </a>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Phone className="w-4 h-4 text-muted-foreground" />
            <a href="tel:+1234567890" className="text-primary hover:underline">
              (123) 456-7890
            </a>
          </div>
        </div>

        <Button variant="outline" className="w-full mt-4">
          <User className="w-4 h-4 mr-2" />
          View Full Profile
        </Button>
      </div>

      {/* Conversation Details */}
      <div className="p-6 border-b border-border space-y-4">
        <h4 className="font-semibold mb-3">Conversation Details</h4>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created</span>
            <span>{format(new Date(conversation?.created_at || ''), 'MMM d, yyyy')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total messages</span>
            <span>47 messages</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Files shared</span>
            <Button variant="link" className="h-auto p-0">
              3 files
            </Button>
          </div>
        </div>
      </div>

      {/* Shared Files */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold">Shared Files</h4>
          <Button variant="link" className="h-auto p-0 text-sm">
            See All
          </Button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted cursor-pointer">
            <FileText className="w-8 h-8 text-muted-foreground" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">wound_photo.jpg</p>
              <p className="text-xs text-muted-foreground">Nov 7, 2024 • 245 KB</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-6 space-y-4 flex-1">
        <h4 className="font-semibold mb-3">Quick Actions</h4>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm">Mute Notifications</span>
          </div>
          <Switch checked={isMuted} onCheckedChange={handleToggleMute} />
        </div>

        <Button variant="outline" className="w-full justify-start" onClick={handleArchive}>
          <Archive className="w-4 h-4 mr-2" />
          Archive Conversation
        </Button>

        <Button variant="destructive" className="w-full justify-start">
          <Ban className="w-4 h-4 mr-2" />
          Block User
        </Button>
      </div>
    </div>
  );
}
