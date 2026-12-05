import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';
export declare class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly jwtService;
    private readonly configService;
    server: Server;
    private readonly logger;
    constructor(jwtService: JwtService, configService: ConfigService);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    emitOrderNew(restaurantId: string, order: unknown): void;
    emitOrderUpdated(restaurantId: string, orderId: string, order: unknown): void;
    emitTableUpdated(restaurantId: string, table: unknown): void;
    emitMenuAvailabilityChanged(restaurantId: string, menuItem: unknown): void;
}
