import { useState, useEffect } from 'react';
import { Search, Plus, Radio } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Conversation, FilterType } from '@/types/messaging';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

interface ConversationListProps {
  selectedConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewMessage: () => void;
  onBroadcast: () => void;
  isCoordinator: boolean;
}

export function ConversationList({
  selectedConversationId,
  onSelectConversation,
  onNewMessage,
  onBroadcast,
  isCoordinator,
}: ConversationListProps) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchConversations();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('conversations-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
        },
        () => {
          fetchConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, filter]);

  const fetchConversations = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Get conversations where user is a participant
      const { data: participantData } = await supabase
        .from('conversation_participants')
        .select('conversation_id, is_archived')
        .eq('user_id', user.id);

      if (!participantData) {
        setConversations([]);
        return;
      }

      const conversationIds = participantData.map((p) => p.conversation_id);

      if (conversationIds.length === 0) {
        setConversations([]);
        return;
      }

      // Get conversation details
      const { data: conversationsData } = await supabase
        .from('conversations')
        .select('*')
        .in('id', conversationIds)
        .order('last_message_at', { ascending: false });

      if (!conversationsData) {
        setConversations([]);
        return;
      }

      // Get last message for each conversation
      const conversationsWithDetails = await Promise.all(
        conversationsData.map(async (conv) => {
          const { data: lastMessage } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', conv.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          // Get sender profile if message exists
          let senderProfile = null;
          if (lastMessage) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('full_name, avatar_url')
              .eq('id', lastMessage.sender_id)
              .single();
            senderProfile = profile;
          }

          // Get other participants
          const { data: participants } = await supabase
            .from('conversation_participants')
            .select('*')
            .eq('conversation_id', conv.id)
            .neq('user_id', user.id);

          // Get profiles for participants
          const participantsWithProfiles = await Promise.all(
            (participants || []).map(async (p) => {
              const { data: profile } = await supabase
                .from('profiles')
                .select('full_name, avatar_url, email')
                .eq('id', p.user_id)
                .single();

              const { data: roleData } = await supabase
                .from('user_roles')
                .select('role')
                .eq('user_id', p.user_id)
                .single();

              return {
                ...p,
                profile,
                role: roleData?.role,
              };
            })
          );

          // Get unread count
          const myParticipant = participantData.find((p) => p.conversation_id === conv.id);
          const { count: unreadCount } = await supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', conv.id)
            .gt('created_at', myParticipant?.is_archived ? new Date().toISOString() : '1970-01-01')
            .neq('sender_id', user.id);

          return {
            ...conv,
            last_message: lastMessage ? { ...lastMessage, sender: senderProfile } : undefined,
            participants: participantsWithProfiles,
            unread_count: unreadCount || 0,
          };
        })
      );

      setConversations(conversationsWithDetails);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredConversations = conversations.filter((conv) => {
    if (filter === 'unread' && conv.unread_count === 0) return false;
    if (filter === 'urgent' && !conv.last_message?.is_urgent) return false;
    if (filter === 'archived') return false; // TODO: implement archived filter

    if (searchQuery) {
      const participantNames = conv.participants?.map((p) => p.profile?.full_name || '').join(' ');
      const searchLower = searchQuery.toLowerCase();
      return (
        participantNames.toLowerCase().includes(searchLower) ||
        conv.last_message?.content.toLowerCase().includes(searchLower)
      );
    }

    return true;
  });

  const urgentCount = conversations.filter((c) => c.last_message?.is_urgent).length;
  const unreadCount = conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h2 className="text-xl font-bold mb-3">Messages</h2>
        <Button onClick={onNewMessage} className="w-full mb-3">
          <Plus className="w-4 h-4 mr-2" />
          New Message
        </Button>
        {isCoordinator && (
          <Button onClick={onBroadcast} variant="outline" className="w-full mb-3">
            <Radio className="w-4 h-4 mr-2" />
            New Broadcast
          </Button>
        )}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 border-b border-border flex gap-2">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          All
        </Button>
        <Button
          variant={filter === 'unread' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('unread')}
        >
          Unread
          {unreadCount > 0 && (
            <Badge variant="secondary" className="ml-2">
              {unreadCount}
            </Badge>
          )}
        </Button>
        <Button
          variant={filter === 'urgent' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('urgent')}
        >
          Urgent
          {urgentCount > 0 && (
            <Badge variant="destructive" className="ml-2">
              {urgentCount}
            </Badge>
          )}
        </Button>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-muted-foreground">Loading...</div>
        ) : filteredConversations.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-muted-foreground mb-4">No messages yet</div>
            <Button onClick={onNewMessage}>Start a conversation</Button>
          </div>
        ) : (
          filteredConversations.map((conversation) => {
            const otherParticipant = conversation.participants?.[0];
            const isUnread = (conversation.unread_count || 0) > 0;
            const isSelected = conversation.id === selectedConversationId;

            return (
              <div
                key={conversation.id}
                onClick={() => onSelectConversation(conversation.id)}
                className={cn(
                  'p-4 border-b border-border cursor-pointer hover:bg-muted/50 transition-colors',
                  isUnread && 'bg-blue-50/50 dark:bg-blue-950/20',
                  isSelected && 'border-l-4 border-l-primary bg-muted'
                )}
              >
                <div className="flex gap-3">
                  <div className="relative">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={otherParticipant?.profile?.avatar_url} />
                      <AvatarFallback>
                        {otherParticipant?.profile?.full_name?.charAt(0) || '?'}
                      </AvatarFallback>
                    </Avatar>
                    {/* Online status indicator */}
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className={cn('font-medium', isUnread && 'font-bold')}>
                          {otherParticipant?.profile?.full_name || 'Unknown'}
                        </span>
                        <Badge variant="secondary" className="text-xs">
                          {otherParticipant?.role || 'User'}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {conversation.last_message &&
                          formatDistanceToNow(new Date(conversation.last_message.created_at), {
                            addSuffix: true,
                          })}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground truncate">
                        {conversation.last_message?.content || 'No messages yet'}
                      </p>
                      <div className="flex items-center gap-2 ml-2">
                        {conversation.last_message?.is_urgent && (
                          <div className="w-2 h-2 bg-destructive rounded-full" />
                        )}
                        {isUnread && (
                          <Badge variant="default" className="rounded-full">
                            {conversation.unread_count}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
