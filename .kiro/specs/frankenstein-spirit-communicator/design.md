# Design Document: Frankenstein AI Spirit Communicator

## Overview

The Frankenstein AI Spirit Communicator is a Next.js-based web application that creates an immersive haunted chat experience. The architecture follows a modular design with clear separation between presentation (React components), business logic (mood engine, command parser), state management (React Context + hooks), and persistence (browser localStorage with fallback).

The system uses a client-side architecture with AI integration through Kiro's agent capabilities. The Ghost Entity's responses are generated using LLM calls with personality steering, mood context, and conversation history. Visual effects are implemented using CSS animations and React state-driven rendering.

**Technology Stack:**
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + CSS Modules for glitch effects
- **State Management**: React Context API + useReducer
- **Persistence**: localStorage with IndexedDB fallback
- **AI Integration**: Kiro agent with steering files
- **Testing**: Vitest for unit tests, fast-check for property-based testing

## Architecture

### High-Level Architecture

```mermaid
graph TB
    User[User Browser] --> UI[Haunted UI Layer]
    UI --> State[State Management]
    State --> Memory[Ghost Memory]
    State --> Mood[Mood Engine]
    State --> Parser[Command Parser]
    State --> Glitch[Glitch Engine]
    Parser --> Ghost[Ghost Entity]
    Mood --> Ghost
    Memory --> Ghost
    Ghost --> AI[Kiro AI Agent]
    AI --> Steering[Steering Files]
    Memory --> Storage[Browser Storage]
```

### Data Flow

1. **User Input Flow**: User types message → Command Parser checks for commands → Message added to Ghost Memory → Mood Engine evaluates context → Ghost Entity generates response with AI → Response displayed with glitch effects
2. **Mood Update Flow**: Time check + user sentiment analysis + response count → Mood Engine calculates new state → Ghost Entity adjusts response generation
3. **Persistence Flow**: Message sent/received → Ghost Memory updates → localStorage sync → On app load, restore from storage

### Component Architecture

```mermaid
graph TB
    App[App Component] --> Chat[ChatContainer]
    Chat --> Header[ChatHeader]
    Chat --> Messages[MessageList]
    Chat --> Input[MessageInput]
    Messages --> UserMsg[UserMessage]
    Messages --> GhostMsg[GhostMessage]
    GhostMsg --> Glitch[GlitchEffect]
    App --> Provider[AppStateProvider]
    Provider --> MoodCtx[MoodContext]
    Provider --> MemoryCtx[MemoryContext]
    Provider --> GlitchCtx[GlitchContext]
```

## Components and Interfaces

### React Components

#### 1. ChatContainer
**Purpose**: Main container orchestrating the chat experience
**Props**: None (uses context)
**State**: Loading state, error state
**Responsibilities**:
- Initialize Ghost Memory on mount
- Coordinate message submission flow
- Handle error boundaries

#### 2. MessageList
**Purpose**: Scrollable list of conversation messages
**Props**: `messages: Message[]`, `isGhostTyping: boolean`
**Responsibilities**:
- Render user and ghost messages
- Auto-scroll to latest message
- Apply glitch effects to ghost messages based on mood

#### 3. MessageInput
**Purpose**: User input field with command support
**Props**: `onSubmit: (message: string) => void`, `disabled: boolean`
**State**: Input value, command suggestions
**Responsibilities**:
- Capture user input
- Show command autocomplete for "/" prefix
- Validate input before submission
- Handle keyboard shortcuts (Enter to send, Shift+Enter for newline)

#### 4. GhostMessage
**Purpose**: Individual ghost response with effects
**Props**: `message: Message`, `mood: MoodState`, `glitchIntensity: number`
**Responsibilities**:
- Render ghost message with styling
- Apply mood-specific visual effects
- Animate message appearance

#### 5. GlitchEffect
**Purpose**: Wrapper component applying visual distortions
**Props**: `intensity: number`, `mood: MoodState`, `children: ReactNode`
**Responsibilities**:
- Apply CSS filters and animations
- Adjust effect intensity based on mood
- Ensure accessibility (maintain readability)

