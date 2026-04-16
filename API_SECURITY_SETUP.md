# API Security Setup Guide

## Overview

API key authentication has been added to protect your backend API endpoints. This prevents unauthorized access to your games, categories, providers, and promotions data.

## ✅ What Has Been Implemented

### Backend Changes (`cool-casino-backend`)

1. **API Key Middleware** - Added `verifyApiKey` middleware that checks for `X-API-Key` header
2. **Protected Endpoints** - All public game endpoints now require the API key:
   - `/api/games`
   - `/api/games/search`
   - `/api/games/category/:slug`
   - `/api/games/provider/:providerId`
   - `/api/games/:id`
   - `/api/categories`
   - `/api/providers`
   - `/api/promotions`

3. **CORS Updates** - Removed `cool-casino-frontend-es.vercel.app` and blocks requests with no origin in production

### Frontend Changes (`cool-casino-frontend-es`)

1. **Helper Function** - Added `getHeaders()` function to automatically include API key
2. **All API Calls Updated** - Every fetch call in `app/actions/games.ts` now includes the API key

## 🔧 Setup Instructions

### 1. Backend Setup

In your **backend** project (`cool-casino-backend`), add to your `.env` file:

```bash
# Generate a strong random key (example: use openssl rand -base64 32)
API_SECRET_KEY=your-super-secret-api-key-here-make-it-long-and-random
```

**For Production (Railway/Vercel):**
1. Go to your Railway/hosting dashboard
2. Add environment variable: `API_SECRET_KEY` with a strong random value
3. Redeploy your backend

### 2. Frontend Setup

In your **frontend** project (`cool-casino-frontend-es`), create/update your `.env.local` file:

```bash
# Backend API URL
BACKEND_URL=http://localhost:3001

# API Secret Key - MUST match the backend's API_SECRET_KEY exactly!
API_SECRET_KEY=your-super-secret-api-key-here-make-it-long-and-random

# Auth API URL
NEXT_PUBLIC_AUTH_API_URL=http://localhost:3001/api
```

**For Production (Vercel):**
1. Go to your Vercel project settings
2. Add environment variables:
   - `BACKEND_URL` = your Railway backend URL
   - `API_SECRET_KEY` = same value as backend
3. Redeploy your frontend

## 🔐 Security Levels

### What You Now Have:
- ✅ **CORS Protection** - Browsers block unauthorized domains
- ✅ **API Key Authentication** - Prevents direct API access without the key
- ✅ **JWT Authentication** - User-specific endpoints already protected
- ✅ **Rate Limiting** - Slows down abuse attempts
- ✅ **Helmet Security Headers** - Various HTTP security protections

### What This Protects Against:
- ✅ Unauthorized websites using your API
- ✅ Simple bots/scrapers without the API key
- ✅ Accidental public exposure

### What This Does NOT Protect Against:
- ❌ Someone who finds your API key (e.g., if they decompile your frontend)
- ❌ Determined attackers (API keys in frontend code can be extracted)

## ⚠️ Important Security Notes

1. **API Key is Visible in Frontend**: Since this is a frontend app, the API key will be included in your deployed JavaScript. Anyone can extract it if they try hard enough.

2. **This is "Obfuscation" Not "Security"**: The API key makes it harder for casual users/bots to access your API, but it's not true security.

3. **For Stronger Security**: Consider:
   - Moving sensitive operations to backend-only
   - Implementing proper OAuth/API key management
   - Using a paid API gateway service
   - Rate limiting more aggressively

## 🧪 Testing

### Test Backend Protection:

```bash
# This should fail (no API key)
curl http://localhost:3001/api/games

# This should work (with API key)
curl -H "X-API-Key: your-api-key-here" http://localhost:3001/api/games
```

### Test Frontend:

1. Start backend: `cd cool-casino-backend && npm start`
2. Start frontend: `cd cool-casino-frontend-es && npm run dev`
3. Visit http://localhost:3000
4. Games should load normally (with API key being sent automatically)

## 🎯 Summary

**Before:** Anyone could call your API endpoints directly
**After:** API calls require a secret key, and CORS blocks unauthorized domains

This makes your API more secure for a private project, though remember that frontend-based API keys are not truly secure for public-facing applications.

