"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealUnits = exports.healActionFor = exports.restsToHealByDefault = exports.restsInCityOrFortress = exports.RESTS_BELOW = void 0;
const AfterTurn_1 = require("@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn");
const Fortress_1 = require("@civ-clone/base-tile-improvement-fortress/Fortress");
const HealUnit_1 = require("@civ-clone/base-unit-action-heal/HealUnit");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const allowed_1 = require("@civ-clone/core-unit-promotion/allowed");
/**
 * A unit with less than this share of its hit points left rests to heal. simple-ai-client rests any damaged unit
 *  already in its city or on a Fortress, and only uses this share (`RETREAT_BELOW`) to send one there; holding only
 *  the badly damaged is deliberately cautious, as a unit kept by another strategy is never held by mistake.
 */
exports.RESTS_BELOW = 1 / 2;
/**
 * Whether `unit` is where simple-ai-client's `restsHere` rests a unit to heal: in one of its player's cities, or on a
 *  Fortress. (simple-ai-client also rests an aircraft on an Airbase; a computer player that wants that passes its
 *  own `restsToHeal`.)
 */
const restsInCityOrFortress = (game, unit) => {
    var _a;
    return ((_a = game.cities.getByTile(unit.tile())) === null || _a === void 0 ? void 0 : _a.player()) === unit.player() ||
        game.tileImprovements
            .getByTile(unit.tile())
            .some((improvement) => improvement instanceof Fortress_1.default);
};
exports.restsInCityOrFortress = restsInCityOrFortress;
/**
 * Whether a computer player rests `unit` to heal this turn, by default a cautious reading of simple-ai-client's
 *  `RetreatToHeal`: a fighting unit (one with a promotion class) that isn't a transport, with less than half its hit
 *  points left, in its player's city or on a Fortress. A unit with an errand of its own (Settlers, a Caravan, a
 *  Diplomat, a ferry) isn't held there.
 */
const restsToHealByDefault = (game) => (unit) => {
    if ((0, allowed_1.promotionClassOf)(unit.constructor, {
        ruleRegistry: game.rules,
    }) === null ||
        game.transports.getByTransport(unit).length >
            0 ||
        !(0, exports.restsInCityOrFortress)(game, unit)) {
        return false;
    }
    const [remaining, maximum] = unit.hitPoints();
    return remaining < maximum * exports.RESTS_BELOW;
};
exports.restsToHealByDefault = restsToHealByDefault;
/** The `HealUnit` order `unit` is offered where it stands, or `null`. */
const healActionFor = (unit) => {
    var _a;
    return (_a = unit
        .actions(unit.tile())
        .find((action) => action instanceof HealUnit_1.default)) !== null && _a !== void 0 ? _a : null;
};
exports.healActionFor = healActionFor;
/**
 * After each of its turns, a computer player orders each of its damaged units that it rests to heal (`restsToHeal`,
 *  `restsToHealByDefault` unless given) to Heal, if the order is offered. It's the same decision, made visible: the
 *  unit stays where it is until it has healed, or an enemy comes beside it. A unit that is busy, or already healing, is
 *  left as it is. No number is drawn.
 */
class HealUnits extends Strategy_1.default {
    constructor(game, restsToHeal = (0, exports.restsToHealByDefault)(game)) {
        super(game.rules);
        this._game = game;
        this._restsToHeal = restsToHeal;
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
                !this._restsToHeal(unit)) {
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