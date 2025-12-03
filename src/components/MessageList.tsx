'use client';

import React, { useEffect, useRef } from 'react';
import { Message } from '../lib/types';
import { UserMessage } from './UserMessage';
import { GhostMessage } from './GhostMessage';

interface MessageListProps {
  messages: Message[];
  isGhostTyping: boolean;
}

export function MessageList({ messages, isGhostTyping }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGhostTyping]);

  if (messages.length === 0 && !isGhostTyping) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <p className="text-gray-500 text-lg mb-2">The spirit awaits...</p>
          <p className="text-gray-600 text-sm">Speak, and the ghost shall answer</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-2">
      {messages.map((message) =>
        message.role === 'user' ? (
          <UserMessage key={message.id} message={message} />
        ) : (
          <GhostMessage key={message.id} message={message} />
        )
      )}
      
      {isGhostTyping && (
        <div className="flex justify-start mb-4">
          <div className="max-w-[80%] bg-black/60 rounded-lg p-4 shadow-2xl border border-gray-800">
            <div className="flex items-center gap-2">
              <span className="text-gray-500 text-sm italic">The spirit speaks...</span>
              <div className="flex gap-1">
                <span className="animate-pulse">.</span>
                <span className="animate-pulse delay-100">.</span>
                <span className="animate-pulse delay-200">.</span>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div ref={messagesEndRef} />
    </div>
  );
}
