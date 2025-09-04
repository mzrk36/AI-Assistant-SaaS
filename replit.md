# BazaarAssist - AI Customer Support Chatbot

## Overview

BazaarAssist is an AI-powered customer support and sales chatbot application designed for small businesses. The system allows businesses to upload FAQ knowledge bases and provides intelligent responses to customer queries in both English and Urdu languages. Built as a full-stack application with a React frontend and Express backend, it leverages Google's Gemini AI for natural language processing and maintains conversation history for enhanced customer interactions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built using **React 18** with **TypeScript** and follows a modern component-based architecture:

- **UI Framework**: Uses shadcn/ui components built on Radix UI primitives for consistent, accessible design
- **Styling**: TailwindCSS with custom CSS variables for theming and responsive design
- **State Management**: React Query (TanStack Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds
- **Type Safety**: Full TypeScript integration with strict configuration

The frontend follows a feature-based organization with reusable components, custom hooks, and service layers for API communication.

### Backend Architecture
The backend uses **Express.js** with **TypeScript** in ESM mode:

- **API Design**: RESTful API with dedicated routes for FAQs, conversations, and chat functionality
- **Data Layer**: Abstracted storage interface supporting both in-memory storage (development) and PostgreSQL (production)
- **Streaming**: Server-sent events for real-time AI response streaming
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes
- **Development Tools**: Hot reloading with tsx and comprehensive TypeScript checking

### Data Storage Solutions
The application uses a flexible storage architecture:

- **Development**: In-memory storage using Maps for rapid prototyping
- **Production**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Design**: Normalized schema with separate tables for users, FAQs, conversations, and messages
- **Migrations**: Drizzle Kit for database schema management and migrations

### AI Integration
**Google Gemini AI** integration for intelligent responses:

- **Model**: Uses Gemini 2.5 Flash for fast, context-aware responses
- **Context Management**: Maintains conversation history for multi-turn dialogues
- **Knowledge Base**: Integrates uploaded FAQs as system context for accurate business-specific responses
- **Multilingual Support**: Handles both English and Urdu language queries
- **Streaming**: Real-time response streaming for better user experience

### Authentication and Authorization
Currently implements a minimal authentication system:

- **Session Management**: Connect-pg-simple for PostgreSQL-backed sessions
- **User Storage**: Basic user management with username/password authentication
- **Future Enhancement**: Architecture prepared for Clerk integration for production-grade authentication

## External Dependencies

### Core Technologies
- **Node.js Runtime**: ESM modules with TypeScript compilation
- **React Ecosystem**: React 18, React DOM, React Query for frontend development
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: TailwindCSS with PostCSS processing

### Database and ORM
- **PostgreSQL**: Primary database for production deployments
- **Drizzle ORM**: Type-safe database toolkit with schema validation
- **Neon Database**: Serverless PostgreSQL provider (@neondatabase/serverless)

### AI and Machine Learning
- **Google Gemini AI**: Natural language processing and response generation
- **@google/genai**: Official Google Generative AI SDK

### Development and Build Tools
- **Vite**: Frontend build tool with React plugin
- **TypeScript**: Static type checking across the entire stack
- **ESBuild**: Fast JavaScript bundler for backend compilation
- **tsx**: TypeScript execution engine for development

### Utility Libraries
- **Zod**: Runtime type validation and schema parsing
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional CSS class name utility
- **nanoid**: Unique ID generation

### Development Environment
- **Replit Integration**: Custom plugins for development environment support
- **Font Awesome**: Icon library for UI components
- **Google Fonts**: Inter font family for typography

The application is designed to be deployed on platforms like Vercel, Replit, or any Node.js hosting service, with environment variables for API keys and database connections.