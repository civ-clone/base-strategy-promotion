import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import HealUnit from '@civ-clone/base-unit-action-heal/HealUnit';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import { TransportRegistry } from '@civ-clone/core-unit-transport/TransportRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
/** What ordering units to heal reads of a game. */
export interface HealUnitsGame {
  cities: CityRegistry;
  rules: RuleRegistry;
  tileImprovements: TileImprovementRegistry;
  transports: TransportRegistry;
  units: UnitRegistry;
}
/**
 * A unit with less than this share of its hit points left rests to heal. simple-ai-client rests any damaged unit
 *  already in its city or on a Fortress, and only uses this share (`RETREAT_BELOW`) to send one there; holding only
 *  the badly damaged is deliberately cautious, as a unit kept by another strategy is never held by mistake.
 */
export declare const RESTS_BELOW: number;
/**
 * Whether `unit` is where simple-ai-client's `restsHere` rests a unit to heal: in one of its player's cities, or on a
 *  Fortress. (simple-ai-client also rests an aircraft on an Airbase; a computer player that wants that passes its
 *  own `restsToHeal`.)
 */
export declare const restsInCityOrFortress: (
  game: HealUnitsGame,
  unit: Unit
) => boolean;
/**
 * Whether a computer player rests `unit` to heal this turn, by default a cautious reading of simple-ai-client's
 *  `RetreatToHeal`: a fighting unit (one with a promotion class) that isn't a transport, with less than half its hit
 *  points left, in its player's city or on a Fortress. A unit with an errand of its own (Settlers, a Caravan, a
 *  Diplomat, a ferry) isn't held there.
 */
export declare const restsToHealByDefault: (
  game: HealUnitsGame
) => (unit: Unit) => boolean;
/** The `HealUnit` order `unit` is offered where it stands, or `null`. */
export declare const healActionFor: (unit: Unit) => HealUnit | null;
/**
 * After each of its turns, a computer player orders each of its damaged units that it rests to heal (`restsToHeal`,
 *  `restsToHealByDefault` unless given) to Heal, if the order is offered. It's the same decision, made visible: the
 *  unit stays where it is until it has healed, or an enemy comes beside it. A unit that is busy, or already healing, is
 *  left as it is. No number is drawn.
 */
export declare class HealUnits extends Strategy {
  private _game;
  private _restsToHeal;
  constructor(game: HealUnitsGame, restsToHeal?: (unit: Unit) => boolean);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default HealUnits;
