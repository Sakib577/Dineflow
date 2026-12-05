"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roundCurrency = roundCurrency;
exports.computeOrderFinancials = computeOrderFinancials;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
function roundCurrency(value) {
    return Math.round(value * 100) / 100;
}
function computeOrderFinancials(params) {
    const computedLines = [];
    let subtotal = 0;
    for (const input of params.items) {
        const menu = params.menuMap.get(input.menuItemId);
        if (!menu) {
            throw new common_1.BadRequestException(`Menu item ${input.menuItemId} not found`);
        }
        if (!menu.isAvailable) {
            throw new common_1.BadRequestException(`Menu item "${menu.name}" is currently unavailable`);
        }
        const basePrice = Number(menu.price);
        const variantDelta = Number(input.selectedVariant?.priceDelta ?? 0);
        const addons = Array.isArray(input.selectedAddons) ? input.selectedAddons : [];
        const addonsTotal = addons.reduce((sum, a) => sum + Number(a.price ?? 0), 0);
        const unitPrice = roundCurrency(basePrice + variantDelta + addonsTotal);
        const lineTotal = roundCurrency(unitPrice * input.quantity);
        subtotal = roundCurrency(subtotal + lineTotal);
        computedLines.push({
            menuItemId: menu.id,
            itemNameSnapshot: menu.name,
            quantity: input.quantity,
            unitPrice,
            costSnapshot: Number(menu.costPrice),
            selectedVariant: input.selectedVariant ?? null,
            selectedAddons: addons,
            specialNotes: input.specialNotes,
            lineTotal,
        });
    }
    const discountAmount = roundCurrency(Math.min(Math.max(params.appliedDiscount ?? 0, 0), subtotal));
    const taxableAmount = roundCurrency(subtotal - discountAmount);
    const vatAmount = roundCurrency(taxableAmount * (params.vatPercentage / 100));
    const deliveryFee = params.orderType === client_1.OrderType.DELIVERY
        ? roundCurrency(params.defaultDeliveryFee)
        : 0;
    const totalAmount = roundCurrency(taxableAmount + vatAmount + deliveryFee);
    return {
        lines: computedLines,
        subtotal,
        discountAmount,
        vatAmount,
        deliveryFee,
        totalAmount,
    };
}
//# sourceMappingURL=order-calculator.util.js.map