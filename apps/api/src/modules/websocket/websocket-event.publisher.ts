import { Injectable } from '@nestjs/common';
import { CommandCenterGateway } from './command-center.gateway';

@Injectable()
export class WebsocketEventPublisher {
  constructor(private readonly commandCenterGateway: CommandCenterGateway) {}

  crisisUpdated(crisisId: string, payload: unknown): void {
    this.publish(crisisId, 'crisis:updated', payload);
  }

  incidentCreated(crisisId: string, payload: unknown): void {
    this.publish(crisisId, 'incident:created', payload);
  }

  incidentUpdated(crisisId: string, payload: unknown): void {
    this.publish(crisisId, 'incident:updated', payload);
  }

  eventOccurred(crisisId: string, payload: unknown): void {
    this.publish(crisisId, 'event:occurred', payload);
  }

  decisionMade(crisisId: string, payload: unknown): void {
    this.publish(crisisId, 'decision:made', payload);
  }

  simulationTick(crisisId: string, payload: unknown): void {
    this.publish(crisisId, 'simulation:tick', payload);
  }

  scoreUpdated(crisisId: string, payload: unknown): void {
    this.publish(crisisId, 'score:updated', payload);
  }

  journalEntry(crisisId: string, payload: unknown): void {
    this.publish(crisisId, 'journal:entry', payload);
  }

  publish(crisisId: string, event: string, payload: unknown): void {
    this.commandCenterGateway.emitToCrisis(crisisId, event, payload);
  }
}
