import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertFaqSchema, insertConversationSchema, insertMessageSchema } from "@shared/schema";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const ai = new GoogleGenAI({ 
  apiKey: process.env.VITE_API_KEY || process.env.GEMINI_API_KEY || "" 
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all FAQs
  app.get("/api/faqs", async (req, res) => {
    try {
      const faqs = await storage.getFaqs();
      res.json(faqs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch FAQs" });
    }
  });

  // Upload FAQs
  app.post("/api/faqs", async (req, res) => {
    try {
      const { faqs } = req.body;
      if (!Array.isArray(faqs)) {
        return res.status(400).json({ message: "FAQs must be an array" });
      }

      // Clear existing FAQs and add new ones
      await storage.clearFaqs();
      const validatedFaqs = faqs.map(faq => insertFaqSchema.parse(faq));
      const createdFaqs = await storage.createFaqs(validatedFaqs);
      
      res.json(createdFaqs);
    } catch (error) {
      res.status(400).json({ message: "Invalid FAQ format" });
    }
  });

  // Get all conversations
  app.get("/api/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversations();
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  // Get conversation with messages
  app.get("/api/conversations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = await storage.getConversationWithMessages(id);
      if (!result) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  // Create new conversation
  app.post("/api/conversations", async (req, res) => {
    try {
      const conversationData = insertConversationSchema.parse(req.body);
      const conversation = await storage.createConversation(conversationData);
      res.json(conversation);
    } catch (error) {
      res.status(400).json({ message: "Invalid conversation data" });
    }
  });

  // Send chat message (streaming)
  app.post("/api/chat/:conversationId", async (req, res) => {
    try {
      const { conversationId } = req.params;
      const { content } = req.body;

      if (!content || typeof content !== "string") {
        return res.status(400).json({ message: "Message content is required" });
      }

      // Save user message
      await storage.createMessage({
        conversationId,
        role: "user",
        content,
      });

      // Get conversation history and FAQs
      const messages = await storage.getMessages(conversationId);
      const faqs = await storage.getFaqs();

      // Prepare context for AI
      const faqsContext = faqs.length > 0 
        ? `Please use the following information from the business's knowledge base to answer user questions.
           If the answer is not in this knowledge base, say that you do not have that information.
           --- KNOWLEDGE BASE START ---
           ${faqs.map(faq => `Q: ${faq.question}\nA: ${faq.answer}`).join('\n\n')}
           --- KNOWLEDGE BASE END ---`
        : "No knowledge base provided.";

      // Convert history to Gemini format
      const history = messages
        .filter(msg => msg.role !== "user" || msg.content !== content) // Exclude current message
        .map(msg => ({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }],
        }));

      // Set up streaming response
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Transfer-Encoding', 'chunked');

      try {
        const chat = ai.chats.create({
          model: 'gemini-2.5-flash',
          history,
          config: {
            systemInstruction: `You are BazaarAssist, a friendly and professional customer support and sales assistant for a small business.
            Your goal is to help customers by answering their questions based on the provided knowledge base.
            You must respond in the same language as the user's question. You can handle both English and Urdu.
            Keep your answers concise and helpful.
            ${faqsContext}`,
          },
        });

        const stream = await chat.sendMessageStream({ message: content });
        let fullResponse = '';

        for await (const chunk of stream) {
          const text = chunk.text;
          fullResponse += text;
          res.write(text);
        }

        res.end();

        // Save assistant message
        await storage.createMessage({
          conversationId,
          role: "assistant", 
          content: fullResponse,
        });

      } catch (aiError) {
        console.error('AI Error:', aiError);
        const errorMessage = "Sorry, I couldn't get a response. Please check your API key and try again.";
        res.write(errorMessage);
        res.end();

        // Save error message
        await storage.createMessage({
          conversationId,
          role: "assistant",
          content: errorMessage,
        });
      }

    } catch (error) {
      console.error('Chat Error:', error);
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
