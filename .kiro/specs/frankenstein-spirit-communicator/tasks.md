# Implementation Plan

- [-] 1. Project setup and configuration
  - Initialize Next.js 14 project with TypeScript and App Router
  - Configure Tailwind CSS for styling
  - Set up Vitest and fast-check for testing
  - Create base directory structure (components, lib, context, hooks, utils)
  - Configure TypeScript strict mode and path aliases
  - _Requirements: All (foundation)_

- [ ] 2. Define core type definitions and interfaces
  - Create types.ts with Message, MoodState, SpiritSession, ParsedCommand interfaces
  - Define MoodContext, ResponseContext, and AppState types
  - Define GlitchEffect and MoodProbabilities types
  - Export all types from central location
  - _Requirements: 1.1, 2.1, 4.1, 6.1_

- [ ] 3. Implement storage utilities
  - Create storage.ts with localStorage wrapper functions
  - Implement IndexedDB fallback for larger data
  - Add error handling for storage quota exceeded
  - Add storage availability detection (private browsing)
  - _Requirements: 6.3, 10.2, 10.5_

- [ ]* 3.1 Write property test for storage utilities
  - **Property 21: Storage failure fallback**
  - **Validates: Requirements 10.2**

- [ ]* 3.2 Write property test for storage quota management
  - **Property 24: Storage quota management**
  - **Validates: Requirements 10.5**

- [ ] 4. Build Command Parser module
  - Create command-parser.ts with CommandParser class
  - Implement parse() method to detect and parse commands
  - Implement isCommand() method for slash detection
  - Handle /summon, /banish, /ask commands
  - Return 'normal' type for unrecognized commands
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ]* 4.1 Write property test for command detection
  - **Property 10: Command detection**
  - **Validates: Requirements 4.1**

- [ ]* 4.2 Write property test for unknown command fallback
  - **Property 11: Unknown command fallback**
  - **Validates: Requirements 4.5**

- [ ]* 4.3 Write property test for invalid input resilience
  - **Property 23: Invalid input resilience**
  - **Validates: Requirements 10.4**

- [ ] 5. Build Mood Engine module
  - Create mood-engine.ts with MoodEngine class
  - Implement time-based probability calculation (witching hours, midday, dawn)
  - Implement sentiment-based probability adjustments
  - Implement forced mood transition after 10 consecutive same-mood responses
  - Implement evaluateMood() with weighted random selection
  - _Requirements: 2.1, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3_

- [ ]* 5.1 Write property test for mood state validity
  - **Property 3: Mood state validity**
  - **Validates: Requirements 2.1**

- [ ]* 5.2 Write property test for sentiment-based mood probability
  - **Property 4: Sentiment-based mood probability**
  - **Validates: Requirements 2.3**

- [ ]* 5.3 Write property test for question-based mood probability
  - **Property 5: Question-based mood probability**
  - **Validates: Requirements 2.4**

- [ ]* 5.4 Write property test for forced mood transition
  - **Property 6: Forced mood transition**
  - **Validates: Requirements 2.5**

- [ ]* 5.5 Write property test for dawn dormancy probability
  - **Property 8: Dawn dormancy probability**
  - **Validates: Requirements 3.3**

- [ ] 6. Build Glitch Engine module
  - Create glitch-engine.ts with GlitchEngine class
  - Implement getEffectIntensity() with mood-to-intensity mapping
  - Ensure intensity ordering: angry > playful > cryptic > melancholic > dormant (0)
  - Implement contrast ratio validation for accessibility
  - Create CSS-in-JS or Tailwind classes for glitch effects
  - _Requirements: 5.1, 5.2, 5.3, 8.5_

- [ ]* 6.1 Write property test for mood-based glitch intensity mapping
  - **Property 12: Mood-based glitch intensity mapping**
  - **Validates: Requirements 5.1, 5.2, 5.3**

- [ ]* 6.2 Write property test for contrast ratio compliance
  - **Property 18: Contrast ratio compliance**
  - **Validates: Requirements 8.5**

- [ ] 7. Build Ghost Memory module
  - Create ghost-memory.ts with GhostMemory class
  - Implement addMessage() to store messages with timestamps and metadata
  - Implement getHistory() with optional limit parameter
  - Implement persist() to save to storage
  - Implement restore() to load from storage
  - Implement size limiting (keep most recent 100 messages)
  - _Requirements: 6.1, 6.2, 6.3, 6.5_

