# Deployment Plan for CertWallet

This guide outlines the steps to deploy the CertWallet application locally and provides recommendations for remote deployment.

## Project Overview
- **Stack**: React, Vite, TypeScript
- **Dependencies**: `@google/genai` (Gemini API)
- **Environment**: Requires `GEMINI_API_KEY`

## 1. Local Deployment

### Prerequisites
Ensure you have Node.js installed.
- Current Node version: `v22.13.1`
- Current npm version: `10.9.2`

### Step 1: Install Dependencies
Run the following command in the project root to install all required packages:
```bash
npm install
```

### Step 2: Configure Environment Variables
The application requires a Google Gemini API key.
1. Open or create the file `.env.local` in the root directory.
2. Add your API key:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```
   *Note: Ensure this file is not committed to version control (it is already in `.gitignore`).*

### Step 3: Run Development Server
Start the local development server:
```bash
npm run dev
```
The app will typically be accessible at `http://localhost:3000` (or another port if 3000 is busy).

### Step 4: Build for Production (Optional)
To test the production build locally:
```bash
npm run build
npm run preview
```

## 2. Remote Deployment Options

Since this is a static Single Page Application (SPA), "Edge" or "Static" hosting providers are recommended over container-based solutions for better performance and lower cost.

### Option A: Netlify (Recommended)
**Why**: Easiest setup for Vite apps, automatic HTTPS, free tier.
1. **Connect Git**: Push your code to GitHub/GitLab/Bitbucket.
2. **New Site**: In Netlify, choose "Import from Git".
3. **Build Settings**:
   - **Build Command**: `npm run build`
   - **Publish Directory**: `dist`
4. **Environment Variables**:
   - Go to **Site Settings > Environment Variables**.
   - Add `GEMINI_API_KEY` with your key.
5. **Deploy**: Click "Deploy Site".

### Option B: Vercel
**Why**: Optimized for frontend frameworks, zero-config for Vite.
1. **Connect Git**: Import repository in Vercel.
2. **Framework Preset**: It will auto-detect "Vite".
3. **Environment Variables**: Add `GEMINI_API_KEY` during the import step.
4. **Deploy**: Click "Deploy".

### Option C: Railway
**Why**: Good if you plan to add a backend server later.
1. **New Project**: Deploy from GitHub repo.
2. **Settings**: Railway might try to detect it as a Node app. For a static Vite app, you might need to configure the start command to serve the `dist` folder (e.g., using `serve` package) or use a Dockerfile.
   - *Note*: This is more complex than Netlify/Vercel for a pure frontend app.

## Security Note
⚠️ **Important**: Since this is a client-side application, the `GEMINI_API_KEY` will be embedded in the browser code.
- **Risk**: Users can inspect the network requests or source code to find your API key.
- **Mitigation**: Restrict your API key in the Google Cloud Console to:
  - **HTTP Referrers**: Only allow requests from your deployed domain (e.g., `https://your-app.netlify.app`) and `localhost`.
  - **API Restrictions**: Only allow access to the Gemini API.
