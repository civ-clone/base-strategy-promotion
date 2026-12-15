"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerPromotionStrategies = void 0;
const HealUnits_1 = require("./Strategies/HealUnits");
const PromoteUnits_1 = require("./Strategies/PromoteUnits");
/**
 * Registers the computer players' strategies in `game`: choosing promotions, and ordering damaged units to heal.
 *  Importing this package registers nothing.
 */
const registerPromotionStrategies = (game, { promote = true, heal = true, restsToHeal } = {}) => {
    if (promote) {
        game.strategies.register(new PromoteUnits_1.default(game));
    }
    if (heal) {
        game.strategies.register(new HealUnits_1.default(game, restsToHeal));
    }
};
exports.registerPromotionStrategies = registerPromotionStrategies;
//# sourceMappingURL=register.js.map