- [ ]* 7.1 Write property test for message storage completeness
  - **Property 13: Message storage completeness**
  - **Validates: Requirements 6.1, 6.2**

- [ ]* 7.2 Write property test for session persistence round-trip
  - **Property 14: Session persistence round-trip**
  - **Validates: Requirements 6.3**

- [ ]* 7.3 Write property test for message history size limit
  - **Property 15: Message history size limit**
  - **Validates: Requirements 6.5**

- [ ]* 7.4 Write property test for session load performance
  - **Property 19: Session load performance**
  - **Validates: Requirements 9.4**

- [ ] 8. Create utility modules
  - Create time-utils.ts with time period detection (witching, day, dawn, dusk)
  - Create sentiment-analysis.ts with basic sentiment scoring
  - Implement timestamp formatting for gothic/atmospheric style
  - Add helper functions for date/time calculations
  - _Requirements: 3.1, 3.2, 3.3, 3.5_

- [ ]* 8.1 Write property test for timestamp formatting
  - **Property 9: Timestamp formatting**
  - **Validates: Requirements 3.5**

- [ ] 9. Create Kiro steering files
  - Create .kiro/steering/ghost-personality.md with personality guidelines
  - Define ghost character traits (cryptic, atmospheric, Frankenstein-inspired)
  - Define forbidden topics and speech patterns
  - Add archaic language patterns and supernatural themes
  - Set inclusion to "always"
  - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [ ] 10. Build Ghost Entity module
  - Create ghost-entity.ts with GhostEntity class
  - Implement initialize() to load steering configuration
  - Implement generateResponse() with mood, command, and history context
  - Build prompt construction with time-of-day awareness
  - Implement response length variation based on time (longer at night)
  - Add error handling with fallback responses
  - _Requirements: 1.2, 2.2, 3.1, 3.2, 7.1, 7.5, 10.1_

- [ ]* 10.1 Write property test for response time constraint
  - **Property 1: Response time constraint**
  - **Validates: Requirements 9.1**

- [ ]* 10.2 Write property test for time-based response length variation
  - **Property 7: Time-based response length variation**
  - **Validates: Requirements 3.1, 3.2**

- [ ]* 10.3 Write property test for error message generation
  - **Property 20: Error message generation**
  - **Validates: Requirements 10.1**

- [ ]* 10.4 Write property test for steering config hot reload
  - **Property 16: Steering config hot reload**
  - **Validates: Requirements 7.5**

- [ ] 11. Checkpoint - Ensure all core logic tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 12. Create application state management
  - Create app-reducer.ts with AppState and AppAction types
  - Implement reducer for SEND_MESSAGE, RECEIVE_RESPONSE, UPDATE_MOOD actions
  - Implement reducer for SET_TYPING, SET_ERROR, RESTORE_SESSION actions
  - Create AppStateContext.tsx with Context Provider
  - Implement useReducer hook with initial state
  - _Requirements: 1.1, 2.1, 6.3_

- [ ] 13. Build custom React hooks
  - Create useGhostChat.ts hook for message sending and receiving
  - Create useMood.ts hook for mood state management
  - Create useGlitch.ts hook for glitch effect state
  - Integrate with AppStateContext
  - Add error handling and loading states
  - _Requirements: 1.2, 2.1, 5.1_

- [ ] 14. Build GlitchEffect component
  - Create GlitchEffect.tsx wrapper component
  - Accept intensity and mood props
  - Apply CSS filters and animations based on intensity
  - Implement mood-specific visual effects (flicker, color shift, static)
  - Ensure text readability is maintained
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ] 15. Build message display components
  - Create UserMessage.tsx component with user styling
  - Create GhostMessage.tsx component with ghost styling and glitch effects
  - Add timestamp display with gothic formatting
  - Ensure visual distinction between user and ghost messages
  - Add ARIA labels for accessibility
  - _Requirements: 1.3, 3.5, 8.4_

- [ ]* 15.1 Write property test for message rendering completeness
  - **Property 2: Message rendering completeness**
  - **Validates: Requirements 1.3**

- [ ]* 15.2 Write property test for ARIA label presence
  - **Property 17: ARIA label presence**
  - **Validates: Requirements 8.4**

