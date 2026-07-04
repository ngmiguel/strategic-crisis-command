import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

export interface CrisisRoomPayload {
  crisisId: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class CommandCenterGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  private readonly server!: Server;

  private readonly logger = new Logger(CommandCenterGateway.name);

  handleConnection(client: Socket): void {
    this.logger.debug(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.logger.debug(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-crisis')
  handleJoinCrisis(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: CrisisRoomPayload,
  ): { room: string; status: 'joined' } {
    const room = this.getCrisisRoom(payload.crisisId);
    client.join(room);
    return { room, status: 'joined' };
  }

  @SubscribeMessage('leave-crisis')
  handleLeaveCrisis(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: CrisisRoomPayload,
  ): { room: string; status: 'left' } {
    const room = this.getCrisisRoom(payload.crisisId);
    client.leave(room);
    return { room, status: 'left' };
  }

  emitToCrisis(crisisId: string, event: string, payload: unknown): void {
    this.server.to(this.getCrisisRoom(crisisId)).emit(event, payload);
  }

  private getCrisisRoom(crisisId: string): string {
    return `crisis:${crisisId}`;
  }
}
