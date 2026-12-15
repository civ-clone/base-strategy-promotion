"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.choosePromotion = exports.promotionValue = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const PromotionValue_1 = require("./Rules/PromotionValue");
/**
 * How much a computer player wants `PromotionType` for `unit`: the `PromotionValue` answers added up, 0 with none. An
 *  answer that isn't a number (or is `NaN`) is ignored; `-Infinity` rules the promotion out.
 */
const promotionValue = (unit, PromotionType, { ruleRegistry = RuleRegistry_1.instance } = {}) => ruleRegistry
    .process(PromotionValue_1.default, unit, PromotionType)
    .reduce((total, value) => typeof value === 'number' && !Number.isNaN(value)
    ? total + value
    : total, 0);
exports.promotionValue = promotionValue;
/**
 * The promotion a computer player chooses for `unit` from `choices` (in the `PromotionOrder` rules' order, as
 *  base-unit-action-promote's `offeredPromotions` gives them): the one it values most (`promotionValue`), and of those
 *  valued the same, the first. `null` with no choice, or when every choice is ruled out (`-Infinity`). No number is
 *  drawn.
 */
const choosePromotion = (unit, choices, dependencies = {}) => {
    let best = null, bestValue = -Infinity;
    choices.forEach((PromotionType) => {
        const value = (0, exports.promotionValue)(unit, PromotionType, dependencies);
        if (value > bestValue) {
            best = PromotionType;
            bestValue = value;
        }
    });
    return best;
};
exports.choosePromotion = choosePromotion;
//# sourceMappingURL=choose.js.map