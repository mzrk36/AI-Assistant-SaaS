import { apiRequest } from "@/lib/queryClient";
import type { FAQ, Conversation, Message } from "@shared/schema";

export const chatService = {
  // Get all FAQs
  async getFaqs(): Promise<FAQ[]> {
    const response = await apiRequest("GET", "/api/faqs");
    return response.json();
  },

  // Upload FAQs
  async uploadFaqs(faqs: { question: string; answer: string }[]): Promise<FAQ[]> {
    const response = await apiRequest("POST", "/api/faqs", { faqs });
    return response.json();
  },

  // Get conversations
  async getConversations(): Promise<Conversation[]> {
    const response = await apiRequest("GET", "/api/conversations");
    return response.json();
  },

  // Get conversation with messages
  async getConversationWithMessages(id: string): Promise<{ conversation: Conversation; messages: Message[] }> {
    const response = await apiRequest("GET", `/api/conversations/${id}`);
    return response.json();
  },

  // Create conversation
  async createConversation(title?: string): Promise<Conversation> {
    const response = await apiRequest("POST", "/api/conversations", { title });
    return response.json();
  },

  // Send chat message (streaming)
  async sendMessage(conversationId: string, content: string): Promise<ReadableStream<Uint8Array> | null> {
    const response = await fetch(`/api/chat/${conversationId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.body;
  }
};
