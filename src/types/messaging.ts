export interface Conversation {
  id: string;
  subject?: string;
  is_broadcast: boolean;
  last_message_at: string;
  created_at: string;
  updated_at: string;
  participants?: ConversationParticipant[];
  last_message?: Message;
  unread_count?: number;
}

export interface ConversationParticipant {
  id: string;
  conversation_id: string;
  user_id: string;
  joined_at: string;
  last_read_at: string;
  is_archived: boolean;
  is_muted: boolean;
  profile?: {
    full_name: string;
    avatar_url?: string;
    email: string;
  };
  role?: string;
  online_status?: OnlineStatus;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_urgent: boolean;
  attachment_url?: string;
  attachment_name?: string;
  attachment_size?: number;
  delivered_at?: string;
  created_at: string;
  sender?: {
    full_name: string;
    avatar_url?: string;
  };
  read_receipts?: MessageReadReceipt[];
}

export interface MessageReadReceipt {
  id: string;
  message_id: string;
  user_id: string;
  read_at: string;
}

export interface TypingIndicator {
  id: string;
  conversation_id: string;
  user_id: string;
  typing_at: string;
  profile?: {
    full_name: string;
  };
}

export interface OnlineStatus {
  user_id: string;
  is_online: boolean;
  last_seen_at: string;
  updated_at: string;
}

export type FilterType = 'all' | 'unread' | 'urgent' | 'archived';
export type SortType = 'recent' | 'unread' | 'name';
