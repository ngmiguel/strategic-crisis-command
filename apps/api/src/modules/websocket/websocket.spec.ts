import { CommandCenterGateway } from './command-center.gateway';
import { WebsocketEventPublisher } from './websocket-event.publisher';

describe('CommandCenterGateway', () => {
  let gateway: CommandCenterGateway;
  let mockServer: { to: jest.Mock };
  let mockClient: { join: jest.Mock; leave: jest.Mock; id: string };

  beforeEach(() => {
    gateway = new CommandCenterGateway();
    mockServer = { to: jest.fn().mockReturnValue({ emit: jest.fn() }) };
    mockClient = { join: jest.fn(), leave: jest.fn(), id: 'client-1' };
    (gateway as unknown as { server: typeof mockServer }).server = mockServer;
  });

  it('should join crisis room', () => {
    const result = gateway.handleJoinCrisis(mockClient as never, { crisisId: 'crisis-1' });

    expect(mockClient.join).toHaveBeenCalledWith('crisis:crisis-1');
    expect(result).toEqual({ room: 'crisis:crisis-1', status: 'joined' });
  });

  it('should leave crisis room', () => {
    const result = gateway.handleLeaveCrisis(mockClient as never, { crisisId: 'crisis-1' });

    expect(mockClient.leave).toHaveBeenCalledWith('crisis:crisis-1');
    expect(result).toEqual({ room: 'crisis:crisis-1', status: 'left' });
  });

  it('should emit event to crisis room', () => {
    const emitMock = jest.fn();
    mockServer.to.mockReturnValue({ emit: emitMock });

    gateway.emitToCrisis('crisis-1', 'incident:created', { id: 'inc-1' });

    expect(mockServer.to).toHaveBeenCalledWith('crisis:crisis-1');
    expect(emitMock).toHaveBeenCalledWith('incident:created', { id: 'inc-1' });
  });
});

describe('WebsocketEventPublisher', () => {
  it('should delegate all event types to gateway', () => {
    const gateway = {
      emitToCrisis: jest.fn(),
    } as unknown as CommandCenterGateway;
    const publisher = new WebsocketEventPublisher(gateway);
    const payload = { test: true };

    publisher.crisisUpdated('c1', payload);
    publisher.incidentCreated('c1', payload);
    publisher.incidentUpdated('c1', payload);
    publisher.eventOccurred('c1', payload);
    publisher.decisionMade('c1', payload);
    publisher.simulationTick('c1', payload);
    publisher.scoreUpdated('c1', payload);
    publisher.journalEntry('c1', payload);

    expect(gateway.emitToCrisis).toHaveBeenCalledTimes(8);
    expect(gateway.emitToCrisis).toHaveBeenCalledWith('c1', 'journal:entry', payload);
  });
});
