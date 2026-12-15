"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromoteUnits = exports.promoteActionFor = void 0;
const promote_1 = require("@civ-clone/base-unit-action-promote/promote");
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const AfterTurn_1 = require("@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn");
const BeforeTurn_1 = require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn");
const PromoteUnit_1 = require("@civ-clone/base-unit-action-promote/PromoteUnit");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const choose_1 = require("../choose");
/** The `PromoteUnit` action `unit` is offered where it stands, or `null`. */
const promoteActionFor = (unit) => {
    var _a;
    return (_a = unit
        .actions(unit.tile())
        .find((action) => action instanceof PromoteUnit_1.default)) !== null && _a !== void 0 ? _a : null;
};
exports.promoteActionFor = promoteActionFor;
/**
 * Before and after each of its turns, a computer player takes every level its units owe: for each unit, through the
 *  `PromoteUnit` action it is offered, the promotion `choosePromotion` picks, until it owes none. The units are taken in
 *  the order the game lists them, and no number is drawn. A choice that takes no level (a rule refuses it) gives way
 *  to the next best.
 */
class PromoteUnits extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._game = game;
    }
    handles(action) {
        return action instanceof BeforeTurn_1.default || action instanceof AfterTurn_1.default;
    }
    attempt(action) {
        if (!this.handles(action)) {
            return false;
        }
        const player = action.player(), dependencies = (0, experience_1.experienceDependencies)(this._game);
        let promoted = 0;
        this._game.units.getByPlayer(player).forEach((unit) => {
            // Asked first, so no actions are made for a unit that owes nothing.
            let owed = unit.destroyed() ? 0 : (0, experience_1.levelsOwed)(unit, dependencies);
            // Choices a rule refused this pass (offered, but granting took no level): the next best is tried instead.
            const refused = [];
            while (owed > 0) {
                const promote = (0, exports.promoteActionFor)(unit), choice = promote === null
                    ? null
                    : (0, choose_1.choosePromotion)(unit, (0, promote_1.offeredPromotions)(unit, this._game).filter((PromotionType) => !refused.includes(PromotionType)), { ruleRegistry: this.ruleRegistry() });
                if (promote === null || choice === null) {
                    return;
                }
                unit.action(promote, choice);
                // Taken when the unit now has it: a rule that refused it granted something else, or nothing.
                const taken = this._game.unitImprovements
                    .getByUnit(unit)
                    .some((improvement) => improvement.constructor === choice);
                if (!taken) {
                    refused.push(choice);
                    continue;
                }
                promoted++;
                owed = (0, experience_1.levelsOwed)(unit, dependencies);
            }
        });
        return promoted > 0;
    }
}
exports.PromoteUnits = PromoteUnits;
exports.default = PromoteUnits;
//# sourceMappingURL=PromoteUnits.js.map