'use client';

import React, { useState, KeyboardEvent } from 'react';

interface MessageInputProps {
  onSubmit: (message: string) => void;
  disabled: boolean;
}

export function MessageInput({ onSubmit, disabled }: MessageInputProps) {
  const [input, setInput] = useState('');
  const [showCommands, setShowCommands] = useState(false);

  const commands = [
    { name: '/summon', description: 'Call forth the spirit' },
    { name: '/banish', description: 'Send the spirit away' },
    { name: '/ask', description: 'Ask a direct question' },
  ];

  const handleSubmit = () => {
    if (input.trim() && !disabled) {
      onSubmit(input);
      setInput('');
      setShowCommands(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    setShowCommands(value.startsWith('/') && value.length > 0);
  };

  const selectCommand = (command: string) => {
    setInput(command + ' ');
    setShowCommands(false);
  };

  return (
    <div className="border-t border-gray-800/50 p-6 bg-black/40 backdrop-blur-xl">
      {showCommands && (
        <div className="mb-3 bg-gray-900/90 backdrop-blur-sm rounded-xl p-3 border border-purple-700/50 shadow-lg">
          <p className="text-xs text-purple-400 mb-2 font-semibold">✨ Available Commands:</p>
          {commands.map((cmd) => (
            <button
              key={cmd.name}
              onClick={() => selectCommand(cmd.name)}
              className="block w-full text-left px-3 py-2 hover:bg-purple-900/30 rounded-lg text-sm text-gray-300 transition-colors"
            >
              <span className="text-purple-400 font-mono font-bold">{cmd.name}</span>
              <span className="text-gray-400 ml-2">- {cmd.description}</span>
            </button>
          ))}
        </div>
      )}
      
      <div className="flex gap-3">
        <textarea
          value={input}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={disabled ? "The spirit is speaking..." : "Speak to the spirit... (or type / for commands)"}
          className="flex-1 bg-gray-900/80 backdrop-blur-sm text-gray-100 rounded-xl p-4 border-2 border-gray-700/50 focus:border-purple-500 focus:outline-none resize-none text-lg placeholder:text-gray-600 placeholder:italic"
          rows={2}
          aria-label="Message input"
        />
        <button
          onClick={handleSubmit}
          disabled={disabled || !input.trim()}
          className="px-8 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-xl font-bold text-lg transition-all hover:shadow-lg hover:shadow-purple-500/50 disabled:shadow-none"
          aria-label="Send message"
        >
          Send
        </button>
      </div>
      
      <p className="text-xs text-gray-500 mt-2 italic">
        Press Enter to send • Shift+Enter for new line • Type / for commands
      </p>
    </div>
  );
}
