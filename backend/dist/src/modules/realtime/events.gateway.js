"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var EventsGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventsGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const socket_io_1 = require("socket.io");
let EventsGateway = EventsGateway_1 = class EventsGateway {
    jwtService;
    configService;
    server;
    logger = new common_1.Logger(EventsGateway_1.name);
    constructor(jwtService, configService) {
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async handleConnection(client) {
        try {
            const auth = client.handshake.auth || {};
            const rawToken = auth.token;
            const publicOrderId = auth.publicOrderId;
            if (rawToken) {
                const token = rawToken.startsWith('Bearer ')
                    ? rawToken.slice(7)
                    : rawToken;
                const payload = await this.jwtService.verifyAsync(token, {
                    secret: this.configService.get('JWT_SECRET'),
                });
                if (payload?.restaurantId) {
                    await client.join(`restaurant:${payload.restaurantId}`);
                    if (payload.role) {
                        await client.join(`restaurant:${payload.restaurantId}:role:${payload.role}`);
                    }
                    this.logger.log(`Staff client ${client.id} joined restaurant:${payload.restaurantId} (${payload.role})`);
                    return;
                }
            }
            if (publicOrderId) {
                await client.join(`order:${publicOrderId}`);
                this.logger.log(`Public client ${client.id} joined order:${publicOrderId}`);
                return;
            }
            this.logger.warn(`Client ${client.id} connected without auth or orderId`);
            client.disconnect(true);
        }
        catch (err) {
            this.logger.warn(`Socket auth failed for ${client.id}: ${err.message}`);
            client.disconnect(true);
        }
    }
    handleDisconnect(client) {
        this.logger.debug(`Client disconnected: ${client.id}`);
    }
    emitOrderNew(restaurantId, order) {
        this.server.to(`restaurant:${restaurantId}`).emit('order:new', order);
    }
    emitOrderUpdated(restaurantId, orderId, order) {
        this.server.to(`restaurant:${restaurantId}`).emit('order:updated', order);
        this.server.to(`order:${orderId}`).emit('order:updated', order);
    }
    emitTableUpdated(restaurantId, table) {
        this.server.to(`restaurant:${restaurantId}`).emit('table:updated', table);
    }
    emitMenuAvailabilityChanged(restaurantId, menuItem) {
        this.server
            .to(`restaurant:${restaurantId}`)
            .emit('menu:availability_changed', menuItem);
    }
};
exports.EventsGateway = EventsGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], EventsGateway.prototype, "server", void 0);
exports.EventsGateway = EventsGateway = EventsGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        namespace: '/realtime',
        cors: {
            origin: '*',
            credentials: true,
        },
    }),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        config_1.ConfigService])
], EventsGateway);
//# sourceMappingURL=events.gateway.js.map