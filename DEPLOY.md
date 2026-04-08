# VisaPrep.ai Deployment Guide

## Quick Deploy to Railway

### Prerequisites
1. Railway CLI installed: `npm install -g @railway/cli`
2. Railway account (https://railway.app)

### Deploy Steps

1. **Login to Railway**
   ```bash
   railway login
   ```

2. **Initialize Project**
   ```bash
   cd /root/.openclaw/workspace/visaprep
   railway init --name visaprep
   ```

3. **Deploy**
   ```bash
   railway up
   ```

4. **Set Environment Variables**
   In Railway dashboard, add these variables:
   - `NODE_ENV=production`
   - `JWT_SECRET=<generate-a-secure-random-string>`
   - `PORT=3000`

5. **Get Your Domain**
   After deployment, Railway will provide a domain like:
   `https://visaprep-production.up.railway.app`

## Manual Build & Test

### Local Development
```bash
# Install all dependencies
npm run install:all

# Run both client and server
npm run dev
```

### Production Build
```bash
# Build both client and server
npm run build

# Start production server
npm start
```

## Default Login Credentials

For testing:
- **Admin**: `admin@visaprep.ai` / `admin123`
- **Attorney**: `attorney@visaprep.ai` / `attorney123`

## Features

- ✅ Landing Page with branding
- ✅ User Authentication (Login/Register)
- ✅ AI Interview Practice with Video Recording
- ✅ Voice Coaching Interface
- ✅ Client Management
- ✅ Calendar & Booking
- ✅ USCIS Forms Assistant
- ✅ Virtual Assistant Chat
- ✅ Billing Dashboard

## API Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh JWT token
- `GET /api/health` - Health check
- `GET /api/clients` - List clients
- `POST /api/clients` - Create client
- `POST /api/immigration/ask` - Ask immigration questions
- `GET /api/immigration/topics` - Get immigration topics
- `GET /api/calendar/events` - List calendar events
- `POST /api/calendar/book` - Book consultation

## Project Structure

```
visaprep/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── contexts/     # Auth context
│   │   ├── types/        # TypeScript types
│   │   └── utils/        # Utilities
│   └── dist/        # Build output
├── server/          # Express backend
│   ├── routes/      # API routes
│   ├── services/    # Business logic
│   └── dist/        # Build output
├── package.json     # Root package.json
├── railway.json     # Railway config
└── nixpacks.toml    # Build config
```

## Troubleshooting

### Build Errors
If you see TypeScript errors, the build settings are relaxed to allow compilation.

### CORS Issues
Update `CLIENT_URL` environment variable to match your frontend domain.

### JWT Errors
Make sure `JWT_SECRET` is set and consistent across deployments.

## Support

For issues, contact: support@visaprep.ai
