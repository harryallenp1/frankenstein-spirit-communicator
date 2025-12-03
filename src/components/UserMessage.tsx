'use client';

import React from 'react';
import { Message } from '../lib/types';
import { formatSimpleGothicTime } from '../utils/time-utils';

interface UserMessageProps {
  message: Message;
}

export function UserMessage({ message }: UserMessageProps) {
  return (
    <div className="flex justify-end mb-6 animate-slide-in-right" role="article" aria-label="User message">
      <div className="max-w-[85%] bg-gray-800/80 backdrop-blur-sm rounded-2xl p-5 shadow-lg border-2 border-gray-700/50 transition-all hover:shadow-xl hover:scale-[1.02] hover:border-gray-600/50">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-gray-400 font-mono">
            {formatSimpleGothicTime(message.timestamp)}
          </span>
          <span className="text-sm text-gray-300 ml-2 font-semibold">You</span>
        </div>
        <p className="text-gray-100 whitespace-pre-wrap break-words text-lg leading-relaxed">
          {message.content}
        </p>
      </div>
    </div>
  );
}
