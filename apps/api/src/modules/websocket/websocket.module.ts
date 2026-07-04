import { Module } from '@nestjs/common';
import { CommandCenterGateway } from './command-center.gateway';
import { WebsocketEventPublisher } from './websocket-event.publisher';

@Module({
  providers: [CommandCenterGateway, WebsocketEventPublisher],
  exports: [WebsocketEventPublisher],
})
export class WebsocketModule {}
