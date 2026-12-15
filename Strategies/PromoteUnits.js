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
 *  the order the game lists them, and no number is drawn.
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
            while (owed > 0) {
                const promote = (0, exports.promoteActionFor)(unit), choice = promote === null
                    ? null
                    : (0, choose_1.choosePromotion)(unit, (0, promote_1.offeredPromotions)(unit, this._game), this.ruleRegistry());
                if (promote === null || choice === null) {
                    return;
                }
                unit.action(promote, choice);
                const now = (0, experience_1.levelsOwed)(unit, dependencies);
                // A choice that took no level (a rule granted something else, or nothing) isn't tried again.
                if (now >= owed) {
                    return;
                }
                promoted++;
                owed = now;
            }
        });
        return promoted > 0;
    }
}
exports.PromoteUnits = PromoteUnits;
exports.default = PromoteUnits;
//# sourceMappingURL=PromoteUnits.js.map