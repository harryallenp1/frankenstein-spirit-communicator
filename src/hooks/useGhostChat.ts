'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useAppState } from '../context/AppStateContext';
import { GhostMemory } from '../lib/ghost-memory';
import { GhostEntity } from '../lib/ghost-entity';
import { MoodEngine } from '../lib/mood-engine';
import { CommandParser } from '../lib/command-parser';
import { Message } from '../lib/types';
import { analyzeSentiment, containsQuestion } from '../utils/sentiment-analysis';
import { getTimeOfDay } from '../utils/time-utils';
import { scaryAudio } from '../utils/scary-audio';
import { ghostVoice } from '../utils/voice';

export function useGhostChat(voiceEnabled: boolean = true) {
  const { state, dispatch } = useAppState();
  const [messages, setMessages] = useState<Message[]>([]);
  
  const memoryRef = useRef<GhostMemory | null>(null);
  const entityRef = useRef<GhostEntity | null>(null);
  const moodEngineRef = useRef<MoodEngine | null>(null);
  const parserRef = useRef<CommandParser | null>(null);
  const typingNoiseRef = useRef<{ stop: () => void } | null>(null);

  // Initialize on mount
  useEffect(() => {
    if (!memoryRef.current) {
      // Initialize AI
      import('../lib/init-ai').then(({ initializeAI }) => {
        initializeAI();
      });

      memoryRef.current = new GhostMemory();
      entityRef.current = new GhostEntity();
      moodEngineRef.current = new MoodEngine();
      parserRef.current = new CommandParser();

      // Restore previous session
      memoryRef.current.restore().then((restored) => {
        if (restored.length > 0) {
          setMessages(restored);
        }
      });
    }
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || !memoryRef.current || !entityRef.current || !moodEngineRef.current || !parserRef.current) {
      return;
    }

    try {
      // Create user message
      const userMessage: Message = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: content.trim(),
        timestamp: new Date(),
      };

      // Add to memory and state
      memoryRef.current.addMessage(userMessage);
      setMessages((prev) => [...prev, userMessage]);

      // Dispatch typing state
      dispatch({ type: 'SET_TYPING', payload: true });

      // Start continuous scary noise while typing
      if (voiceEnabled) {
        typingNoiseRef.current = scaryAudio.playTypingNoise();
      }

      // Parse command
      const command = parserRef.current.parse(content);

      // Handle special commands
      if (command.type === 'summon') {
        moodEngineRef.current.setMood('cryptic');
        dispatch({ type: 'UPDATE_MOOD', payload: 'cryptic' });
      } else if (command.type === 'banish') {
        moodEngineRef.current.setMood('dormant');
        dispatch({ type: 'UPDATE_MOOD', payload: 'dormant' });
      }

      // Analyze sentiment
      const sentiment = analyzeSentiment(content);
      const hasQuestion = containsQuestion(content);

      // Adjust sentiment for questions
      const adjustedSentiment = hasQuestion ? Math.max(sentiment, 0.3) : sentiment;

      // Evaluate mood
      const history = memoryRef.current.getHistory();
      const ghostMessages = history.filter(m => m.role === 'ghost');
      const lastMood = ghostMessages[ghostMessages.length - 1]?.mood || 'cryptic';
      const consecutiveCount = ghostMessages.reverse().findIndex(m => m.mood !== lastMood);

      const mood = moodEngineRef.current.evaluateMood({
        currentTime: new Date(),
        userSentiment: adjustedSentiment,
        messageHistory: history,
        consecutiveMoodCount: consecutiveCount === -1 ? ghostMessages.length : consecutiveCount,
      });

      // Generate response
      const responseContent = await entityRef.current.generateResponse(content, {
        mood,
        command,
        history,
        timeOfDay: getTimeOfDay(new Date()),
      });

      // Create ghost message
      const ghostMessage: Message = {
        id: `ghost-${Date.now()}`,
        role: 'ghost',
        content: responseContent,
        timestamp: new Date(),
        mood,
      };

      // Add to memory and state
      memoryRef.current.addMessage(ghostMessage);
      setMessages((prev) => [...prev, ghostMessage]);

      // Stop typing noise
      if (typingNoiseRef.current) {
        typingNoiseRef.current.stop();
        typingNoiseRef.current = null;
      }

      // Update app state
      dispatch({
        type: 'RECEIVE_RESPONSE',
        payload: { content: responseContent, mood },
      });

      // Play scary sound effect and voice if audio is enabled
      if (voiceEnabled) {
        scaryAudio.playSoundEffect(mood);
        scaryAudio.setAmbientMood(mood);
        
        // Speak the response with scary voice
        if (ghostVoice.isAvailable()) {
          ghostVoice.speak(responseContent, mood);
        }
      }

      // Persist to storage
      await memoryRef.current.persist();

    } catch (error) {
      console.error('Error sending message:', error);
      
      // Stop typing noise on error
      if (typingNoiseRef.current) {
        typingNoiseRef.current.stop();
        typingNoiseRef.current = null;
      }
      
      dispatch({
        type: 'SET_ERROR',
        payload: 'The spirit grows distant... try again, mortal...',
      });
    }
  }, [dispatch, voiceEnabled]);

  const clearHistory = useCallback(() => {
    if (memoryRef.current) {
      memoryRef.current.clear();
      setMessages([]);
      dispatch({ type: 'CLEAR_SESSION' });
    }
  }, [dispatch]);

  return {
    messages,
    sendMessage,
    clearHistory,
    isTyping: state.isGhostTyping,
    error: state.error,
  };
}
