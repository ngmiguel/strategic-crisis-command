import { UniqueEntityId } from './unique-entity-id';
import { Result } from './result';
import { Guard } from './guard';

describe('Shared Domain Kernel', () => {
  describe('UniqueEntityId', () => {
    it('should generate a valid UUID when no id is provided', () => {
      const id = new UniqueEntityId();
      expect(id.toString()).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
    });

    it('should accept a valid UUID string', () => {
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      const id = new UniqueEntityId(uuid);
      expect(id.toString()).toBe(uuid);
    });

    it('should throw for invalid UUID', () => {
      expect(() => new UniqueEntityId('invalid')).toThrow('Invalid UUID');
    });

    it('should compare equality correctly', () => {
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      const id1 = new UniqueEntityId(uuid);
      const id2 = new UniqueEntityId(uuid);
      expect(id1.equals(id2)).toBe(true);
    });
  });

  describe('Result', () => {
    it('should create successful result', () => {
      const result = Result.ok('value');
      expect(result.isSuccess).toBe(true);
      expect(result.value).toBe('value');
    });

    it('should create failed result', () => {
      const result = Result.fail<string>('error');
      expect(result.isFailure).toBe(true);
      expect(result.error).toBe('error');
    });

    it('should throw when accessing value of failed result', () => {
      const result = Result.fail<string>('error');
      expect(() => result.value).toThrow();
    });
  });

  describe('Guard', () => {
    it('should throw for null values', () => {
      expect(() =>
        Guard.againstNullOrUndefined([{ argument: null, argumentName: 'test' }]),
      ).toThrow('test is null or undefined');
    });

    it('should throw for empty strings', () => {
      expect(() => Guard.againstEmptyString('  ', 'title')).toThrow('title cannot be empty');
    });

    it('should throw for out of range values', () => {
      expect(() => Guard.inRange(150, 0, 100, 'score')).toThrow('score must be between 0 and 100');
    });
  });
});
