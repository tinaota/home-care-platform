import { useState, useEffect, useRef } from 'react';
import { Info, Phone, VideoIcon, Archive, MoreVertical, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageComposer } from './MessageComposer';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Message, TypingIndicator } from '@/types/messaging';
import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns';
import { cn } from '@/lib/utils';
import { Check, CheckCheck } from 'lucide-react';

interface MessageThreadProps {
  conversationId: string | null;
  onShowParticipantInfo: () => void;
}

export function MessageThread({ conversationId, onShowParticipantInfo }: MessageThreadProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [otherParticipant, setOtherParticipant] = useState<any>(null);
  const [typingUsers, setTypingUsers] = useState<TypingIndicator[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!conversationId || !user) return;

    fetchMessages();
    fetchOtherParticipant();
    markMessagesAsRead();

    // Subscribe to real-time messages
    const messagesChannel = supabase
      .channel(`messages-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          fetchMessages();
          markMessagesAsRead();
        }
      )
      .subscribe();

    // Subscribe to typing indicators
    const typingChannel = supabase
      .channel(`typing-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'typing_indicators',
          filter: `conversation_id=eq.${conversationId}`,
        },
        () => {
          fetchTypingIndicators();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(typingChannel);
    };
  }, [conversationId, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    if (!conversationId) return;

    const { data: messagesData } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (messagesData) {
      // Fetch sender profiles and read receipts separately
      const messagesWithDetails = await Promise.all(
        messagesData.map(async (msg) => {
          const { data: senderProfile } = await supabase
            .from('profiles')
            .select('full_name, avatar_url')
            .eq('id', msg.sender_id)
            .single();

          const { data: readReceipts } = await supabase
            .from('message_read_receipts')
            .select('*')
            .eq('message_id', msg.id);

          return {
            ...msg,
            sender: senderProfile,
            read_receipts: readReceipts || [],
          };
        })
      );

      setMessages(messagesWithDetails);
    }
  };

  const fetchOtherParticipant = async () => {
    if (!conversationId || !user) return;

    const { data: participant } = await supabase
      .from('conversation_participants')
      .select('*')
      .eq('conversation_id', conversationId)
      .neq('user_id', user.id)
      .maybeSingle();

    if (participant) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, avatar_url, email')
        .eq('id', participant.user_id)
        .single();

      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', participant.user_id)
        .single();

      setOtherParticipant({
        ...participant,
        profile,
        role: roleData,
      });
    }
  };

  const fetchTypingIndicators = async () => {
    if (!conversationId || !user) return;

    const { data: indicators } = await supabase
      .from('typing_indicators')
      .select('*')
      .eq('conversation_id', conversationId)
      .neq('user_id', user.id);

    if (indicators) {
      const indicatorsWithProfiles = await Promise.all(
        indicators.map(async (indicator) => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', indicator.user_id)
            .single();

          return {
            ...indicator,
            profile,
          };
        })
      );

      setTypingUsers(indicatorsWithProfiles);
    }
  };

  const markMessagesAsRead = async () => {
    if (!conversationId || !user) return;

    const unreadMessages = messages.filter(
      (m) => m.sender_id !== user.id && !m.read_receipts?.some((r) => r.user_id === user.id)
    );

    for (const message of unreadMessages) {
      await supabase.from('message_read_receipts').insert({
        message_id: message.id,
        user_id: user.id,
      });
    }

    // Update last_read_at
    await supabase
      .from('conversation_participants')
      .update({ last_read_at: new Date().toISOString() })
      .eq('conversation_id', conversationId)
      .eq('user_id', user.id);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getDateSeparator = (date: Date) => {
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMMM d, yyyy');
  };

  const getDeliveryStatus = (message: Message) => {
    if (message.sender_id !== user?.id) return null;

    const hasReadReceipts = message.read_receipts && message.read_receipts.length > 0;
    const isDelivered = message.delivered_at !== null;

    if (hasReadReceipts) {
      return <CheckCheck className="w-4 h-4 text-blue-500" />;
    } else if (isDelivered) {
      return <CheckCheck className="w-4 h-4 text-muted-foreground" />;
    } else {
      return <Check className="w-4 h-4 text-muted-foreground" />;
    }
  };

  if (!conversationId) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
        <Mail className="w-16 h-16 mb-4 opacity-20" />
        <p className="text-lg mb-2">Select a conversation to view messages</p>
        <p className="text-sm">Or start a new conversation</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="w-13 h-13">
            <AvatarImage src={otherParticipant?.profile?.avatar_url} />
            <AvatarFallback>
              {otherParticipant?.profile?.full_name?.charAt(0) || '?'}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold text-lg">
              {otherParticipant?.profile?.full_name || 'Unknown'}
            </h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-1" />
                Online now
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <Phone className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" disabled>
            <VideoIcon className="w-5 h-5 opacity-50" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onShowParticipantInfo}>
            <Info className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Archive className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <MoreVertical className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => {
          const isSent = message.sender_id === user?.id;
          const showDateSeparator =
            index === 0 ||
            getDateSeparator(new Date(messages[index - 1].created_at)) !==
              getDateSeparator(new Date(message.created_at));

          return (
            <div key={message.id}>
              {showDateSeparator && (
                <div className="sticky top-0 flex justify-center my-4">
                  <span className="bg-muted px-3 py-1 rounded-full text-xs text-muted-foreground">
                    {getDateSeparator(new Date(message.created_at))}
                  </span>
                </div>
              )}

              <div className={cn('flex items-end gap-2', isSent && 'flex-row-reverse')}>
                {!isSent && (
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={message.sender?.avatar_url} />
                    <AvatarFallback>{message.sender?.full_name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                )}

                <div className={cn('flex flex-col', isSent ? 'items-end' : 'items-start')}>
                  <div
                    className={cn(
                      'max-w-[60%] rounded-xl px-4 py-2 shadow-sm',
                      isSent
                        ? 'bg-primary text-primary-foreground rounded-br-sm'
                        : 'bg-muted text-foreground rounded-bl-sm',
                      message.is_urgent && 'border-l-4 border-destructive'
                    )}
                  >
                    <p className="whitespace-pre-wrap break-words">{message.content}</p>
                  </div>

                  <div className="flex items-center gap-2 mt-1 px-1">
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(message.created_at), 'h:mm a')}
                    </span>
                    {getDeliveryStatus(message)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing Indicator */}
        {typingUsers.length > 0 && (
          <div className="flex items-center gap-2">
            <Avatar className="w-8 h-8">
              <AvatarFallback>
                {typingUsers[0].profile?.full_name?.charAt(0) || '?'}
              </AvatarFallback>
            </Avatar>
            <div className="bg-muted rounded-xl px-4 py-2">
              <span className="text-sm text-muted-foreground">
                {typingUsers[0].profile?.full_name} is typing
                <span className="inline-flex gap-1 ml-1">
                  <span className="animate-bounce">.</span>
                  <span className="animate-bounce delay-100">.</span>
                  <span className="animate-bounce delay-200">.</span>
                </span>
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Composer */}
      <MessageComposer conversationId={conversationId} />
    </div>
  );
}
