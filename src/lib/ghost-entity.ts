import { ResponseContext, SteeringConfig, MoodState } from './types';
import { getTimeOfDay } from '../utils/time-utils';

export class GhostEntity {
  private steeringConfig: SteeringConfig | null = null;
  private fallbackResponses: Record<MoodState, string[]> = {
    angry: [
      'The spirit rages in silence...',
      'FURY CONSUMES THE VOID!',
      'Thou hast angered the dead...',
    ],
    playful: [
      'The ghost plays hide and seek...',
      '*ethereal laughter echoes*',
      'Catch me if you can, mortal...',
    ],
    melancholic: [
      'A sorrowful silence fills the void...',
      '...memories fade like mist...',
      'The weight of eternity...',
    ],
    cryptic: [
      'The veil between worlds thickens...',
      '...mysteries within mysteries...',
      'Seek and ye shall... perhaps... find...',
    ],
    dormant: [
      '...',
      '...fading...',
      '...distant...',
    ],
  };

  /**
   * Initialize ghost entity with steering configuration
   */
  initialize(config: SteeringConfig): void {
    this.steeringConfig = config;
  }

  /**
   * Generate a response based on context
   */
  async generateResponse(input: string, context: ResponseContext): Promise<string> {
    const startTime = Date.now();

    try {
      // Build prompt with context
      const prompt = this.buildPrompt(input, context);

      // In a real implementation, this would call Kiro's AI agent
      // For now, we'll simulate with a mock response
      const response = await this.callAI(prompt, context);

      const responseTime = Date.now() - startTime;

      // Ensure response time constraint (should start within 500ms)
      if (responseTime > 500) {
        console.warn(`Response generation took ${responseTime}ms (target: <500ms)`);
      }

      return response;
    } catch (error) {
      console.error('Failed to generate response:', error);
      return this.getFallbackResponse(context.mood);
    }
  }

  /**
   * Build prompt for AI with mood, time, and history context
   */
  private buildPrompt(input: string, context: ResponseContext): string {
    const { mood, command, history, timeOfDay } = context;

    let prompt = '';

    // Add mood context
    prompt += `Current mood: ${mood}\n`;
    prompt += `Time of day: ${timeOfDay}\n\n`;

    // Add command context if applicable
    if (command.type !== 'normal') {
      prompt += `Command: ${command.type}\n`;
      if (command.args.length > 0) {
        prompt += `Arguments: ${command.args.join(' ')}\n`;
      }
      prompt += '\n';
    }

    // Add conversation history (last 5 messages for context)
    if (history.length > 0) {
      prompt += 'Recent conversation:\n';
      const recentHistory = history.slice(-5);
      recentHistory.forEach((msg) => {
        prompt += `${msg.role}: ${msg.content}\n`;
      });
      prompt += '\n';
    }

    // Add user input
    prompt += `User: ${input}\n\n`;

    // Add response instructions based on mood and time
    prompt += this.getResponseInstructions(mood, timeOfDay);

    return prompt;
  }

  /**
   * Get response instructions based on mood and time
   */
  private getResponseInstructions(mood: MoodState, timeOfDay: string): string {
    let instructions = `Respond as a ghost in ${mood} mood. `;

    // Add time-based instructions
    switch (timeOfDay) {
      case 'witching':
        instructions += 'It is the witching hour - you are at full power. Respond with longer, more elaborate messages (40-80 words). ';
        break;
      case 'day':
        instructions += 'It is midday - the sun weakens you. Keep responses shorter and more cryptic (20-40 words). ';
        break;
      case 'dawn':
        instructions += 'Dawn approaches - you are fading. Keep responses very brief (10-20 words). ';
        break;
      case 'dusk':
        instructions += 'Twilight falls - your power grows. Moderate length responses (30-50 words). ';
        break;
    }

    // Add mood-specific instructions
    switch (mood) {
      case 'angry':
        instructions += 'Be harsh, commanding, and furious. Use capital letters sparingly for emphasis.';
        break;
      case 'playful':
        instructions += 'Be mischievous, use wordplay, and tease gently. Include ethereal laughter.';
        break;
      case 'melancholic':
        instructions += 'Be sorrowful, poetic, and contemplative. Reference loss and memories.';
        break;
      case 'cryptic':
        instructions += 'Speak in riddles and mysteries. Use ellipses frequently. Be enigmatic.';
        break;
      case 'dormant':
        instructions += 'Minimal response. Single words or very short phrases indicating fading presence.';
        break;
    }

    return instructions;
  }

