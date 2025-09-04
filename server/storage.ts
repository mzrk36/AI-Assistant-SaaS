import { type User, type InsertUser, type FAQ, type InsertFAQ, type Conversation, type InsertConversation, type Message, type InsertMessage } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // FAQ methods
  getFaqs(): Promise<FAQ[]>;
  createFaq(faq: InsertFAQ): Promise<FAQ>;
  createFaqs(faqs: InsertFAQ[]): Promise<FAQ[]>;
  clearFaqs(): Promise<void>;

  // Conversation methods
  getConversations(): Promise<Conversation[]>;
  getConversation(id: string): Promise<Conversation | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;

  // Message methods
  getMessages(conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  getConversationWithMessages(conversationId: string): Promise<{ conversation: Conversation; messages: Message[] } | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private faqs: Map<string, FAQ>;
  private conversations: Map<string, Conversation>;
  private messages: Map<string, Message>;

  constructor() {
    this.users = new Map();
    this.faqs = new Map();
    this.conversations = new Map();
    this.messages = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // FAQ methods
  async getFaqs(): Promise<FAQ[]> {
    return Array.from(this.faqs.values());
  }

  async createFaq(insertFaq: InsertFAQ): Promise<FAQ> {
    const id = randomUUID();
    const faq: FAQ = { 
      ...insertFaq, 
      id, 
      createdAt: new Date()
    };
    this.faqs.set(id, faq);
    return faq;
  }

  async createFaqs(insertFaqs: InsertFAQ[]): Promise<FAQ[]> {
    const createdFaqs: FAQ[] = [];
    for (const insertFaq of insertFaqs) {
      const faq = await this.createFaq(insertFaq);
      createdFaqs.push(faq);
    }
    return createdFaqs;
  }

  async clearFaqs(): Promise<void> {
    this.faqs.clear();
  }

  // Conversation methods
  async getConversations(): Promise<Conversation[]> {
    return Array.from(this.conversations.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    return this.conversations.get(id);
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const now = new Date();
    const conversation: Conversation = { 
      ...insertConversation, 
      id, 
      createdAt: now,
      updatedAt: now
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  // Message methods
  async getMessages(conversationId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(msg => msg.conversationId === conversationId)
      .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = { 
      ...insertMessage, 
      id, 
      createdAt: new Date()
    };
    this.messages.set(id, message);

    // Update conversation updatedAt
    if (insertMessage.conversationId) {
      const conversation = this.conversations.get(insertMessage.conversationId);
      if (conversation) {
        conversation.updatedAt = new Date();
        this.conversations.set(insertMessage.conversationId, conversation);
      }
    }

    return message;
  }

  async getConversationWithMessages(conversationId: string): Promise<{ conversation: Conversation; messages: Message[] } | undefined> {
    const conversation = await this.getConversation(conversationId);
    if (!conversation) return undefined;

    const messages = await this.getMessages(conversationId);
    return { conversation, messages };
  }
}

import { SupabaseStorage } from "./supabaseStorage";

// Use Supabase storage when DATABASE_URL is available, otherwise use memory storage
export const storage = process.env.DATABASE_URL ? new SupabaseStorage() : new MemStorage();
