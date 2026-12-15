"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealUnits = exports.healActionFor = exports.restsInCityOrFortress = void 0;
const AfterTurn_1 = require("@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn");
const Fortress_1 = require("@civ-clone/base-tile-improvement-fortress/Fortress");
const HealUnit_1 = require("@civ-clone/base-unit-action-heal/HealUnit");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
/**
 * Where a computer player's damaged unit rests to heal, as simple-ai-client's `restsHere` has it: in one of its
 *  player's cities, or on a Fortress.
 */
const restsInCityOrFortress = (game) => (unit) => {
    var _a;
    return ((_a = game.cities.getByTile(unit.tile())) === null || _a === void 0 ? void 0 : _a.player()) === unit.player() ||
        game.tileImprovements
            .getByTile(unit.tile())
            .some((improvement) => improvement instanceof Fortress_1.default);
};
exports.restsInCityOrFortress = restsInCityOrFortress;
/** The `HealUnit` order `unit` is offered where it stands, or `null`. */
const healActionFor = (unit) => {
    var _a;
    return (_a = unit
        .actions(unit.tile())
        .find((action) => action instanceof HealUnit_1.default)) !== null && _a !== void 0 ? _a : null;
};
exports.healActionFor = healActionFor;
/**
 * After each of its turns, a computer player orders each of its damaged units that rests where it is (`restsHere`:
 *  in its city or on a Fortress by default, where simple-ai-client's `RetreatToHeal` already leaves it with no orders)
 *  to Heal, if the order is offered. It's the same decision, made visible: the unit stays where it is until it has
 *  healed, or an enemy comes beside it. A unit that is busy, or already healing, is left as it is. No number is drawn.
 */
class HealUnits extends Strategy_1.default {
    constructor(game, restsHere = (0, exports.restsInCityOrFortress)(game)) {
        super(game.rules);
        this._game = game;
        this._restsHere = restsHere;
    }
    handles(action) {
        return action instanceof AfterTurn_1.default;
    }
    attempt(action) {
        if (!this.handles(action)) {
            return false;
        }
        let ordered = 0;
        this._game.units
            .getByPlayer(action.player())
            .forEach((unit) => {
            // Asked first, so no actions are made for a unit that isn't damaged.
            if (unit.destroyed() ||
                unit.damage() <= 0 ||
                unit.busy() !== null ||
                !this._restsHere(unit)) {
                return;
            }
            const heal = (0, exports.healActionFor)(unit);
            if (heal === null) {
                return;
            }
            unit.action(heal);
            ordered++;
        });
        return ordered > 0;
    }
}
exports.HealUnits = HealUnits;
exports.default = HealUnits;
//# sourceMappingURL=HealUnits.js.map