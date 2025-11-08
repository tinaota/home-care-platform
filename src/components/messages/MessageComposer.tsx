import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Smile, Mic, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface MessageComposerProps {
  conversationId: string;
}

export function MessageComposer({ conversationId }: MessageComposerProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [content, setContent] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [sending, setSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // Clear typing indicator on unmount
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        clearTypingIndicator();
      }
    };
  }, []);

  const handleTyping = () => {
    if (!user || !conversationId) return;

    // Update typing indicator
    supabase
      .from('typing_indicators')
      .upsert({
        conversation_id: conversationId,
        user_id: user.id,
        typing_at: new Date().toISOString(),
      })
      .then();

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to clear typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      clearTypingIndicator();
    }, 3000);
  };

  const clearTypingIndicator = async () => {
    if (!user || !conversationId) return;

    await supabase
      .from('typing_indicators')
      .delete()
      .eq('conversation_id', conversationId)
      .eq('user_id', user.id);
  };

  const handleSend = async () => {
    if (!content.trim() || !user || !conversationId || sending) return;

    setSending(true);
    try {
      const { error } = await supabase.from('messages').insert({
        conversation_id: conversationId,
        sender_id: user.id,
        content: content.trim(),
        is_urgent: isUrgent,
        delivered_at: new Date().toISOString(),
      });

      if (error) throw error;

      setContent('');
      setIsUrgent(false);
      await clearTypingIndicator();

      // Focus back on textarea
      textareaRef.current?.focus();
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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    handleTyping();
  };

  const isCoordinator = user?.role === 'coordinator';

  return (
    <div className="border-t border-border p-4">
      {/* Quick Reply Buttons */}
      <div className="flex gap-2 mb-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setContent('Got it, thanks!')}
        >
          Got it, thanks!
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setContent('On my way')}
        >
          On my way
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setContent('Will check')}
        >
          Will check
        </Button>
      </div>

      {/* Tools Bar */}
      <div className="flex items-center gap-2 mb-2">
        <Button variant="ghost" size="icon" title="Attach File">
          <Paperclip className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="icon" title="Emoji">
          <Smile className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="icon" title="Voice Message" disabled>
          <Mic className="w-5 h-5 opacity-50" />
        </Button>
        {isCoordinator && (
          <Button
            variant={isUrgent ? 'default' : 'ghost'}
            size="icon"
            title="Mark Urgent"
            onClick={() => setIsUrgent(!isUrgent)}
          >
            <AlertCircle className="w-5 h-5" />
          </Button>
        )}
      </div>

      {/* Message Input */}
      <div className="flex gap-2">
        <Textarea
          ref={textareaRef}
          value={content}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="min-h-[60px] max-h-[200px] resize-none"
          rows={2}
        />
        <Button
          onClick={handleSend}
          disabled={!content.trim() || sending}
          className="self-end"
        >
          <Send className="w-5 h-5" />
        </Button>
      </div>

      <p className="text-xs text-muted-foreground mt-2">
        Press Enter to send, Shift+Enter for new line
      </p>
    </div>
  );
}
