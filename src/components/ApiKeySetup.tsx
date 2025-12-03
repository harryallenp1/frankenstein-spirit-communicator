'use client';

import React, { useState, useEffect } from 'react';
import { aiService } from '../lib/ai-service';

export function ApiKeySetup() {
  const [hasKey, setHasKey] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [provider, setProvider] = useState<'openai' | 'huggingface' | 'ollama'>('ollama');

  useEffect(() => {
    setHasKey(aiService.hasApiKey());
    setProvider(aiService.getProvider());
  }, []);

  const handleSave = () => {
    if (provider === 'ollama' || apiKey.trim()) {
      aiService.setApiKey(apiKey.trim() || '', provider);
      setHasKey(true);
      setShowSetup(false);
      setApiKey('');
    }
  };

  if (hasKey && !showSetup) {
    return (
      <button
        onClick={() => setShowSetup(true)}
        className="px-3 py-1 text-xs bg-green-600/20 text-green-400 rounded-lg border border-green-600/50 hover:bg-green-600/30 transition-all"
        title="AI enabled"
      >
        🤖 AI On
      </button>
    );
  }

  if (!showSetup) {
    return (
      <button
        onClick={() => setShowSetup(true)}
        className="px-3 py-1 text-xs bg-yellow-600/20 text-yellow-400 rounded-lg border border-yellow-600/50 hover:bg-yellow-600/30 transition-all animate-pulse"
        title="Click to enable AI responses"
      >
        ⚠️ AI Off
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 rounded-2xl border-2 border-purple-500/50 p-8 max-w-md w-full mx-4 shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-4">🤖 Enable AI Responses</h2>
        
        <p className="text-gray-300 mb-4 text-sm">
          For truly dynamic, AI-generated ghost responses, choose your AI provider:
        </p>

        {/* Provider Selection */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <button
            onClick={() => setProvider('ollama')}
            className={`px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
              provider === 'ollama'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
            }`}
          >
            🦙 Ollama
          </button>
          <button
            onClick={() => setProvider('huggingface')}
            className={`px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
              provider === 'huggingface'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
            }`}
          >
            🤗 HF
          </button>
          <button
            onClick={() => setProvider('openai')}
            className={`px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
              provider === 'openai'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
            }`}
          >
            OpenAI
          </button>
        </div>

        {provider !== 'ollama' && (
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={provider === 'huggingface' ? 'hf_...' : 'sk-...'}
            className="w-full bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 focus:border-purple-500 focus:outline-none mb-4"
          />
        )}

        {provider === 'ollama' && (
          <div className="mb-4 p-3 bg-green-900/20 border border-green-600/50 rounded-lg">
            <p className="text-green-400 text-sm">
              ✅ Ollama runs locally - no API key needed!
            </p>
            <p className="text-gray-400 text-xs mt-1">
              Make sure Ollama is running: <code className="text-purple-400">ollama serve</code>
            </p>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={provider !== 'ollama' && !apiKey.trim()}
            className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-semibold transition-all"
          >
            {provider === 'ollama' ? 'Use Ollama' : 'Save & Enable AI'}
          </button>
          <button
            onClick={() => setShowSetup(false)}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-all"
          >
            {hasKey ? 'Cancel' : 'Skip'}
          </button>
        </div>

        <p className="text-xs text-gray-500 mt-4">
          {provider === 'ollama' ? (
            <>
              Install Ollama from{' '}
              <a
                href="https://ollama.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-400 hover:text-purple-300 underline"
              >
                ollama.ai
              </a>
              {' '}then run: <code className="text-purple-400">ollama pull llama2</code>
            </>
          ) : provider === 'huggingface' ? (
            <>
              Get your API key from{' '}
              <a
                href="https://huggingface.co/settings/tokens"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-400 hover:text-purple-300 underline"
              >
                Hugging Face
              </a>
              {' '}(FREE!). Uses Mistral-7B model.
            </>
          ) : (
            <>
              Get your API key from{' '}
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-400 hover:text-purple-300 underline"
              >
                OpenAI
              </a>
              . Uses GPT-3.5-turbo.
            </>
          )}
        </p>

        {!hasKey && (
          <p className="text-xs text-yellow-400 mt-2">
            ⚠️ Without an API key, the ghost will use pre-written responses.
          </p>
        )}
      </div>
    </div>
  );
}
