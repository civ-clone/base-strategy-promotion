import HealUnits, { HealUnitsGame } from './Strategies/HealUnits';
import PromoteUnits, { PromoteUnitsGame } from './Strategies/PromoteUnits';
import { StrategyRegistry } from '@civ-clone/core-strategy/StrategyRegistry';
import Unit from '@civ-clone/core-unit/Unit';

/** Options for `registerPromotionStrategies`. */
export interface PromotionStrategyOptions {
  /** Whether the computer players choose promotions (`PromoteUnits`): yes by default. */
  promote?: boolean;
  /** Whether they order damaged units to heal (`HealUnits`): yes by default. */
  heal?: boolean;
  /** Where a damaged unit rests to heal: `restsInCityOrFortress` by default. */
  restsHere?: (unit: Unit) => boolean;
}

/**
 * Registers the computer players' strategies in `game`: choosing promotions, and ordering damaged units to heal.
 *  Importing this package registers nothing.
 */
export const registerPromotionStrategies = (
  game: PromoteUnitsGame & HealUnitsGame & { strategies: StrategyRegistry },
  { promote = true, heal = true, restsHere }: PromotionStrategyOptions = {}
): void => {
  if (promote) {
    game.strategies.register(new PromoteUnits(game));
  }

  if (heal) {
    game.strategies.register(new HealUnits(game, restsHere));
  }
};
