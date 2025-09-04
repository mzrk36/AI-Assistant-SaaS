import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq } from "drizzle-orm";
import { type IStorage } from "./storage";
import { type User, type InsertUser, type FAQ, type InsertFAQ, type Conversation, type InsertConversation, type Message, type InsertMessage } from "@shared/schema";
import { users, faqs, conversations, messages } from "@shared/schema";

export class SupabaseStorage implements IStorage {
  private db;

  constructor() {
    const sql = neon(process.env.DATABASE_URL!);
    this.db = drizzle(sql);
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await this.db.insert(users).values(user).returning();
    return result[0];
  }

  // FAQ methods
  async getFaqs(): Promise<FAQ[]> {
    return await this.db.select().from(faqs).orderBy(faqs.createdAt);
  }

  async createFaq(faq: InsertFAQ): Promise<FAQ> {
    const result = await this.db.insert(faqs).values(faq).returning();
    return result[0];
  }

  async createFaqs(faqsToCreate: InsertFAQ[]): Promise<FAQ[]> {
    const result = await this.db.insert(faqs).values(faqsToCreate).returning();
    return result;
  }

  async clearFaqs(): Promise<void> {
    await this.db.delete(faqs);
  }

  // Conversation methods
  async getConversations(): Promise<Conversation[]> {
    return await this.db.select().from(conversations).orderBy(conversations.updatedAt);
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    const result = await this.db.select().from(conversations).where(eq(conversations.id, id));
    return result[0];
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const result = await this.db.insert(conversations).values(conversation).returning();
    return result[0];
  }

  // Message methods
  async getMessages(conversationId: string): Promise<Message[]> {
    return await this.db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const result = await this.db.insert(messages).values(message).returning();
    
    // Update conversation updatedAt
    if (message.conversationId) {
      await this.db
        .update(conversations)
        .set({ updatedAt: new Date() })
        .where(eq(conversations.id, message.conversationId));
    }
    
    return result[0];
  }

  async getConversationWithMessages(conversationId: string): Promise<{ conversation: Conversation; messages: Message[] } | undefined> {
    const conversation = await this.getConversation(conversationId);
    if (!conversation) return undefined;

    const messageList = await this.getMessages(conversationId);
    return { conversation, messages: messageList };
  }
}