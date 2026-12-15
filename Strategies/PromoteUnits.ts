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
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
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
 *  the order the game lists them, and no number is drawn. A choice that takes no level (a rule refuses it) gives way
 *  to the next best.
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
      // Choices a rule refused this pass (offered, but granting took no level): the next best is tried instead.
      const refused: (typeof Promotion)[] = [];

      while (owed > 0) {
        const promote = promoteActionFor(unit),
          choice =
            promote === null
              ? null
              : choosePromotion(
                  unit,
                  offeredPromotions(unit, this._game).filter(
                    (PromotionType: typeof Promotion): boolean =>
                      !refused.includes(PromotionType)
                  ),
                  { ruleRegistry: this.ruleRegistry() }
                );

        if (promote === null || choice === null) {
          return;
        }

        unit.action(promote, choice);

        // Taken when the unit now has it: a rule that refused it granted something else, or nothing.
        const taken = this._game.unitImprovements
          .getByUnit(unit)
          .some((improvement): boolean => improvement.constructor === choice);

        if (!taken) {
          refused.push(choice);

          continue;
        }

        promoted++;
        owed = levelsOwed(unit, dependencies);
      }
    });

    return promoted > 0;
  }
}

export default PromoteUnits;