- [ ] 16. Build MessageList component
  - Create MessageList.tsx with scrollable container
  - Render UserMessage and GhostMessage components
  - Implement auto-scroll to latest message
  - Add "ghost is typing" indicator
  - Handle empty state (no messages yet)
  - _Requirements: 1.1, 1.4_

- [ ] 17. Build MessageInput component
  - Create MessageInput.tsx with textarea and submit button
  - Implement command autocomplete for "/" prefix
  - Add input validation (prevent empty messages)
  - Handle Enter key for submission, Shift+Enter for newline
  - Add keyboard navigation support
  - Disable input while ghost is typing
  - _Requirements: 1.1, 4.1, 8.3_

- [ ] 18. Build MoodIndicator component
  - Create MoodIndicator.tsx to display current mood
  - Show mood-specific icon and color
  - Add tooltip with mood description
  - Animate mood transitions
  - _Requirements: 1.5, 2.1_

- [ ] 19. Build ChatContainer component
  - Create ChatContainer.tsx as main orchestrator
  - Integrate MessageList, MessageInput, and MoodIndicator
  - Implement message submission flow (parse → mood → generate → store)
  - Handle loading and error states
  - Initialize Ghost Memory on mount
  - Restore previous session on load
  - _Requirements: 1.1, 1.2, 6.3_

- [ ] 20. Build main page and layout
  - Create app/page.tsx with ChatContainer
  - Create app/layout.tsx with AppStateProvider
  - Add global styles in globals.css (dark theme, gothic fonts)
  - Implement responsive layout (mobile and desktop)
  - Add meta tags for SEO and social sharing
  - _Requirements: 1.1, 8.1, 8.2_

- [ ] 21. Implement error handling UI
  - Add error boundary component
  - Display in-character error messages for AI failures
  - Show subtle warnings for storage failures
  - Display "spirit fading" indicator for network errors
  - Ensure all errors maintain supernatural theme
  - _Requirements: 10.1, 10.2, 10.3_

- [ ]* 21.1 Write property test for network error handling
  - **Property 22: Network error handling**
  - **Validates: Requirements 10.3**

- [ ] 22. Add accessibility features
  - Ensure all interactive elements have ARIA labels
  - Implement keyboard navigation (tab order, focus indicators)
  - Add screen reader announcements for new messages
  - Test with keyboard-only navigation
  - Add reduced motion mode (disable glitch effects)
  - _Requirements: 8.3, 8.4, 8.5_

- [ ] 23. Implement responsive design
  - Add mobile-specific styles (smaller text, compact layout)
  - Add desktop-specific styles (wider chat area, side panels)
  - Test on various screen sizes (320px to 1920px)
  - Ensure touch targets are at least 44x44px on mobile
  - _Requirements: 8.1, 8.2_

- [ ] 24. Add visual polish and theming
  - Implement dark gothic theme with CSS variables
  - Add custom fonts (gothic/horror style)
  - Create glitch effect CSS animations
  - Add subtle background effects (fog, particles)
  - Implement initialization effect sequence
  - _Requirements: 5.5_

- [ ] 25. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ]* 26. Write integration tests
  - Test full message flow (user input → ghost response → storage)
  - Test session persistence (create → persist → restore)
  - Test command handling (/summon, /banish, /ask)
  - Test error recovery scenarios
  - _Requirements: All_

- [ ] 27. Performance optimization
  - Implement lazy loading for glitch effects
  - Add memoization for mood calculations
  - Optimize re-renders with React.memo
  - Add debouncing for user input
  - Test performance with 100+ messages
  - _Requirements: 9.1, 9.2, 9.3_

- [ ] 28. Configure build and deployment
  - Configure Next.js for static export
  - Set up environment variables
  - Create production build script
  - Test production build locally
  - Add deployment instructions to README
  - _Requirements: All (deployment)_

- [ ] 29. Create documentation
  - Write README.md with project overview and setup instructions
  - Document command system for users
  - Add developer documentation for extending the system
  - Document Kiro steering file format
  - Create troubleshooting guide
  - _Requirements: All (documentation)_

- [ ] 30. Final testing and bug fixes
  - Test all features end-to-end
  - Test on multiple browsers (Chrome, Firefox, Safari)
  - Test on mobile devices
  - Fix any discovered bugs
  - Verify all acceptance criteria are met
  - _Requirements: All_

- [ ] 31. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