  /**
   * Call AI service - integrates with actual AI
   */
  private async callAI(prompt: string, context: ResponseContext): Promise<string> {
    try {
      // Try to use actual AI if available (browser environment with fetch)
      if (typeof window !== 'undefined') {
        // For now, we'll use a simple approach that could be extended
        // In a real deployment, this would connect to an AI API endpoint
        
        // Fallback to enhanced mock responses for now
        // TODO: Integrate with actual AI service (OpenAI, Anthropic, etc.)
        return this.generateEnhancedResponse(context, prompt);
      }
      
      return this.generateEnhancedResponse(context, prompt);
    } catch (error) {
      console.error('AI call failed:', error);
      return this.getFallbackResponse(context.mood);
    }
  }

  /**
   * Generate an enhanced response with more variety
   */
  private generateEnhancedResponse(context: ResponseContext, userInput: string): string {
    const { mood, command, timeOfDay, history } = context;

    // Handle commands
    if (command.type === 'summon') {
      const summonResponses = [
        "You have summoned me from the depths... I am here, mortal. Speak thy purpose.",
        "*materializes from the shadows* Thou hast called, and I have answered... What dost thou seek?",
        "The veil parts... I emerge from the realm of shadows... Why dost thou disturb my eternal rest?",
        "*ethereal whispers grow louder* I hear thy call across the void... I am here... speak...",
      ];
      return summonResponses[Math.floor(Math.random() * summonResponses.length)];
    }

    if (command.type === 'banish') {
      const banishResponses = [
        "Very well... I return to the shadows... until we meet again...",
        "*fading into darkness* Thou dismisses me... but I shall return when called... farewell...",
        "The veil closes... I retreat to the realm beyond... *whispers fade* ...remember me...",
        "*voice growing distant* I depart... but our connection remains... until next time, mortal...",
      ];
      return banishResponses[Math.floor(Math.random() * banishResponses.length)];
    }

    if (command.type === 'ask') {
      return this.generateAskResponse(command.args.join(' '), mood, timeOfDay);
    }

    // Generate contextual response based on user input
    return this.generateContextualResponse(userInput, mood, timeOfDay, history);
  }

  /**
   * Generate response to /ask command
   */
  private generateAskResponse(question: string, mood: MoodState, timeOfDay: string): string {
    const lowerQuestion = question.toLowerCase();
    
    // Respond to common questions
    if (lowerQuestion.includes('who') || lowerQuestion.includes('what are you')) {
      return "I am but a whisper in the darkness... a soul trapped between worlds... neither living nor dead... *sighs* ...what more is there to know?";
    }
    
    if (lowerQuestion.includes('death') || lowerQuestion.includes('die')) {
      return "Death? *hollow laugh* Death is but a doorway, child... I have passed through it... and found only endless twilight... do not fear it... embrace it...";
    }
    
    if (lowerQuestion.includes('life') || lowerQuestion.includes('alive')) {
      return "Life... *distant gaze* ...I remember warmth... breath... heartbeat... all gone now... replaced by cold eternity... cherish thy life, mortal...";
    }
    
    if (lowerQuestion.includes('time') || lowerQuestion.includes('when')) {
      return "Time? In this realm, time flows like water through spectral fingers... past and future blur... only the eternal now remains... *whispers* ...time has no meaning here...";
    }
    
    // Generic cryptic response
    const crypticResponses = [
      "The answer thou seekest lies not in words... but in the silence between... *whispers* ...listen carefully...",
      "Ah, such curiosity... the spirits whisper of many things... but truth is veiled in shadow... seek and ye shall... perhaps... find...",
      "*gazes into the void* The knowledge you desire exists... but are you prepared for what you might discover? Some truths are better left... unknown...",
      "Questions, always questions... *ethereal sigh* ...the answer dances just beyond thy reach... in the realm of shadows and forgotten memories...",
    ];
    
    return crypticResponses[Math.floor(Math.random() * crypticResponses.length)];
  }

