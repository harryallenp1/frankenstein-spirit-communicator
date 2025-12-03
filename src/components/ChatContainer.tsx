'use client';

import React, { useState } from 'react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { MoodIndicator } from './MoodIndicator';
import { HauntedBackground } from './HauntedBackground';
import { ScreenEffects } from './ScreenEffects';
import { Tutorial } from './Tutorial';
import { ApiKeySetup } from './ApiKeySetup';
import { useGhostChat } from '../hooks/useGhostChat';
import { useMood } from '../hooks/useMood';
import { useGlitch } from '../hooks/useGlitch';

export function ChatContainer() {
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const { messages, sendMessage, isTyping, error } = useGhostChat(voiceEnabled);
  const { currentMood } = useMood();
  const { intensity } = useGlitch();

  return (
    <div className="relative flex flex-col h-screen w-screen overflow-hidden">
      {/* Tutorial overlay */}
      <Tutorial />
      
      {/* Haunted animated background */}
      <HauntedBackground />
      
      {/* Screen effects (flicker, shake, etc.) */}
      <ScreenEffects />
      
      {/* Main content */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Header with glitch effect */}
        <div className="border-b border-gray-800/50 p-6 bg-black/40 backdrop-blur-xl">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex-1">
              <h1 
                className="text-4xl font-bold text-gray-100 mb-2 font-serif tracking-wider"
                style={{
                  textShadow: intensity > 50 ? '0 0 10px rgba(255,255,255,0.5)' : 'none',
                  animation: intensity > 70 ? 'flicker-text 0.3s infinite' : 'none',
                }}
              >
                👻 Frankenstein Spirit Communicator
              </h1>
              <p className="text-sm text-gray-400 italic">
                "Commune with the supernatural... if you dare..."
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ApiKeySetup />
              <button
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  voiceEnabled 
                    ? 'bg-purple-600 text-white hover:bg-purple-700' 
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                }`}
                title={voiceEnabled ? 'Sound effects enabled' : 'Sound effects disabled'}
              >
                {voiceEnabled ? '🔊 Sound On' : '🔇 Sound Off'}
              </button>
              <MoodIndicator mood={currentMood} />
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="max-w-6xl mx-auto w-full px-6 mt-4">
            <div className="bg-red-900/30 border-l-4 border-red-500 p-4 backdrop-blur-sm rounded-r-lg">
              <p className="text-red-300 text-sm italic font-serif">{error}</p>
            </div>
          </div>
        )}

        {/* Messages - centered and max width */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full max-w-6xl mx-auto px-6">
            <MessageList messages={messages} isGhostTyping={isTyping} />
          </div>
        </div>

        {/* Input - centered and max width */}
        <div className="max-w-6xl mx-auto w-full px-6">
          <MessageInput onSubmit={sendMessage} disabled={isTyping} />
        </div>
      </div>
    </div>
  );
}