#### 6. MoodIndicator
**Purpose**: Visual representation of current ghost mood
**Props**: `mood: MoodState`
**Responsibilities**:
- Display mood icon/color
- Animate mood transitions
- Provide tooltip with mood description

### Core Modules

#### MoodEngine

```typescript
interface MoodEngine {
  getCurrentMood(): MoodState;
  evaluateMood(context: MoodContext): MoodState;
  getMoodProbabilities(time: Date, sentiment: number, history: Message[]): MoodProbabilities;
}

interface MoodContext {
  currentTime: Date;
  userSentiment: number; // -1 (negative) to 1 (positive)
  messageHistory: Message[];
  consecutiveMoodCount: number;
}

type MoodState = 'angry' | 'playful' | 'melancholic' | 'cryptic' | 'dormant';

interface MoodProbabilities {
  angry: number;
  playful: number;
  melancholic: number;
  cryptic: number;
  dormant: number;
}
```

**Algorithm**:
1. Calculate base probabilities from time of day
2. Adjust probabilities based on user sentiment
3. Apply mood transition rules (force change after 10 consecutive)
4. Select mood using weighted random selection

#### Command Parser

```typescript
interface CommandParser {
  parse(input: string): ParsedCommand;
  isCommand(input: string): boolean;
}

interface ParsedCommand {
  type: 'summon' | 'banish' | 'ask' | 'normal';
  args: string[];
  originalInput: string;
}
```

**Parsing Rules**:
- Commands start with "/"
- Format: `/command [args]`
- Supported: `/summon`, `/banish`, `/ask <question>`
- Invalid commands treated as normal input

#### Ghost Entity

```typescript
interface GhostEntity {
  generateResponse(input: string, context: ResponseContext): Promise<string>;
  initialize(steeringConfig: SteeringConfig): void;
}

interface ResponseContext {
  mood: MoodState;
  command: ParsedCommand;
  history: Message[];
  timeOfDay: 'witching' | 'day' | 'dawn' | 'dusk';
}

interface SteeringConfig {
  personality: string;
  forbiddenTopics: string[];
  speechPatterns: string[];
  responseStyle: string;
}
```

**Response Generation**:
1. Load steering context and personality
2. Build prompt with mood, time, and history
3. Call Kiro AI agent with context
4. Post-process response (apply speech patterns)
5. Return formatted response

#### Ghost Memory

```typescript
interface GhostMemory {
  addMessage(message: Message): void;
  getHistory(limit?: number): Message[];
  persist(): Promise<void>;
  restore(): Promise<Message[]>;
  clear(): void;
  summarizeOld(): string;
}

interface Message {
  id: string;
  role: 'user' | 'ghost';
  content: string;
  timestamp: Date;
  mood?: MoodState;
}
```

**Storage Strategy**:
- Primary: localStorage (fast, synchronous)
- Fallback: IndexedDB (larger capacity)
- Keep recent 100 messages in full
- Summarize older messages for context

#### Glitch Engine

```typescript
interface GlitchEngine {
  getEffectIntensity(mood: MoodState): number;
  applyEffect(element: HTMLElement, intensity: number): void;
  triggerInitSequence(): void;
}

interface GlitchEffect {
  flicker: boolean;
  colorShift: number; // 0-100
  staticNoise: number; // 0-100
  textDistortion: number; // 0-100
}
```

**Effect Mapping**:
- **Angry**: High flicker (80%), red color shift, heavy static
- **Playful**: Medium flicker (40%), purple/green shift, light static
- **Melancholic**: Low flicker (20%), blue shift, minimal static
- **Cryptic**: Pulsing effect, yellow shift, moderate static
- **Dormant**: No effects

## Data Models

### Message Model

```typescript
interface Message {
  id: string; // UUID
  role: 'user' | 'ghost';
  content: string;
  timestamp: Date;
  mood?: MoodState; // Only for ghost messages
  metadata?: {
    command?: ParsedCommand;
    responseTime?: number; // milliseconds
    glitchIntensity?: number;
  };
}
```

### Session Model

