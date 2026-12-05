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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PublicMenuController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const public_menu_dto_1 = require("./dto/public-menu.dto");
const public_menu_service_1 = require("./public-menu.service");
let PublicMenuController = class PublicMenuController {
    publicMenuService;
    constructor(publicMenuService) {
        this.publicMenuService = publicMenuService;
    }
    listPlans() {
        return this.publicMenuService.listPlans();
    }
    getMenu(slug, tableToken) {
        return this.publicMenuService.getPublicMenu(slug, tableToken);
    }
    createOrder(slug, dto) {
        return this.publicMenuService.createPublicOrder(slug, dto);
    }
    trackOrder(id) {
        return this.publicMenuService.trackOrder(id);
    }
};
exports.PublicMenuController = PublicMenuController;
__decorate([
    (0, common_1.Get)('plans'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PublicMenuController.prototype, "listPlans", null);
__decorate([
    (0, common_1.Get)('restaurants/:slug/menu'),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Query)('tableToken')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], PublicMenuController.prototype, "getMenu", null);
__decorate([
    (0, common_1.Post)('restaurants/:slug/orders'),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, public_menu_dto_1.CreatePublicOrderDto]),
    __metadata("design:returntype", void 0)
], PublicMenuController.prototype, "createOrder", null);
__decorate([
    (0, common_1.Get)('orders/:id/track'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PublicMenuController.prototype, "trackOrder", null);
exports.PublicMenuController = PublicMenuController = __decorate([
    (0, swagger_1.ApiTags)('Public Customer Menu'),
    (0, common_1.Controller)('public'),
    __metadata("design:paramtypes", [public_menu_service_1.PublicMenuService])
], PublicMenuController);
//# sourceMappingURL=public-menu.controller.js.map