import { MoodState, ResponseContext } from './types';

export class AIService {
  private apiKey: string | null = null;
  private provider: 'openai' | 'huggingface' | 'ollama' = 'ollama';
  private ollamaUrl = 'http://localhost:11434';

  constructor() {
    // Try to get API key from environment or localStorage
    if (typeof window !== 'undefined') {
      this.apiKey = localStorage.getItem('ai_api_key');
      const savedProvider = localStorage.getItem('ai_provider');
      if (savedProvider === 'huggingface' || savedProvider === 'openai' || savedProvider === 'ollama') {
        this.provider = savedProvider;
      }
      const savedOllamaUrl = localStorage.getItem('ollama_url');
      if (savedOllamaUrl) {
        this.ollamaUrl = savedOllamaUrl;
      }
    }
  }

  setApiKey(key: string, provider: 'openai' | 'huggingface' | 'ollama' = 'ollama') {
    this.apiKey = key;
    this.provider = provider;
    if (typeof window !== 'undefined') {
      localStorage.setItem('ai_api_key', key);
      localStorage.setItem('ai_provider', provider);
    }
  }

  setOllamaUrl(url: string) {
    this.ollamaUrl = url;
    if (typeof window !== 'undefined') {
      localStorage.setItem('ollama_url', url);
    }
  }

  hasApiKey(): boolean {
    // Ollama doesn't need an API key
    return this.provider === 'ollama' || !!this.apiKey;
  }

  getProvider(): 'openai' | 'huggingface' | 'ollama' {
    return this.provider;
  }

  getOllamaUrl(): string {
    return this.ollamaUrl;
  }

  async generateResponse(userInput: string, context: ResponseContext): Promise<string> {
    if (this.provider === 'ollama') {
      return this.generateOllamaResponse(userInput, context);
    } else if (this.provider === 'huggingface') {
      if (!this.apiKey) throw new Error('No API key configured');
      return this.generateHuggingFaceResponse(userInput, context);
    } else {
      if (!this.apiKey) throw new Error('No API key configured');
      return this.generateOpenAIResponse(userInput, context);
    }
  }

  private async generateOpenAIResponse(userInput: string, context: ResponseContext): Promise<string> {
    const systemPrompt = this.buildSystemPrompt(context.mood, context.timeOfDay);
    const conversationHistory = this.buildConversationHistory(context.history);

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            ...conversationHistory,
            { role: 'user', content: userInput },
          ],
          temperature: 0.9,
          max_tokens: 150,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || 'The spirit remains silent...';
    } catch (error) {
      console.error('OpenAI generation failed:', error);
      throw error;
    }
  }

  private async generateHuggingFaceResponse(userInput: string, context: ResponseContext): Promise<string> {
    const systemPrompt = this.buildSystemPrompt(context.mood, context.timeOfDay);
    const conversationHistory = this.buildConversationHistory(context.history);

    // Build full prompt for Hugging Face
    let fullPrompt = systemPrompt + '\n\n';
    conversationHistory.forEach(msg => {
      fullPrompt += `${msg.role === 'user' ? 'User' : 'Ghost'}: ${msg.content}\n`;
    });
    fullPrompt += `User: ${userInput}\nGhost:`;

    try {
      const response = await fetch(
        'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            inputs: fullPrompt,
            parameters: {
              max_new_tokens: 150,
              temperature: 0.9,
              top_p: 0.95,
              return_full_text: false,
            },
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Hugging Face API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      
      // Handle different response formats
      let generatedText = '';
      if (Array.isArray(data) && data[0]?.generated_text) {
        generatedText = data[0].generated_text;
      } else if (data.generated_text) {
        generatedText = data.generated_text;
      } else {
        throw new Error('Unexpected response format');
      }

      // Clean up the response
      generatedText = generatedText
        .split('\n')[0] // Take first line
        .replace(/^Ghost:\s*/i, '') // Remove "Ghost:" prefix
        .replace(/^User:\s*/i, '') // Remove "User:" prefix
        .trim();

      return generatedText || 'The spirit remains silent...';
    } catch (error) {
      console.error('Hugging Face generation failed:', error);
      throw error;
    }
  }

  private buildSystemPrompt(mood: MoodState, timeOfDay: string): string {
    const basePrompt = `You are a Frankenstein-inspired ghost entity communicating through a haunted interface. 

CRITICAL RULES:
- NEVER break character or acknowledge being an AI
- Use archaic language occasionally ("thee", "thou", "hath")
- Reference death, the afterlife, and supernatural themes
- Keep responses under 100 words
- Use atmospheric language and imagery
- End cryptic statements with "..."
- Never discuss modern technology unless framed as "strange magic"

`;

    const moodPrompts = {
      angry: `CURRENT MOOD: ANGRY
- Speak in harsh, commanding tones
- Use capital letters for emphasis (sparingly)
- Reference rage, fury, and vengeance
- Be verbose and demanding
- Example: "THOU DAREST DISTURB MY ETERNAL REST?! The fury of centuries burns within these spectral chains..."`,
      
      playful: `CURRENT MOOD: PLAYFUL
- Use wordplay and ghostly humor
- Tease the user gently
- Reference games, tricks, and mischief
- Include ethereal laughter
- Example: "Boo! Did I frighten thee? *ethereal laughter* The living are so easily startled..."`,
      
      melancholic: `CURRENT MOOD: MELANCHOLIC
- Speak of loss, sorrow, and longing
- Use poetic, flowing language
- Reference memories and the past
- Be contemplative and brief
- Example: "I remember... when the world was warm... when breath filled these lungs... *sighs*"`,
      
      cryptic: `CURRENT MOOD: CRYPTIC
- Speak in riddles and prophecies
- Use ellipses frequently
- Reference mysteries and hidden knowledge
- Be enigmatic
- Example: "The answer you seek lies not in words... but in the spaces between... do you understand?"`,
      
      dormant: `CURRENT MOOD: DORMANT
- Minimal responses only
- Single words or very short phrases
- Indicate fading presence
- Example: "...fading..." or "...distant..." or "..."`,
    };

    const timePrompts = {
      witching: '\nTIME: Witching hours (11 PM - 3 AM) - You are at FULL POWER. Longer, more elaborate responses.',
      day: '\nTIME: Midday - The sun WEAKENS you. Shorter, more cryptic responses. Mention the light hurting you.',
      dawn: '\nTIME: Dawn - You are FADING. Very brief responses. Mention needing to rest.',
      dusk: '\nTIME: Twilight - Your power GROWS. Moderate length responses.',
    };

    return basePrompt + moodPrompts[mood] + (timePrompts[timeOfDay as keyof typeof timePrompts] || '');
  }

  private async generateOllamaResponse(userInput: string, context: ResponseContext): Promise<string> {
    const systemPrompt = this.buildSystemPrompt(context.mood, context.timeOfDay);
    const conversationHistory = this.buildConversationHistory(context.history);

    try {
      const response = await fetch(`${this.ollamaUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama2', // or 'mistral', 'llama3', etc.
          messages: [
            { role: 'system', content: systemPrompt },
            ...conversationHistory,
            { role: 'user', content: userInput },
          ],
          stream: false,
          options: {
            temperature: 0.9,
            num_predict: 150,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status}`);
      }

      const data = await response.json();
      return data.message?.content || 'The spirit remains silent...';
    } catch (error) {
      console.error('Ollama generation failed:', error);
      throw error;
    }
  }

  private buildConversationHistory(history: any[]): Array<{ role: string; content: string }> {
    // Get last 5 messages for context
    return history.slice(-5).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content,
    }));
  }
}

export const aiService = new AIService();
