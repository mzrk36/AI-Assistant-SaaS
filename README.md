# BazaarAssist - AI Customer Support Chatbot

BazaarAssist is an AI-powered customer support and sales chatbot application designed for small businesses. The system allows businesses to upload FAQ knowledge bases and provides intelligent responses to customer queries in both English and Urdu languages.

## Features

- 🤖 **AI-Powered Chat**: Google Gemini AI integration for intelligent responses
- 📚 **FAQ Management**: Upload and manage FAQ knowledge bases
- 🌐 **Multi-language Support**: English and Urdu language support
- 💬 **Real-time Chat**: Streaming responses for better user experience
- 📊 **Analytics Dashboard**: Conversation analytics and insights
- 🔐 **Secure Authentication**: Clerk-based user authentication
- 💾 **Persistent Storage**: Supabase PostgreSQL database

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- TailwindCSS for styling
- shadcn/ui components
- React Query for state management

### Backend
- Express.js with TypeScript
- Drizzle ORM for database operations
- Google Gemini AI for natural language processing
- Server-sent events for streaming

### Database & Authentication
- Supabase PostgreSQL database
- Clerk authentication system

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn package manager
- Supabase account and project
- Clerk account for authentication
- Google Gemini API key

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database
DATABASE_URL=your_supabase_database_url

# Clerk Authentication
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key
```

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd bazaarassist
```

2. Install dependencies:
```bash
npm install
```

3. Set up the database:
```bash
npm run db:push
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Connect your GitHub repository to Vercel
3. Set the following environment variables in Vercel:
   - `DATABASE_URL`
   - `VITE_CLERK_PUBLISHABLE_KEY`
   - `GEMINI_API_KEY`
4. Deploy!

### Build for Production

```bash
npm run build
npm start
```

## Usage

1. **Sign Up/Login**: Create an account using Clerk authentication
2. **Upload FAQs**: Upload your FAQ files in .txt format with Q: and A: format
3. **Start Chatting**: Use the chat interface to interact with the AI
4. **View Analytics**: Check the dashboard for conversation insights

## FAQ Format

Upload FAQ files in the following format:

```
Q: What are your business hours?
A: We are open Monday to Friday from 9 AM to 6 PM.

Q: How can I contact support?
A: You can reach our support team at support@example.com or call us at +1-234-567-8900.
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please contact [your-email@example.com]