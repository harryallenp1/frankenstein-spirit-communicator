# 🚀 Deployment Guide

## Push to GitHub

### Step 1: Stage All Files

```bash
cd frankenstein-spirit-communicator
git add .
```

### Step 2: Commit Changes

```bash
git commit -m "🎃 Initial commit: Frankenstein Spirit Communicator for Kiroween 2024

Features:
- 5 dynamic ghost moods (angry, playful, melancholic, cryptic, dormant)
- Time-based behavior (witching hours, daylight weakness)
- Full-screen immersive effects (flicker, shake, fade)
- Scary synthesized audio with Web Audio API
- Special commands (/summon, /banish, /ask)
- Persistent conversation memory
- Responsive design with accessibility support
"
```

### Step 3: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `frankenstein-spirit-communicator`
3. Description: `👻 A terrifying haunted chat interface for Kiroween 2024 - commune with a supernatural ghost entity`
4. Choose Public or Private
5. **DO NOT** initialize with README (we already have one)
6. Click "Create repository"

### Step 4: Add Remote and Push

```bash
# Replace YOUR_USERNAME with your GitHub username
git remote add origin https://github.com/YOUR_USERNAME/frankenstein-spirit-communicator.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Deploy to Vercel (Recommended)

### Option 1: Deploy via Vercel Dashboard

1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Vercel will auto-detect Next.js
4. Click "Deploy"
5. Done! Your app will be live at `https://your-project.vercel.app`

### Option 2: Deploy via CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow the prompts
```

## Deploy to Netlify

```bash
# Build the project
npm run build

# Deploy the 'out' folder to Netlify
# Or connect your GitHub repo at https://app.netlify.com/
```

## Environment Variables

No environment variables needed! The app runs entirely client-side.

## Custom Domain (Optional)

### Vercel
1. Go to your project settings
2. Click "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

### Netlify
1. Go to "Domain settings"
2. Add custom domain
3. Configure DNS

## Post-Deployment Checklist

- [ ] Test on mobile devices
- [ ] Test audio in different browsers
- [ ] Verify daylight flicker effect (change system time)
- [ ] Test all commands (/summon, /banish, /ask)
- [ ] Check accessibility with screen reader
- [ ] Share with friends and scare them! 👻

## Troubleshooting

### Audio Not Working
- Ensure browser supports Web Audio API
- Check if sound is enabled (button in header)
- Try Chrome/Firefox/Safari (latest versions)

### Build Errors
```bash
# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build
```

### Deployment Issues
- Check Node.js version (18+)
- Verify all dependencies are installed
- Check build logs for errors

## 🎃 Happy Deploying!
