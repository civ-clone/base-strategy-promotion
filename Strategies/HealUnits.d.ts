import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import HealUnit from '@civ-clone/base-unit-action-heal/HealUnit';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
/** What ordering units to heal reads of a game. */
export interface HealUnitsGame {
  cities: CityRegistry;
  rules: RuleRegistry;
  tileImprovements: TileImprovementRegistry;
  units: UnitRegistry;
}
/**
 * Where a computer player's damaged unit rests to heal, as simple-ai-client's `restsHere` has it: in one of its
 *  player's cities, or on a Fortress.
 */
export declare const restsInCityOrFortress: (
  game: HealUnitsGame
) => (unit: Unit) => boolean;
/** The `HealUnit` order `unit` is offered where it stands, or `null`. */
export declare const healActionFor: (unit: Unit) => HealUnit | null;
/**
 * After each of its turns, a computer player orders each of its damaged units that rests where it is (`restsHere`:
 *  in its city or on a Fortress by default, where simple-ai-client's `RetreatToHeal` already leaves it with no orders)
 *  to Heal, if the order is offered. It's the same decision, made visible: the unit stays where it is until it has
 *  healed, or an enemy comes beside it. A unit that is busy, or already healing, is left as it is. No number is drawn.
 */
export declare class HealUnits extends Strategy {
  private _game;
  private _restsHere;
  constructor(game: HealUnitsGame, restsHere?: (unit: Unit) => boolean);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default HealUnits;
