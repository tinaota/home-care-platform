import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ConversationList } from '@/components/messages/ConversationList';
import { MessageThread } from '@/components/messages/MessageThread';
import { ParticipantInfo } from '@/components/messages/ParticipantInfo';
import { NewMessageModal } from '@/components/messages/NewMessageModal';
import { BroadcastModal } from '@/components/messages/BroadcastModal';
import { useAuth } from '@/contexts/AuthContext';

export default function Messages() {
  const { user } = useAuth();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [showParticipantInfo, setShowParticipantInfo] = useState(false);
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [showBroadcast, setShowBroadcast] = useState(false);

  const isCoordinator = user?.role === 'coordinator';

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-8rem)] flex gap-0 -mx-8 -mt-8">
        {/* Left Sidebar - Conversation List */}
        <div className="w-80 border-r border-border bg-background flex-shrink-0">
          <ConversationList
            selectedConversationId={selectedConversationId}
            onSelectConversation={setSelectedConversationId}
            onNewMessage={() => setShowNewMessage(true)}
            onBroadcast={() => setShowBroadcast(true)}
            isCoordinator={isCoordinator}
          />
        </div>

        {/* Center Panel - Message Thread */}
        <div className="flex-1 flex flex-col min-w-0">
          <MessageThread
            conversationId={selectedConversationId}
            onShowParticipantInfo={() => setShowParticipantInfo(true)}
          />
        </div>

        {/* Right Sidebar - Participant Info */}
        {showParticipantInfo && selectedConversationId && (
          <div className="w-80 border-l border-border bg-background flex-shrink-0">
            <ParticipantInfo
              conversationId={selectedConversationId}
              onClose={() => setShowParticipantInfo(false)}
            />
          </div>
        )}
      </div>

      {/* Modals */}
      <NewMessageModal
        open={showNewMessage}
        onOpenChange={setShowNewMessage}
      />

      {isCoordinator && (
        <BroadcastModal
          open={showBroadcast}
          onOpenChange={setShowBroadcast}
        />
      )}
    </DashboardLayout>
  );
}