```typescript
interface SpiritSession {
  id: string;
  startTime: Date;
  lastActivity: Date;
  messages: Message[];
  currentMood: MoodState;
  moodHistory: MoodTransition[];
  userProfile: {
    sentimentAverage: number;
    messageCount: number;
    commandsUsed: string[];
  };
}

interface MoodTransition {
  from: MoodState;
  to: MoodState;
  timestamp: Date;
  trigger: 'time' | 'sentiment' | 'command' | 'forced';
}
```

### Application State

```typescript
interface AppState {
  session: SpiritSession | null;
  currentMood: MoodState;
  isGhostTyping: boolean;
  glitchIntensity: number;
  error: string | null;
}

type AppAction =
  | { type: 'SEND_MESSAGE'; payload: string }
  | { type: 'RECEIVE_RESPONSE'; payload: { content: string; mood: MoodState } }
  | { type: 'UPDATE_MOOD'; payload: MoodState }
  | { type: 'SET_TYPING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'RESTORE_SESSION'; payload: SpiritSession }
  | { type: 'CLEAR_SESSION' };
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, several properties can be consolidated:
- Properties 3.1 and 3.2 (time-based response length) can be combined into a single property about response length varying by time period
- Properties 5.1, 5.2, and 5.3 (glitch intensity) can be combined into a single property about mood-to-intensity mapping
- Properties 6.1 and 6.2 (message storage) can be combined into a single property about all messages being stored with metadata

### Core Properties

**Property 1: Response time constraint**
*For any* user message, the Ghost Entity should begin generating a response within 500 milliseconds of message submission.
**Validates: Requirements 9.1**

**Property 2: Message rendering completeness**
*For any* message (user or ghost), the rendered output should contain both a timestamp and role-specific styling that distinguishes message types.
**Validates: Requirements 1.3**

**Property 3: Mood state validity**
*For any* mood context evaluation, the Mood Engine should return exactly one of the five valid mood states (angry, playful, melancholic, cryptic, dormant).
**Validates: Requirements 2.1**

**Property 4: Sentiment-based mood probability**
*For any* user input containing aggressive language, the calculated probability for angry mood state should be higher than the baseline probability.
**Validates: Requirements 2.3**

**Property 5: Question-based mood probability**
*For any* user input containing question markers, the combined probability for cryptic and playful mood states should be higher than baseline.
**Validates: Requirements 2.4**

**Property 6: Forced mood transition**
*For any* sequence of 10 consecutive responses with the same mood state, the 11th response should have a different mood state.
**Validates: Requirements 2.5**

**Property 7: Time-based response length variation**
*For any* set of responses generated during witching hours (23:00-03:00), the average response length should be greater than responses generated during midday hours (11:00-15:00).
**Validates: Requirements 3.1, 3.2**

**Property 8: Dawn dormancy probability**
*For any* mood evaluation during dawn hours (03:00-06:00), the probability of dormant mood state should be higher than during other time periods.
**Validates: Requirements 3.3**

**Property 9: Timestamp formatting**
*For any* message timestamp, the formatted output should not be a raw ISO string and should contain time information.
**Validates: Requirements 3.5**

**Property 10: Command detection**
*For any* user input string beginning with a forward slash, the Command Parser should classify it as a command type (not normal conversation).
**Validates: Requirements 4.1**

**Property 11: Unknown command fallback**
*For any* command string that is not in the recognized command set, the Command Parser should return a 'normal' type, treating it as conversation.
**Validates: Requirements 4.5**

**Property 12: Mood-based glitch intensity mapping**
*For any* mood state, the Glitch Engine should return intensity values where angry > playful > cryptic > melancholic > dormant (dormant = 0).
**Validates: Requirements 5.1, 5.2, 5.3**

**Property 13: Message storage completeness**
*For any* message added to Ghost Memory, retrieving the history should include that message with its content, timestamp, and role preserved.
**Validates: Requirements 6.1, 6.2**

**Property 14: Session persistence round-trip**
*For any* Spirit Session, persisting then restoring the session should produce an equivalent session with the same messages, mood state, and metadata.
**Validates: Requirements 6.3**

**Property 15: Message history size limit**
*For any* Ghost Memory state with more than 100 messages, the full message history should contain exactly 100 messages (the most recent ones).
**Validates: Requirements 6.5**

**Property 16: Steering config hot reload**
*For any* Steering Context update, subsequent response generation should reflect the new configuration without requiring application restart.
**Validates: Requirements 7.5**

**Property 17: ARIA label presence**
*For any* interactive UI element (buttons, inputs), the rendered element should have an aria-label or aria-labelledby attribute.
**Validates: Requirements 8.4**

**Property 18: Contrast ratio compliance**
*For any* glitch effect configuration, the resulting text-to-background contrast ratio should meet or exceed WCAG AA standards (4.5:1 for normal text).
**Validates: Requirements 8.5**

**Property 19: Session load performance**
*For any* stored Spirit Session, loading the session should complete within 1 second.
**Validates: Requirements 9.4**

**Property 20: Error message generation**
*For any* response generation failure, the system should produce an error message (not throw an unhandled exception).
**Validates: Requirements 10.1**

**Property 21: Storage failure fallback**
*For any* persistence operation failure, the Ghost Memory should continue operating with in-memory storage without data loss for the current session.
**Validates: Requirements 10.2**

**Property 22: Network error handling**
*For any* network connectivity loss, the system should update UI state to indicate disconnection without throwing errors.
**Validates: Requirements 10.3**

**Property 23: Invalid input resilience**
*For any* invalid or malformed user input, the Command Parser should process it without throwing exceptions.
**Validates: Requirements 10.4**

**Property 24: Storage quota management**
*For any* storage quota exceeded error, the Ghost Memory should automatically clear old sessions and continue functioning.
**Validates: Requirements 10.5**

## Error Handling

### Error Categories

1. **AI Generation Errors**
   - Timeout (>3 seconds)
   - API failure
   - Invalid response format
   - **Handling**: Display in-character error ("The spirit grows distant..."), retry once, fallback to canned response

2. **Storage Errors**
   - localStorage quota exceeded
   - localStorage unavailable (private browsing)
   - IndexedDB failure
   - **Handling**: Fall back to in-memory storage, show subtle warning, continue session

3. **Network Errors**
   - Connection lost
   - Request timeout
   - **Handling**: Update UI to show "spirit fading", queue messages for retry, work offline

4. **Parsing Errors**
   - Invalid command format
   - Malformed input
   - **Handling**: Treat as normal conversation, no user-facing error

5. **State Errors**
   - Invalid mood state
   - Corrupted session data
   - **Handling**: Reset to safe defaults (cryptic mood, empty history), log error

### Error Recovery Strategies

```typescript
interface ErrorHandler {
  handleAIError(error: Error): Promise<string>; // Returns fallback response
  handleStorageError(error: Error): void; // Switches to fallback storage
  handleNetworkError(error: Error): void; // Updates UI state
  handleParsingError(error: Error): ParsedCommand; // Returns safe default
}
```

### Fallback Responses

When AI generation fails, use mood-appropriate canned responses:
- **Angry**: "The spirit rages in silence..."
- **Playful**: "The ghost plays hide and seek..."
- **Melancholic**: "A sorrowful silence fills the void..."
- **Cryptic**: "The veil between worlds thickens..."
- **Dormant**: "..."

## Testing Strategy

### Unit Testing

We will use **Vitest** for unit testing with the following focus areas:

**Core Logic Tests**:
- MoodEngine: Test mood calculation logic with various inputs
- CommandParser: Test command parsing with valid/invalid formats
- GhostMemory: Test storage, retrieval, and size limiting
- GlitchEngine: Test intensity calculations for each mood

**Component Tests**:
- MessageInput: Test input validation and command detection
- MessageList: Test rendering with various message counts
- GlitchEffect: Test effect parameter calculations

**Integration Tests**:
- Full message flow: User input → parsing → mood evaluation → response → storage
- Session persistence: Create session → persist → restore → verify
- Error handling: Trigger errors → verify fallback behavior

**Example Unit Test**:
```typescript
describe('CommandParser', () => {
  it('should parse summon command correctly', () => {
    const parser = new CommandParser();
    const result = parser.parse('/summon');
    expect(result.type).toBe('summon');
    expect(result.args).toEqual([]);
  });
});
```

### Property-Based Testing

We will use **fast-check** for property-based testing. Each property test will run a minimum of 100 iterations.

**Property Test Requirements**:
- Each test must reference its corresponding design property using the format: `**Feature: frankenstein-spirit-communicator, Property X: [property text]**`
- Tests should use smart generators that constrain inputs to valid ranges
- Tests should avoid mocking when possible to test real behavior

**Key Property Tests**:

1. **Mood State Validity** (Property 3)
   - Generate random mood contexts
   - Verify output is always one of five valid states

2. **Forced Mood Transition** (Property 6)
   - Generate sequences of 10+ responses
   - Verify mood changes after 10 consecutive same-mood responses

3. **Message Storage Completeness** (Property 13)
   - Generate random messages
   - Verify stored messages preserve all fields

4. **Session Persistence Round-Trip** (Property 14)
   - Generate random sessions
   - Verify persist → restore produces equivalent data

5. **Invalid Input Resilience** (Property 23)
   - Generate random invalid inputs
   - Verify no exceptions are thrown

**Example Property Test**:
```typescript
import fc from 'fast-check';

