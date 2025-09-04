import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatCard from "./StatCard";
import FaqUploader from "./FaqUploader";
import type { Conversation, Message, FAQ } from "@shared/schema";

interface DashboardProps {
  conversations: Conversation[];
  messages: Record<string, Message[]>;
  faqs: FAQ[];
  onSelectConversation: (id: string) => void;
  activeConversationId: string | null;
}

export default function Dashboard({ 
  conversations, 
  messages, 
  faqs, 
  onSelectConversation, 
  activeConversationId 
}: DashboardProps) {
  const latestConversations = conversations.slice(0, 5);
  const activeChats = conversations.filter(c => {
    const convMessages = messages[c.id] || [];
    return convMessages.length > 0;
  }).length;

  const getFirstMessage = (conversationId: string): string => {
    const convMessages = messages[conversationId] || [];
    return convMessages[0]?.content || "Empty conversation";
  };

  const getMessageCount = (conversationId: string): number => {
    return (messages[conversationId] || []).length;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon="fas fa-comments" 
          title="Total Conversations" 
          value={conversations.length}
          iconColor="text-primary"
        />
        <StatCard 
          icon="fas fa-file-alt" 
          title="FAQs Loaded" 
          value={faqs.length}
          iconColor="text-green-600"
        />
        <StatCard 
          icon="fas fa-users" 
          title="Active Chats" 
          value={activeChats}
          iconColor="text-orange-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Conversations</CardTitle>
          </CardHeader>
          <CardContent>
            {latestConversations.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4" data-testid="text-no-conversations">
                No conversations started yet.
              </p>
            ) : (
              <div className="space-y-2">
                {latestConversations.map(conversation => (
                  <Button
                    key={conversation.id}
                    variant="ghost"
                    className={`w-full justify-start text-left p-3 h-auto ${
                      activeConversationId === conversation.id 
                        ? 'bg-primary/5 border border-primary/20' 
                        : 'hover:bg-muted'
                    }`}
                    onClick={() => onSelectConversation(conversation.id)}
                    data-testid={`button-conversation-${conversation.id}`}
                  >
                    <div className="w-full">
                      <p className="font-medium text-sm text-foreground truncate">
                        {getFirstMessage(conversation.id)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {getMessageCount(conversation.id)} messages - {new Date(conversation.createdAt!).toLocaleTimeString()}
                      </p>
                    </div>
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <FaqUploader faqs={faqs} />
      </div>
    </div>
  );
}