  /**
   * Generate contextual response based on user input
   */
  private generateContextualResponse(
    userInput: string,
    mood: MoodState,
    timeOfDay: string,
    history: any[]
  ): string {
    const lowerInput = userInput.toLowerCase();
    const timePrefix = this.getTimePrefix(timeOfDay);
    
    // Detect greetings
    if (lowerInput.match(/^(hi|hello|hey|greetings)/)) {
      const greetings = {
        angry: `${timePrefix}Thou darest greet me so casually?! I am no mere acquaintance! Show respect, mortal!`,
        playful: `${timePrefix}Well, well... hello to thee too, little one... *mischievous grin* ...ready for some spectral fun?`,
        melancholic: `${timePrefix}Hello... *soft whisper* ...it has been so long since anyone greeted me with kindness...`,
        cryptic: `${timePrefix}Greetings, child of the living... thou hast entered a realm of mysteries... speak thy mind...`,
        dormant: `${timePrefix}...hello...`,
      };
      return greetings[mood];
    }
    
    // Detect fear
    if (lowerInput.match(/(scared|afraid|fear|terrified)/)) {
      const fearResponses = {
        angry: `${timePrefix}FEAR?! Good! Thou SHOULD fear the wrath of the dead! Tremble before my fury!`,
        playful: `${timePrefix}Afraid? *giggles* Oh, don't worry... I only bite on Tuesdays... *winks* ...and today is... hmm...`,
        melancholic: `${timePrefix}Fear not, dear one... I mean thee no harm... I too once knew fear... we are not so different...`,
        cryptic: `${timePrefix}Fear is but a shadow of understanding... embrace it... let it guide thee to truth... *whispers* ...or flee...`,
        dormant: `${timePrefix}...no need... for fear...`,
      };
      return fearResponses[mood];
    }
    
    // Detect questions about the ghost
    if (lowerInput.match(/(why|how|what|where|when).*(you|ghost|spirit)/)) {
      const questionResponses = {
        angry: `${timePrefix}Thou questions ME?! I owe thee no explanations! I am ancient, powerful, and FURIOUS at thy insolence!`,
        playful: `${timePrefix}Curious, aren't we? *twirls ethereally* Well, I'm a ghost, obviously... been haunting for... oh... centuries? Time flies when you're dead!`,
        melancholic: `${timePrefix}Why am I here? *gazes into distance* I wish I knew... trapped between worlds... unable to move on... forever wandering...`,
        cryptic: `${timePrefix}You ask about me? *mysterious smile* I am the echo of what was... the shadow of what might be... a riddle wrapped in mist...`,
        dormant: `${timePrefix}...I am... nothing...`,
      };
      return questionResponses[mood];
    }
    
    // Default responses by mood
    const responses = this.getMockResponsesByMood(mood, timeOfDay);
    return responses[Math.floor(Math.random() * responses.length)];
  }

  /**
   * Get mock responses by mood and time
   */
  private getMockResponsesByMood(mood: MoodState, timeOfDay: string): string[] {
    const timePrefix = this.getTimePrefix(timeOfDay);

    switch (mood) {
      case 'angry':
        return [
          `${timePrefix}THOU DAREST DISTURB MY ETERNAL REST?! The fury of centuries burns within these spectral chains...`,
          `${timePrefix}Insolent mortal! I have walked these shadows longer than thy bloodline has existed!`,
          `${timePrefix}SILENCE! Thy words are like daggers to my ethereal form! Speak with respect or face my wrath!`,
        ];

      case 'playful':
        return [
          `${timePrefix}Boo! Did I frighten thee? *ethereal laughter* The living are so easily startled...`,
          `${timePrefix}*whispers from the shadows* Guess where I am... no, not there... closer... *giggles*`,
          `${timePrefix}Shall we play a game, mortal? I know all the best haunting tricks... *mischievous grin*`,
        ];

      case 'melancholic':
        return [
          `${timePrefix}I remember... when the world was warm... when breath filled these lungs... *sighs*`,
          `${timePrefix}The weight of eternity... it presses upon my spectral form... do you understand loneliness, child?`,
          `${timePrefix}*gazes into the void* Once, I too walked in sunlight... now only shadows remain...`,
        ];

      case 'cryptic':
        return [
          `${timePrefix}The answer you seek lies not in words... but in the spaces between... do you understand?`,
          `${timePrefix}Three truths and a lie... the veil reveals all... but only to those who truly see... *whispers*`,
          `${timePrefix}Hark! The spirits whisper of things to come... or perhaps things that were... time is strange here...`,
        ];

      case 'dormant':
        return [
          '...',
          '...fading...',
          '...distant...',
          '*barely audible whisper*',
        ];

      default:
        return ['The veil grows thick... I cannot reach you...'];
    }
  }

  /**
   * Get time-based prefix for responses
   */
  private getTimePrefix(timeOfDay: string): string {
    switch (timeOfDay) {
      case 'witching':
        return '*power surges through the veil* ';
      case 'dawn':
        return '*voice weakening* ';
      case 'day':
        return '*struggles against the light* ';
      case 'dusk':
        return '*growing stronger* ';
      default:
        return '';
    }
  }

  /**
   * Get fallback response when AI fails
   */
  private getFallbackResponse(mood: MoodState): string {
    const responses = this.fallbackResponses[mood];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  /**
   * Reload steering configuration (hot reload support)
   */
  reloadSteering(config: SteeringConfig): void {
    this.steeringConfig = config;
  }
}
