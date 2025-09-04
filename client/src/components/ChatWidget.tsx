import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { chatService } from "@/services/chatService";
import { Role } from "@/lib/types";
import type { Message } from "@shared/schema";

interface ChatWidgetProps {
  conversationId: string | null;
  messages: Message[];
  onNewConversation: () => void;
}

const ChatMessage = ({ role, content }: { role: string; content: string }) => {
  const isUser = role === Role.USER;
  return (
    <div className={`flex items-start gap-3 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
          <i className="fas fa-robot text-sm"></i>
        </div>
      )}
      <div className={`max-w-md p-3 rounded-xl whitespace-pre-wrap ${
        isUser 
          ? 'bg-primary text-primary-foreground' 
          : 'bg-muted text-foreground'
      }`}>
        {content}
      </div>
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center">
          <i className="fas fa-user text-sm"></i>
        </div>
      )}
    </div>
  );
};

export default function ChatWidget({ conversationId, messages, onNewConversation }: ChatWidgetProps) {
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      if (!conversationId) throw new Error("No conversation selected");
      
      setIsLoading(true);
      const stream = await chatService.sendMessage(conversationId, message);
      
      if (!stream) throw new Error("No response stream");

      const reader = stream.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          fullResponse += chunk;
        }
      } finally {
        reader.releaseLock();
        setIsLoading(false);
      }

      return fullResponse;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      if (conversationId) {
        queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversationId] });
      }
    },
    onError: (error) => {
      console.error("Failed to send message:", error);
      setIsLoading(false);
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMessage.trim() && conversationId) {
      sendMessageMutation.mutate(inputMessage.trim());
      setInputMessage('');
    }
  };

  return (
    <Card className="flex flex-col h-[calc(100vh-8rem)]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">BazaarAssist Chat</h2>
          <p className="text-sm text-muted-foreground">Your AI-powered assistant</p>
        </div>
        <Button 
          variant="outline" 
          size="sm"
          onClick={onNewConversation}
          data-testid="button-new-chat"
        >
          <i className="fas fa-plus mr-2"></i>
          New Chat
        </Button>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        <div className="flex-1 p-6 overflow-y-auto space-y-6 chat-scroll">
          {messages.length > 0 ? (
            messages.map((msg) => (
              <ChatMessage key={msg.id} role={msg.role} content={msg.content} />
            ))
          ) : (
            <div className="text-center text-muted-foreground pt-16" data-testid="text-welcome-message">
              <i className="fas fa-comments text-4xl mb-4"></i>
              <p>Ask a question to start a conversation.</p>
              <p className="text-xs mt-2">Supports English and Urdu languages</p>
            </div>
          )}
          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                <i className="fas fa-robot text-sm"></i>
              </div>
              <div className="max-w-md p-3 rounded-xl bg-muted text-foreground">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-muted-foreground rounded-full pulse-dot"></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full pulse-dot"></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full pulse-dot"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t border-border">
          <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
            <Input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask anything... (English or Urdu)"
              className="flex-1"
              disabled={isLoading || !conversationId}
              data-testid="input-chat-message"
            />
            <Button
              type="submit"
              disabled={isLoading || !inputMessage.trim() || !conversationId}
              size="icon"
              className="rounded-full"
              data-testid="button-send-message"
            >
              <i className="fas fa-paper-plane text-sm"></i>
            </Button>
          </form>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            <i className="fas fa-shield-alt mr-1"></i>
            Powered by Google Gemini AI • Multilingual Support
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
