import { Message, SpiritSession, MoodState } from './types';
import { storage } from '../utils/storage';

export class GhostMemory {
  private messages: Message[] = [];
  private sessionId: string;
  private readonly maxMessages = 100;
  private readonly storageKey: string;

  constructor(sessionId?: string) {
    this.sessionId = sessionId || this.generateSessionId();
    this.storageKey = `spirit-session-${this.sessionId}`;
  }

  /**
   * Add a message to memory
   */
  addMessage(message: Message): void {
    this.messages.push(message);

    // Enforce size limit
    if (this.messages.length > this.maxMessages) {
      this.messages = this.messages.slice(-this.maxMessages);
    }
  }

  /**
   * Get message history with optional limit
   */
  getHistory(limit?: number): Message[] {
    if (limit) {
      return this.messages.slice(-limit);
    }
    return [...this.messages];
  }

  /**
   * Get the most recent message
   */
  getLastMessage(): Message | null {
    return this.messages[this.messages.length - 1] || null;
  }

  /**
   * Get messages by role
   */
  getMessagesByRole(role: 'user' | 'ghost'): Message[] {
    return this.messages.filter((msg) => msg.role === role);
  }

  /**
   * Count messages
   */
  getMessageCount(): number {
    return this.messages.length;
  }

  /**
   * Persist current session to storage
   */
  async persist(): Promise<void> {
    const session: SpiritSession = {
      id: this.sessionId,
      startTime: this.messages[0]?.timestamp || new Date(),
      lastActivity: new Date(),
      messages: this.messages,
      currentMood: this.getCurrentMood(),
      moodHistory: [],
      userProfile: {
        sentimentAverage: 0,
        messageCount: this.messages.length,
        commandsUsed: [],
      },
    };

    try {
      const serialized = JSON.stringify(session, this.dateReplacer);
      await storage.setItem(this.storageKey, serialized);
    } catch (error) {
      console.error('Failed to persist session:', error);
      throw error;
    }
  }

  /**
   * Restore session from storage
   */
  async restore(): Promise<Message[]> {
    try {
      const stored = await storage.getItem(this.storageKey);

      if (!stored) {
        return [];
      }

      const session: SpiritSession = JSON.parse(stored, this.dateReviver);

      this.messages = session.messages || [];
      this.sessionId = session.id;

      return this.messages;
    } catch (error) {
      console.error('Failed to restore session:', error);
      return [];
    }
  }

  /**
   * Clear all messages
   */
  clear(): void {
    this.messages = [];
  }

  /**
   * Summarize old messages (for context when exceeding limit)
   */
  summarizeOld(): string {
    if (this.messages.length <= this.maxMessages) {
      return '';
    }

    const oldMessages = this.messages.slice(0, -this.maxMessages);
    const userCount = oldMessages.filter((m) => m.role === 'user').length;
    const ghostCount = oldMessages.filter((m) => m.role === 'ghost').length;

    return `[Earlier conversation: ${userCount} user messages, ${ghostCount} ghost responses]`;
  }

  /**
   * Get current mood from most recent ghost message
   */
  private getCurrentMood(): MoodState {
    const ghostMessages = this.getMessagesByRole('ghost');
    const lastGhostMessage = ghostMessages[ghostMessages.length - 1];
    return lastGhostMessage?.mood || 'cryptic';
  }

  /**
   * Generate a unique session ID
   */
  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * JSON replacer to handle Date objects
   */
  private dateReplacer(key: string, value: any): any {
    if (value instanceof Date) {
      return { __type: 'Date', value: value.toISOString() };
    }
    return value;
  }

  /**
   * JSON reviver to restore Date objects
   */
  private dateReviver(key: string, value: any): any {
    if (value && value.__type === 'Date') {
      return new Date(value.value);
    }
    return value;
  }

  /**
   * Get session ID
   */
  getSessionId(): string {
    return this.sessionId;
  }

  /**
   * Check if session is empty
   */
  isEmpty(): boolean {
    return this.messages.length === 0;
  }

  /**
   * Get session start time
   */
  getStartTime(): Date | null {
    return this.messages[0]?.timestamp || null;
  }

  /**
   * Get last activity time
   */
  getLastActivityTime(): Date | null {
    return this.messages[this.messages.length - 1]?.timestamp || null;
  }
}
