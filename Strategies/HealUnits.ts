import AfterTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import Fortress from '@civ-clone/base-tile-improvement-fortress/Fortress';
import HealUnit from '@civ-clone/base-unit-action-heal/HealUnit';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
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
export const restsInCityOrFortress =
  (game: HealUnitsGame) =>
  (unit: Unit): boolean =>
    game.cities.getByTile(unit.tile())?.player() === unit.player() ||
    game.tileImprovements
      .getByTile(unit.tile())
      .some(
        (improvement: TileImprovement): boolean =>
          improvement instanceof Fortress
      );

/** The `HealUnit` order `unit` is offered where it stands, or `null`. */
export const healActionFor = (unit: Unit): HealUnit | null =>
  (unit
    .actions(unit.tile())
    .find((action): boolean => action instanceof HealUnit) as
    | HealUnit
    | undefined) ?? null;

/**
 * After each of its turns, a computer player orders each of its damaged units that rests where it is (`restsHere`:
 *  in its city or on a Fortress by default, where simple-ai-client's `RetreatToHeal` already leaves it with no orders)
 *  to Heal, if the order is offered. It's the same decision, made visible: the unit stays where it is until it has
 *  healed, or an enemy comes beside it. A unit that is busy, or already healing, is left as it is. No number is drawn.
 */
export class HealUnits extends Strategy {
  private _game: HealUnitsGame;
  private _restsHere: (unit: Unit) => boolean;

  constructor(
    game: HealUnitsGame,
    restsHere: (unit: Unit) => boolean = restsInCityOrFortress(game)
  ) {
    super(game.rules);

    this._game = game;
    this._restsHere = restsHere;
  }

  handles(action: PlayerAction): boolean {
    return action instanceof AfterTurn;
  }

  attempt(action: PlayerAction): boolean {
    if (!this.handles(action)) {
      return false;
    }

    let ordered = 0;

    this._game.units
      .getByPlayer(action.player() as Player)
      .forEach((unit: Unit): void => {
        // Asked first, so no actions are made for a unit that isn't damaged.
        if (
          unit.destroyed() ||
          unit.damage() <= 0 ||
          unit.busy() !== null ||
          !this._restsHere(unit)
        ) {
          return;
        }

        const heal = healActionFor(unit);

        if (heal === null) {
          return;
        }

        unit.action(heal);
        ordered++;
      });

    return ordered > 0;
  }
}

export default HealUnits;
