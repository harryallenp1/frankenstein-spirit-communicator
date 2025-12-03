import { ParsedCommand, CommandType } from './types';

export class CommandParser {
  private readonly commandPattern = /^\/(\w+)(?:\s+(.*))?$/;

  /**
   * Check if input string is a command (starts with /)
   */
  isCommand(input: string): boolean {
    return input.trim().startsWith('/');
  }

  /**
   * Parse user input into a command structure
   * Returns 'normal' type for non-commands or unrecognized commands
   */
  parse(input: string): ParsedCommand {
    const trimmed = input.trim();

    // Not a command
    if (!this.isCommand(trimmed)) {
      return {
        type: 'normal',
        args: [],
        originalInput: input,
      };
    }

    const match = trimmed.match(this.commandPattern);

    if (!match) {
      // Malformed command, treat as normal input
      return {
        type: 'normal',
        args: [],
        originalInput: input,
      };
    }

    const [, commandName, argsString] = match;
    const args = argsString ? argsString.trim().split(/\s+/) : [];

    // Recognize known commands
    const type = this.getCommandType(commandName.toLowerCase());

    return {
      type,
      args,
      originalInput: input,
    };
  }

  private getCommandType(commandName: string): CommandType {
    switch (commandName) {
      case 'summon':
        return 'summon';
      case 'banish':
        return 'banish';
      case 'ask':
        return 'ask';
      default:
        // Unrecognized command, treat as normal conversation
        return 'normal';
    }
  }
}
