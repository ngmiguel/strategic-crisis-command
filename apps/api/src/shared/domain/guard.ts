export interface GuardArgument {
  argument: unknown;
  argumentName: string;
}

export class Guard {
  static againstNullOrUndefined(args: GuardArgument[]): void {
    for (const { argument, argumentName } of args) {
      if (argument === null || argument === undefined) {
        throw new Error(`${argumentName} is null or undefined`);
      }
    }
  }

  static againstEmptyString(value: string, argumentName: string): void {
    if (!value || value.trim().length === 0) {
      throw new Error(`${argumentName} cannot be empty`);
    }
  }

  static inRange(value: number, min: number, max: number, argumentName: string): void {
    if (value < min || value > max) {
      throw new Error(`${argumentName} must be between ${min} and ${max}`);
    }
  }
}
