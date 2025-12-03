# 🚀 Quick Start Guide

## One-Command Setup

### Step 1: Install Ollama (One-Time Setup)

**macOS/Linux:**
```bash
curl https://ollama.ai/install.sh | sh
```

**Or download from:** https://ollama.ai

### Step 2: Start Everything

```bash
npm run start:all
```

This will:
1. ✅ Check if Ollama is installed
2. 🚀 Start Ollama server
3. 📥 Download llama2 model (if needed)
4. 🌐 Start the Next.js app
5. 👻 Open http://localhost:3000

## Manual Setup

If you prefer to run things separately:

### Terminal 1 - Start Ollama:
```bash
npm run start:ollama
# or
ollama serve
```

### Terminal 2 - Start the App:
```bash
npm run dev
```

## First Time Using Ollama?

After installing Ollama, pull a model:

```bash
# Recommended (smaller, faster)
ollama pull llama2

# Or use Mistral (larger, more capable)
ollama pull mistral

# Or use Llama 3 (newest)
ollama pull llama3
```

## Verify Ollama is Running

```bash
curl http://localhost:11434/api/tags
```

Should return a list of installed models.

## Troubleshooting

### "Ollama is not installed"
- Install from https://ollama.ai
- Restart your terminal after installation

### "Connection refused to localhost:11434"
- Run: `ollama serve`
- Or: `npm run start:ollama`

### "No models found"
- Run: `ollama pull llama2`
- Wait for download to complete

### App says "AI Off"
- Click the button and select "🦙 Ollama"
- Click "Use Ollama"
- Make sure Ollama is running

## 🎃 Ready to Haunt!

Once everything is running:
1. Open http://localhost:3000
2. Enable sound (🔊 button)
3. Start chatting with the ghost!
4. Try commands: `/summon`, `/banish`, `/ask what is death?`

The ghost will respond with **real AI** and **scary voice effects**! 👻
