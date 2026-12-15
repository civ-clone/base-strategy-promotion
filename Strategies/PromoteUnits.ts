import {
  PromoteGame,
  offeredPromotions,
} from '@civ-clone/base-unit-action-promote/promote';
import {
  experienceDependencies,
  levelsOwed,
} from '@civ-clone/base-unit-experience/experience';
import AfterTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import PromoteUnit from '@civ-clone/base-unit-action-promote/PromoteUnit';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import { choosePromotion } from '../choose';

/** What choosing promotions reads of a game. */
export type PromoteUnitsGame = PromoteGame & { units: UnitRegistry };

/** The `PromoteUnit` action `unit` is offered where it stands, or `null`. */
export const promoteActionFor = (unit: Unit): PromoteUnit | null =>
  (unit
    .actions(unit.tile())
    .find((action): boolean => action instanceof PromoteUnit) as
    | PromoteUnit
    | undefined) ?? null;

/**
 * Before and after each of its turns, a computer player takes every level its units owe: for each unit, through the
 *  `PromoteUnit` action it is offered, the promotion `choosePromotion` picks, until it owes none. The units are taken in
 *  the order the game lists them, and no number is drawn.
 */
export class PromoteUnits extends Strategy {
  private _game: PromoteUnitsGame;

  constructor(game: PromoteUnitsGame) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return action instanceof BeforeTurn || action instanceof AfterTurn;
  }

  attempt(action: PlayerAction): boolean {
    if (!this.handles(action)) {
      return false;
    }

    const player = action.player() as Player,
      dependencies = experienceDependencies(this._game);
    let promoted = 0;

    this._game.units.getByPlayer(player).forEach((unit: Unit): void => {
      // Asked first, so no actions are made for a unit that owes nothing.
      let owed = unit.destroyed() ? 0 : levelsOwed(unit, dependencies);

      while (owed > 0) {
        const promote = promoteActionFor(unit),
          choice =
            promote === null
              ? null
              : choosePromotion(
                  unit,
                  offeredPromotions(unit, this._game),
                  this.ruleRegistry()
                );

        if (promote === null || choice === null) {
          return;
        }

        unit.action(promote, choice);

        const now = levelsOwed(unit, dependencies);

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

export default PromoteUnits;
