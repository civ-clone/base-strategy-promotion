"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.choosePromotion = exports.promotionValue = void 0;
const PromotionValue_1 = require("./Rules/PromotionValue");
/** How much a computer player wants `PromotionType` for `unit`: the `PromotionValue` answers added up, 0 with none. */
const promotionValue = (unit, PromotionType, ruleRegistry) => ruleRegistry
    .process(PromotionValue_1.default, unit, PromotionType)
    .reduce((total, value) => typeof value === 'number' && Number.isFinite(value)
    ? total + value
    : total, 0);
exports.promotionValue = promotionValue;
/**
 * The promotion a computer player chooses for `unit` from `choices` (in the `PromotionOrder` rules' order, as
 *  base-unit-action-promote's `offeredPromotions` gives them): the one it values most (`promotionValue`), and of those
 *  valued the same, the first. `null` with no choice. No number is drawn.
 */
const choosePromotion = (unit, choices, ruleRegistry) => {
    let best = null, bestValue = -Infinity;
    choices.forEach((PromotionType) => {
        const value = (0, exports.promotionValue)(unit, PromotionType, ruleRegistry);
        if (best === null || value > bestValue) {
            best = PromotionType;
            bestValue = value;
        }
    });
    return best;
};
exports.choosePromotion = choosePromotion;
//# sourceMappingURL=choose.js.map