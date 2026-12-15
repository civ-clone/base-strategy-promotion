import { PromoteGame } from '@civ-clone/base-unit-action-promote/promote';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import PromoteUnit from '@civ-clone/base-unit-action-promote/PromoteUnit';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
/** What choosing promotions reads of a game. */
export type PromoteUnitsGame = PromoteGame & {
  units: UnitRegistry;
};
/** The `PromoteUnit` action `unit` is offered where it stands, or `null`. */
export declare const promoteActionFor: (unit: Unit) => PromoteUnit | null;
/**
 * Before and after each of its turns, a computer player takes every level its units owe: for each unit, through the
 *  `PromoteUnit` action it is offered, the promotion `choosePromotion` picks, until it owes none. The units are taken in
 *  the order the game lists them, and no number is drawn. A choice that takes no level (a rule refuses it) gives way
 *  to the next best.
 */
export declare class PromoteUnits extends Strategy {
  private _game;
  constructor(game: PromoteUnitsGame);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default PromoteUnits;
