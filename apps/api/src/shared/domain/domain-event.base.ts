import { UniqueEntityId } from './unique-entity-id';

export abstract class DomainEvent {
  public readonly occurredOn: Date;
  public readonly aggregateId: UniqueEntityId;

  constructor(aggregateId: UniqueEntityId) {
    this.aggregateId = aggregateId;
    this.occurredOn = new Date();
  }

  abstract get eventName(): string;
}
