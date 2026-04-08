# VisaPrep.ai 🛂

AI-powered immigration interview preparation platform. Practice with realistic USCIS interview simulations, get real-time feedback on your confidence and nervousness, and access expert immigration guidance.

## Features

- 🎥 **AI Interview Practice** - Realistic USCIS interview simulations with video analysis
- 🎤 **Voice Coaching** - Real-time feedback on speaking confidence and clarity
- 📋 **Form Assistance** - Smart guidance for I-485, N-400, I-589, and other USCIS forms
- 📚 **Immigration Knowledge** - Instant answers from curated legal knowledge base
- 📅 **Calendar Management** - Track interviews, deadlines, and appointments
- 👥 **Client Management** - Organize cases and documents securely

## Tech Stack

- **Frontend**: React + TypeScript + Tailwind CSS + Vite
- **Backend**: Express + TypeScript + Node.js
- **AI**: OpenAI GPT-4, MediaPipe for face/body tracking
- **Deployment**: Railway

## Quick Start

### Prerequisites

- Node.js 20+
- npm 9+

### Local Development

```bash
# Install dependencies for all packages
npm run install:all

# Start development servers (runs both frontend and backend)
npm run dev
```

The client will be available at `http://localhost:5173` and the server at `http://localhost:3000`.

### Build for Production

```bash
npm run build
npm start
```

## Deployment

### Railway (Recommended)

1. Push code to GitHub
2. Connect repository to Railway
3. Deploy automatically

Environment variables needed:
- `NODE_ENV=production`
- `JWT_SECRET=your-super-secret-key`
- `OPENAI_API_KEY=your-openai-key` (optional)
- `CLIENT_URL=https://your-domain.railway.app`

## Default Login Credentials

For testing:
- **Admin**: admin@visaprep.ai / admin123
- **Attorney**: attorney@visaprep.ai / attorney123

## API Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh JWT token
- `GET /api/health` - Health check
- `GET /api/clients` - List clients
- `POST /api/immigration/ask` - Ask immigration questions
- `GET /api/calendar/events` - List calendar events

## License

MIT

## Support

For support, email support@visaprep.ai or book a consultation through the app.