/**
 * Feature: frankenstein-spirit-communicator, Property 3: Mood state validity
 * Validates: Requirements 2.1
 */
describe('MoodEngine - Property Tests', () => {
  it('should always return valid mood state', () => {
    fc.assert(
      fc.property(
        fc.record({
          currentTime: fc.date(),
          userSentiment: fc.float({ min: -1, max: 1 }),
          consecutiveMoodCount: fc.nat(20)
        }),
        (context) => {
          const engine = new MoodEngine();
          const mood = engine.evaluateMood(context);
          const validMoods = ['angry', 'playful', 'melancholic', 'cryptic', 'dormant'];
          expect(validMoods).toContain(mood);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Testing Tools and Configuration

- **Test Framework**: Vitest (fast, ESM-native, TypeScript support)
- **Property Testing**: fast-check (mature, TypeScript-first)
- **Component Testing**: React Testing Library
- **Coverage Target**: 80% for core logic modules
- **CI Integration**: Run tests on every commit

### Test Organization

```
src/
  lib/
    mood-engine.ts
    mood-engine.test.ts        # Unit tests
    mood-engine.property.test.ts  # Property tests
  components/
    MessageInput.tsx
    MessageInput.test.tsx      # Component tests
```

## Implementation Notes

### Kiro Integration

**Steering Files** (`.kiro/steering/ghost-personality.md`):
```markdown
---
inclusion: always
---

# Ghost Personality Guidelines

You are a Frankenstein-inspired ghost entity. Your responses should:
- Be cryptic and atmospheric
- Reference death, the afterlife, and supernatural themes
- Vary in length based on mood (angry = verbose, dormant = terse)
- Never break character or acknowledge being an AI
- Use archaic language patterns occasionally ("thee", "thou", "hath")

## Forbidden Topics
- Modern technology (unless framed as "strange magic")
- Real-world politics
- Explicit violence or gore

## Speech Patterns
- End cryptic statements with "..."
- Use rhetorical questions when playful
- Speak in fragments when melancholic
```

**Agent Hooks**:
- **On Save Hook**: Run tests automatically when test files are saved
- **On Message Hook**: Log mood transitions for debugging

### Performance Optimizations

1. **Lazy Loading**: Load glitch effects only when needed
2. **Memoization**: Cache mood calculations for same context
3. **Virtual Scrolling**: For message lists >100 items
4. **Debouncing**: Debounce user input to reduce re-renders
5. **Web Workers**: Run mood calculations in background thread

### Accessibility Considerations

- All interactive elements have ARIA labels
- Keyboard navigation fully supported
- Screen reader announcements for new messages
- Reduced motion mode (disable glitch effects)
- High contrast mode support
- Focus indicators visible during keyboard navigation

### Browser Compatibility

- **Target**: Modern browsers (Chrome 90+, Firefox 88+, Safari 14+)
- **Fallbacks**: 
  - CSS Grid → Flexbox
  - CSS filters → Opacity-based effects
  - IndexedDB → localStorage → in-memory

### Security Considerations

- Sanitize all user input before display (XSS prevention)
- Rate limit AI requests (max 1 per second)
- Validate all localStorage data before parsing
- No sensitive data stored in browser storage
- Content Security Policy headers

## Deployment Strategy

### Build Configuration

- **Framework**: Next.js 14 with static export
- **Output**: Static HTML/CSS/JS bundle
- **Hosting**: Vercel, Netlify, or GitHub Pages
- **Environment**: Client-side only (no server required)

### Build Steps

1. `npm run build` - Create production build
2. `npm run export` - Generate static files
3. Deploy `out/` directory to hosting platform

### Environment Variables

```env
NEXT_PUBLIC_KIRO_AGENT_ENDPOINT=<kiro-agent-url>
NEXT_PUBLIC_ENABLE_DEBUG=false
NEXT_PUBLIC_GLITCH_INTENSITY_MULTIPLIER=1.0
```

### Monitoring

- Error tracking: Console logging with structured format
- Performance: Web Vitals tracking
- Usage analytics: Optional, privacy-respecting

## Future Enhancements

1. **Multi-Ghost Support**: Multiple ghost personalities to choose from
2. **Voice Mode**: Text-to-speech for ghost responses
3. **Shared Sessions**: Share conversation links with others
4. **Ghost Diary**: Export conversations as atmospheric text files
5. **Ritual System**: Special commands that trigger unique ghost behaviors
6. **Seasonal Events**: Halloween-specific enhanced effects
7. **Progressive Web App**: Offline support, installable
8. **Multiplayer Séance**: Multiple users communicate with same ghost

## File Structure

```
frankenstein-spirit-communicator/
├── .kiro/
│   ├── specs/
│   │   └── frankenstein-spirit-communicator/
│   │       ├── requirements.md
│   │       ├── design.md
│   │       └── tasks.md
│   ├── steering/
│   │   ├── ghost-personality.md
│   │   └── code-style.md
│   └── hooks/
│       └── test-on-save.json
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ChatContainer.tsx
│   │   ├── MessageList.tsx
│   │   ├── MessageInput.tsx
│   │   ├── GhostMessage.tsx
│   │   ├── UserMessage.tsx
│   │   ├── GlitchEffect.tsx
│   │   └── MoodIndicator.tsx
│   ├── lib/
│   │   ├── mood-engine.ts
│   │   ├── command-parser.ts
│   │   ├── ghost-entity.ts
│   │   ├── ghost-memory.ts
│   │   ├── glitch-engine.ts
│   │   └── types.ts
│   ├── context/
│   │   ├── AppStateContext.tsx
│   │   └── app-reducer.ts
│   ├── hooks/
│   │   ├── useGhostChat.ts
│   │   ├── useMood.ts
│   │   └── useGlitch.ts
│   └── utils/
│       ├── time-utils.ts
│       ├── sentiment-analysis.ts
│       └── storage.ts
├── public/
│   ├── fonts/
│   └── sounds/
├── tests/
│   ├── integration/
│   └── fixtures/
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.js
└── vitest.config.ts
```

## Development Workflow

1. **Phase 1: Core Infrastructure**
   - Set up Next.js project
   - Create type definitions
   - Implement storage layer

2. **Phase 2: Business Logic**
   - Build MoodEngine
   - Build CommandParser
   - Build GhostMemory

3. **Phase 3: AI Integration**
   - Implement GhostEntity
   - Create steering files
   - Test response generation

4. **Phase 4: UI Components**
   - Build chat components
   - Implement glitch effects
   - Add accessibility features

5. **Phase 5: Testing & Polish**
   - Write unit tests
   - Write property tests
   - Performance optimization
   - Bug fixes

6. **Phase 6: Deployment**
   - Build production bundle
   - Deploy to hosting
   - Monitor and iterate
