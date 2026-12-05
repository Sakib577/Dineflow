import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  namespace: '/realtime',
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class EventsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(EventsGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const auth = client.handshake.auth || {};
      const rawToken: string | undefined = auth.token;
      const publicOrderId: string | undefined = auth.publicOrderId;

      if (rawToken) {
        const token = rawToken.startsWith('Bearer ')
          ? rawToken.slice(7)
          : rawToken;
        const payload = await this.jwtService.verifyAsync(token, {
          secret: this.configService.get<string>('JWT_SECRET'),
        });

        if (payload?.restaurantId) {
          await client.join(`restaurant:${payload.restaurantId}`);
          if (payload.role) {
            await client.join(
              `restaurant:${payload.restaurantId}:role:${payload.role}`,
            );
          }
          this.logger.log(
            `Staff client ${client.id} joined restaurant:${payload.restaurantId} (${payload.role})`,
          );
          return;
        }
      }

      if (publicOrderId) {
        await client.join(`order:${publicOrderId}`);
        this.logger.log(
          `Public client ${client.id} joined order:${publicOrderId}`,
        );
        return;
      }

      this.logger.warn(`Client ${client.id} connected without auth or orderId`);
      client.disconnect(true);
    } catch (err) {
      this.logger.warn(
        `Socket auth failed for ${client.id}: ${(err as Error).message}`,
      );
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Client disconnected: ${client.id}`);
  }

  emitOrderNew(restaurantId: string, order: unknown) {
    this.server.to(`restaurant:${restaurantId}`).emit('order:new', order);
  }

  emitOrderUpdated(restaurantId: string, orderId: string, order: unknown) {
    this.server.to(`restaurant:${restaurantId}`).emit('order:updated', order);
    this.server.to(`order:${orderId}`).emit('order:updated', order);
  }

  emitTableUpdated(restaurantId: string, table: unknown) {
    this.server.to(`restaurant:${restaurantId}`).emit('table:updated', table);
  }

  emitMenuAvailabilityChanged(restaurantId: string, menuItem: unknown) {
    this.server
      .to(`restaurant:${restaurantId}`)
      .emit('menu:availability_changed', menuItem);
  }
}
