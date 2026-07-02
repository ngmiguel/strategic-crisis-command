import { v4 as uuidv4, validate as uuidValidate } from 'uuid';

export class UniqueEntityId {
  private readonly value: string;

  constructor(id?: string) {
    if (id && !uuidValidate(id)) {
      throw new Error(`Invalid UUID: ${id}`);
    }
    this.value = id ?? uuidv4();
  }

  toString(): string {
    return this.value;
  }

  equals(other?: UniqueEntityId): boolean {
    if (!other) return false;
    return this.value === other.value;
  }
}
