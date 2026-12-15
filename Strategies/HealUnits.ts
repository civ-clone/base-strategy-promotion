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
import {
  ITransport,
  isTransport,
} from '@civ-clone/core-unit-transport/Transport';
import { TransportRegistry } from '@civ-clone/core-unit-transport/TransportRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import { promotionClassOf } from '@civ-clone/core-unit-promotion/allowed';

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
export const RESTS_BELOW = 1 / 2;

/**
 * Whether `unit` is where simple-ai-client's `restsHere` rests a unit to heal: in one of its player's cities, or on a
 *  Fortress. (simple-ai-client also rests an aircraft on an Airbase; a computer player that wants that passes its
 *  own `restsToHeal`.)
 */
export const restsInCityOrFortress = (
  game: HealUnitsGame,
  unit: Unit
): boolean =>
  game.cities.getByTile(unit.tile())?.player() === unit.player() ||
  game.tileImprovements
    .getByTile(unit.tile())
    .some(
      (improvement: TileImprovement): boolean => improvement instanceof Fortress
    );

/**
 * Whether a computer player rests `unit` to heal this turn, by default a cautious reading of simple-ai-client's
 *  `RetreatToHeal`: a fighting unit (one with a promotion class) that isn't a transport, with less than half its hit
 *  points left, in its player's city or on a Fortress. A unit with an errand of its own (Settlers, a Caravan, a
 *  Diplomat, a ferry) isn't held there.
 */
export const restsToHealByDefault =
  (game: HealUnitsGame) =>
  (unit: Unit): boolean => {
    if (
      promotionClassOf(unit.constructor as typeof Unit, {
        ruleRegistry: game.rules,
      }) === null ||
      game.transports.getByTransport(unit as unknown as ITransport).length >
        0 ||
      !restsInCityOrFortress(game, unit)
    ) {
      return false;
    }

    const [remaining, maximum] = unit.hitPoints();

    return remaining < maximum * RESTS_BELOW;
  };

/** The `HealUnit` order `unit` is offered where it stands, or `null`. */
export const healActionFor = (unit: Unit): HealUnit | null =>
  (unit
    .actions(unit.tile())
    .find((action): boolean => action instanceof HealUnit) as
    | HealUnit
    | undefined) ?? null;

/**
 * After each of its turns, a computer player orders each of its damaged units that it rests to heal (`restsToHeal`,
 *  `restsToHealByDefault` unless given) to Heal, if the order is offered. It's the same decision, made visible: the
 *  unit stays where it is until it has healed, or an enemy comes beside it. A unit that is busy, or already healing, is
 *  left as it is. No number is drawn.
 */
export class HealUnits extends Strategy {
  private _game: HealUnitsGame;
  private _restsToHeal: (unit: Unit) => boolean;

  constructor(
    game: HealUnitsGame,
    restsToHeal: (unit: Unit) => boolean = restsToHealByDefault(game)
  ) {
    super(game.rules);

    this._game = game;
    this._restsToHeal = restsToHeal;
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
          !this._restsToHeal(unit)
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
