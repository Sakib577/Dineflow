"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PublicMenuModule = void 0;
const common_1 = require("@nestjs/common");
const public_menu_controller_1 = require("./public-menu.controller");
const public_menu_repository_1 = require("./public-menu.repository");
const public_menu_service_1 = require("./public-menu.service");
let PublicMenuModule = class PublicMenuModule {
};
exports.PublicMenuModule = PublicMenuModule;
exports.PublicMenuModule = PublicMenuModule = __decorate([
    (0, common_1.Module)({
        controllers: [public_menu_controller_1.PublicMenuController],
        providers: [public_menu_service_1.PublicMenuService, public_menu_repository_1.PublicMenuRepository],
    })
], PublicMenuModule);
//# sourceMappingURL=public-menu.module.js.map