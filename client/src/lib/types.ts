export enum Role {
  USER = 'user',
  ASSISTANT = 'assistant',
}

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  createdAt: Date;
}

export interface ConversationWithMessages {
  id: string;
  title: string | null;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatStats {
  totalConversations: number;
  faqsLoaded: number;
  activeChats: number;
}
