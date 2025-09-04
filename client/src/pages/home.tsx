import { useState, useCallback, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { chatService } from '@/services/chatService';
import Dashboard from '@/components/Dashboard';
import ChatWidget from '@/components/ChatWidget';
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/clerk-react';
import type { Conversation, Message, FAQ } from '@shared/schema';

export default function Home() {
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [conversationMessages, setConversationMessages] = useState<Record<string, Message[]>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check for API key
  if (!import.meta.env.VITE_API_KEY) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-destructive/10 text-destructive p-8">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold mb-2">Configuration Error</h1>
          <p>The <code>VITE_API_KEY</code> environment variable is not set.</p>
          <p className="mt-4 text-sm bg-destructive/20 p-3 rounded-md">
            Please ensure you have a valid Gemini API key and it is correctly configured in your environment before running the application.
          </p>
        </div>
      </div>
    );
  }

  // Fetch FAQs
  const { data: faqs = [] } = useQuery<FAQ[]>({
    queryKey: ["/api/faqs"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch conversations
  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
    staleTime: 30 * 1000, // 30 seconds
  });

  // Fetch active conversation messages
  const { data: activeConversationData } = useQuery({
    queryKey: ["/api/conversations", activeConversationId],
    enabled: !!activeConversationId,
    staleTime: 10 * 1000, // 10 seconds
  });

  // Update local messages when conversation data changes
  useEffect(() => {
    if (activeConversationData && activeConversationId) {
      setConversationMessages(prev => ({
        ...prev,
        [activeConversationId]: activeConversationData.messages
      }));
    }
  }, [activeConversationData, activeConversationId]);

  // Create new conversation
  const createConversationMutation = useMutation({
    mutationFn: () => chatService.createConversation(),
    onSuccess: (newConversation) => {
      setActiveConversationId(newConversation.id);
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      toast({
        title: "New conversation started",
        description: "You can now start chatting with BazaarAssist.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create new conversation",
        variant: "destructive",
      });
    },
  });

  const handleNewConversation = useCallback(() => {
    createConversationMutation.mutate();
  }, [createConversationMutation]);

  const handleSelectConversation = useCallback((id: string) => {
    setActiveConversationId(id);
  }, []);

  const activeMessages = activeConversationId ? (conversationMessages[activeConversationId] || []) : [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card shadow-sm p-4 flex items-center space-x-3 z-10 border-b border-border">
        <div className="h-8 w-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center">
          <i className="fas fa-robot text-sm"></i>
        </div>
        <h1 className="text-2xl font-bold text-foreground">BazaarAssist Dashboard</h1>
        <div className="flex-1"></div>
        <div className="hidden sm:flex items-center space-x-2 text-sm text-muted-foreground">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span>API Connected</span>
        </div>
        
        {/* Authentication */}
        <div className="flex items-center space-x-3">
          <SignedOut>
            <SignInButton>
              <button className="px-4 py-2 text-sm font-medium text-primary bg-primary/10 rounded-md hover:bg-primary/20 transition-colors">
                Sign In
              </button>
            </SignInButton>
            <SignUpButton>
              <button className="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-md hover:bg-primary/90 transition-colors">
                Sign Up
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </header>

      <SignedIn>
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-3 gap-6 p-6">
          <div className="lg:col-span-3 xl:col-span-2">
            <Dashboard
              conversations={conversations}
              messages={conversationMessages}
              faqs={faqs}
              onSelectConversation={handleSelectConversation}
              activeConversationId={activeConversationId}
            />
          </div>
          <div className="lg:col-span-2 xl:col-span-1">
            <ChatWidget
              conversationId={activeConversationId}
              messages={activeMessages}
              onNewConversation={handleNewConversation}
            />
          </div>
        </main>
      </SignedIn>

      <SignedOut>
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-md">
            <div className="h-16 w-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fas fa-robot text-2xl"></i>
            </div>
            <h2 className="text-3xl font-bold text-foreground mb-4">Welcome to BazaarAssist</h2>
            <p className="text-muted-foreground mb-8">
              Your AI-powered customer support and sales chatbot. Sign in to access the dashboard and start managing your conversations and knowledge base.
            </p>
            <div className="space-y-3">
              <SignInButton>
                <button className="w-full px-6 py-3 text-sm font-medium text-primary-foreground bg-primary rounded-lg hover:bg-primary/90 transition-colors">
                  <i className="fas fa-sign-in-alt mr-2"></i>
                  Sign In to Dashboard
                </button>
              </SignInButton>
              <SignUpButton>
                <button className="w-full px-6 py-3 text-sm font-medium text-primary bg-primary/10 border border-primary/20 rounded-lg hover:bg-primary/20 transition-colors">
                  <i className="fas fa-user-plus mr-2"></i>
                  Create New Account
                </button>
              </SignUpButton>
            </div>
            <div className="mt-8 text-xs text-muted-foreground">
              <i className="fas fa-shield-alt mr-1"></i>
              Secure authentication powered by Clerk
            </div>
          </div>
        </main>
      </SignedOut>
    </div>
  );
}
