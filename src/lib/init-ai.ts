import { aiService } from './ai-service';

// Auto-configure AI provider
export function initializeAI() {
  // Try Ollama first (local, free, no API key needed)
  if (!aiService.hasApiKey()) {
    aiService.setApiKey('', 'ollama');
    console.log('✅ AI enabled with Ollama (local)');
  }
}
