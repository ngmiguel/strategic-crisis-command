export class Result<T, E = string> {
  public readonly isSuccess: boolean;
  public readonly isFailure: boolean;
  public readonly error?: E;
  private readonly _value?: T;

  private constructor(isSuccess: boolean, error?: E, value?: T) {
    this.isSuccess = isSuccess;
    this.isFailure = !isSuccess;
    this.error = error;
    this._value = value;
  }

  get value(): T {
    if (!this.isSuccess) {
      throw new Error(`Cannot get value of failed result: ${this.error}`);
    }
    return this._value as T;
  }

  static ok<U>(value?: U): Result<U> {
    return new Result<U>(true, undefined, value);
  }

  static fail<U, F = string>(error: F): Result<U, F> {
    return new Result<U, F>(false, error);
  }
}
