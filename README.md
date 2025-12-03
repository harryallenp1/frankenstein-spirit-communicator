# 👻 Frankenstein AI Spirit Communicator

A **truly terrifying** haunted chat interface where you commune with a supernatural ghost entity. Built for the Kiroween 2024 hackathon with full-screen immersive effects and scary synthesized audio.

![Frankenstein Spirit Communicator](https://img.shields.io/badge/Kiroween-2024-purple?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)

## 🎃 Features

### 👻 Dynamic Ghost Personality
- **5 Mood States**: Angry, Playful, Melancholic, Cryptic, and Dormant
- **Contextual Responses**: Ghost reacts to your emotions and questions
- **Mood Transitions**: Forced changes after 10 consecutive responses
- **Personality Steering**: Configurable through Kiro steering files

### 🌙 Time-Based Behavior
- **Witching Hours** (11 PM - 3 AM): Maximum activity, longer responses
- **Midday** (11 AM - 3 PM): Weakened by light, shorter cryptic responses
- **Dawn** (3 AM - 6 AM): Fading presence, increased dormancy
- **Full-Screen Flicker**: Entire screen flickers during daylight hours!

### 🎬 Immersive Visual Effects
- **Animated Background**: Mood-reactive gradients with floating particles
- **Screen Shake**: When the ghost is angry, everything trembles
- **Glitch Effects**: Mood-based visual distortions
- **Fade to Black**: Screen darkens when spirit is dormant
- **Static Noise**: TV-like interference during daylight

### 🔊 Terrifying Audio System
- **Synthesized Sound Effects**: Real-time Web Audio API generation
  - Angry: Distorted demonic scream
  - Playful: Eerie whispers
  - Melancholic: Sorrowful moans
  - Cryptic: Mysterious chimes
  - Dormant: Fading echoes
- **Ambient Background**: Constant low rumbling that adapts to mood
- **No Pre-recorded Files**: Pure algorithmic horror!

### 💬 Special Commands
- `/summon` - Call forth the spirit from the shadows
- `/banish` - Send the spirit back to rest
- `/ask [question]` - Ask the spirit a direct question

### 💾 Persistent Memory
- Conversations saved across sessions
- Ghost remembers previous interactions
- Session restoration on return

### ♿ Accessibility
- Full keyboard navigation
- ARIA labels for screen readers
- Responsive design (mobile & desktop)
- Contrast-compliant text

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Modern browser with Web Audio API support

### Installation

```bash
# Clone the repository
git clone https://github.com/harryallenp1/frankenstein-spirit-communicator.git
cd frankenstein-spirit-communicator

# Install dependencies
npm install

# Install Ollama (for AI responses)
curl https://ollama.ai/install.sh | sh
# Or download from https://ollama.ai

# Pull AI model
ollama pull llama2

# Start everything (Ollama + App)
npm run start:all

# Or run separately:
# Terminal 1: ollama serve
# Terminal 2: npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start communicating with the spirit.

### 🎮 Quick Start Guide

1. **Enable Sound**: Click the "🔊 Sound On" button in the header
2. **Say Hello**: Type a greeting and press Enter
3. **Try Commands**: Use `/summon`, `/banish`, or `/ask what is death?`
4. **Experience Different Moods**: Make the ghost angry, sad, or playful
5. **Test Time Effects**: Change your system time to noon to see daylight flicker!

## Commands

- `/summon` - Call forth the spirit from the shadows
- `/banish` - Send the spirit back to rest
- `/ask [question]` - Ask the spirit a direct question

## Project Structure

```
frankenstein-spirit-communicator/
├── .kiro/
│   ├── specs/              # Requirements, design, and tasks
│   └── steering/           # Ghost personality configuration
├── app/                    # Next.js app directory
│   ├── page.tsx           # Main page
│   ├── layout.tsx         # Root layout with state provider
│   └── globals.css        # Global styles and animations
├── src/
│   ├── components/        # React components
│   ├── lib/              # Core logic modules
│   │   ├── command-parser.ts
│   │   ├── mood-engine.ts
│   │   ├── glitch-engine.ts
│   │   ├── ghost-memory.ts
│   │   └── ghost-entity.ts
│   ├── context/          # State management
│   ├── hooks/            # Custom React hooks
│   └── utils/            # Utility functions
└── tests/                # Test files
```

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State**: React Context + useReducer
- **Storage**: localStorage with IndexedDB fallback
- **Testing**: Vitest + fast-check

## How It Works

1. **User Input**: Messages are parsed for commands and sentiment
2. **Mood Evaluation**: The Mood Engine calculates the ghost's emotional state based on:
   - Time of day (witching hours, dawn, midday)
   - User sentiment (aggressive, curious, neutral)
   - Conversation history
3. **Response Generation**: The Ghost Entity generates contextual responses
4. **Visual Effects**: Glitch Engine applies mood-appropriate distortions
5. **Persistence**: Ghost Memory saves conversations to browser storage

## Development

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:ui

# Run tests once
npm run test:run
```

### Modifying Ghost Personality

Edit `.kiro/steering/ghost-personality.md` to customize:
- Speech patterns
- Forbidden topics
- Mood-specific behaviors
- Response length guidelines

Changes are applied immediately without restart.

## Deployment

The app can be deployed as a static site:

```bash
npm run build
```

Deploy the `out/` directory to:
- Vercel
- Netlify
- GitHub Pages
- Any static hosting service

## 🎨 Screenshots

*Coming soon - the terror must be experienced live!*

## 🏗️ Built With

- [Next.js 14](https://nextjs.org/) - React framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Tailwind CSS v4](https://tailwindcss.com/) - Styling
- [Vitest](https://vitest.dev/) - Testing
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) - Scary sounds
- [Kiro](https://kiro.ai/) - AI-powered development

## 🤝 Contributing

This is a hackathon project, but contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests
- Add more terrifying sound effects

## 📝 License

MIT License - feel free to use this for your own haunted projects!

## 👻 Credits

Built with ❤️ and 😱 for the **Kiroween 2024 Hackathon**

Special thanks to:
- The Kiro team for the amazing AI development platform
- Mary Shelley for the Frankenstein inspiration
- All the ghosts who contributed their voices (metaphorically)

## 🎃 Happy Haunting!

*"Beware; for I am fearless, and therefore powerful."* - Mary Shelley, Frankenstein
