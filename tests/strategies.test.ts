import { HitPoints, Movement } from '@civ-clone/core-unit/Yields';
import {
  PromotionAllowed,
  PromotionClass,
  PromotionOrder,
} from '@civ-clone/core-unit-promotion/Rules';
import HealUnits, { restsInCityOrFortress } from '../Strategies/HealUnits';
import { choosePromotion, promotionValue } from '../choose';
import {
  experienceDependencies,
  gainExperience,
  levelsOwed,
} from '@civ-clone/base-unit-experience/experience';
import AfterTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import City from '@civ-clone/core-city/City';
import CombatResolver from '@civ-clone/core-unit/Rules/CombatResolver';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Fortress from '@civ-clone/base-tile-improvement-fortress/Fortress';
import { Game } from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import GrantPromotion from '@civ-clone/core-unit-promotion/Rules/GrantPromotion';
import Healing from '@civ-clone/base-unit-action-heal/Rules/Healing';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import PromoteUnits from '../Strategies/PromoteUnits';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionValue from '../Rules/PromotionValue';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import { Yield as YieldRule } from '@civ-clone/core-unit/Rules/Yield';
import YieldValue from '@civ-clone/core-yield/Yield';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import TransportManifest from '@civ-clone/core-unit-transport/TransportManifest';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { expect } from 'chai';
import { instance as randomInstance } from '@civ-clone/core-random';
import { registerExperience } from '@civ-clone/base-unit-experience/experienceRules';
import { registerHeal } from '@civ-clone/base-unit-action-heal/heal';
import { registerPromote } from '@civ-clone/base-unit-action-promote/promote';
import { registerPromotionStrategies } from '../register';
import { squaredLevelThresholdRules } from '@civ-clone/base-unit-experience/numbers';

class Swordsman extends Unit {}
class Settlers extends Unit {}
class Ferry extends Swordsman {
  canStow(): boolean {
    return true;
  }
  capacity(): number {
    return 2;
  }
  hasCapacity(): boolean {
    return true;
  }
  stow(): void {}
  unload(): void {}
  cargo(): Unit[] {
    return [];
  }
  cargoWeight(): number {
    return 0;
  }
  hasCargo(): boolean {
    return false;
  }
}
class CombatI extends Promotion {}
class CombatII extends Promotion {}
class Garrison extends Promotion {}
class Shock extends Promotion {}

const setUp = () => {
  const game = new Game(),
    world = new World(new Generator(3, 20)),
    tiles: Tile[] = [];

  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 20; x++) {
      tiles.push(new Tile(x, y, new Terrain(), world));
    }
  }

  world.register(...tiles);

  const at = (x: number): Tile => world.get(x, 1),
    player = new Player(game.rules),
    enemy = new Player(game.rules),
    unit = (tile: Tile, owner: Player = player, damage = 0): Unit => {
      const created = new Swordsman(null, owner, tile, game.rules);

      game.units.register(created);
      created.setDamage(damage);

      return created;
    },
    allows = (P: typeof Promotion, needs: (typeof Promotion)[] = []) =>
      new PromotionAllowed(
        new Criterion((Type: typeof Promotion): boolean => Type === P),
        new Effect(() => ({ classes: ['melee'], needs }))
      );

  game.availableUnitImprovements.register(Shock, Garrison, CombatII, CombatI);

  game.rules.register(
    new YieldRule(
      new Effect((unit: Unit, unitYield: YieldValue): void => {
        if (unitYield instanceof HitPoints) {
          unitYield.set(10);
        }

        if (unitYield instanceof Movement) {
          unitYield.set(1);
        }
      })
    ),
    new CombatResolver(new Effect(() => undefined)),
    ...squaredLevelThresholdRules(),
    new PromotionClass(
      new Criterion((UnitType: typeof Unit) => UnitType === Swordsman),
      new Effect((): string => 'melee')
    ),
    allows(CombatI),
    allows(CombatII, [CombatI]),
    allows(Garrison),
    allows(Shock),
    new PromotionOrder(new Effect(() => [CombatI, CombatII, Garrison, Shock]))
  );

  registerExperience(game);
  registerPromote(game);
  registerHeal(game);

  return { at, enemy, game, player, unit };
};

const promotionsOf = (game: Game, unit: Unit) =>
  game.unitImprovements
    .getByUnit(unit)
    .filter((improvement) => improvement instanceof Promotion)
    .map((promotion) => promotion.constructor);

describe('choosePromotion', (): void => {
  it('should choose the promotion valued most, the first of those valued the same, and none from none', (): void => {
    const { at, game, unit } = setUp(),
      swordsman = unit(at(1));

    expect(
      choosePromotion(swordsman, [CombatI, Garrison], {
        ruleRegistry: game.rules,
      })
    ).to.equal(CombatI);

    game.rules.register(
      new PromotionValue(
        new Criterion((unit: Unit, P: typeof Promotion) => P === Garrison),
        new Effect(() => 3)
      ),
      new PromotionValue(
        new Criterion((unit: Unit, P: typeof Promotion) => P === Shock),
        new Effect(() => 2)
      ),
      new PromotionValue(
        new Criterion((unit: Unit, P: typeof Promotion) => P === Shock),
        new Effect(() => 1)
      ),
      new PromotionValue(new Effect(() => NaN))
    );

    expect(
      promotionValue(swordsman, Shock, { ruleRegistry: game.rules })
    ).to.equal(3);
    expect(
      promotionValue(swordsman, CombatI, { ruleRegistry: game.rules })
    ).to.equal(0);
    expect(
      choosePromotion(swordsman, [CombatI, Garrison, Shock], {
        ruleRegistry: game.rules,
      })
    ).to.equal(Garrison);
    expect(
      choosePromotion(swordsman, [CombatI, Shock, Garrison], {
        ruleRegistry: game.rules,
      })
    ).to.equal(Shock);
    expect(choosePromotion(swordsman, [], { ruleRegistry: game.rules })).to
      .null;

    game.rules.register(
      new PromotionValue(
        new Criterion((unit: Unit, P: typeof Promotion) => P === CombatI),
        new Effect(() => -Infinity)
      )
    );

    expect(choosePromotion(swordsman, [CombatI], { ruleRegistry: game.rules }))
      .to.null;
  });
});

describe('PromoteUnits', (): void => {
  it('should take every level owed by the player`s units, before and after its turn, by value then order', (): void => {
    const { at, enemy, game, player, unit } = setUp(),
      first = unit(at(1)),
      second = unit(at(2)),
      theirs = unit(at(5), enemy),
      strategy = new PromoteUnits(game),
      dependencies = experienceDependencies(game);

    game.rules.register(
      new PromotionValue(
        new Criterion((unit: Unit, P: typeof Promotion) => P === Garrison),
        new Effect(() => 1)
      )
    );

    gainExperience(first, 5, 'battle', dependencies);
    gainExperience(theirs, 5, 'battle', dependencies);

    expect(strategy.handles(new BeforeTurn(player, player))).to.true;
    expect(strategy.handles(new AfterTurn(player, player))).to.true;
    expect(strategy.handles(new PlayerAction(player, first))).to.false;
    expect(strategy.attempt(new PlayerAction(player, first))).to.false;

    expect(strategy.attempt(new BeforeTurn(player, player))).to.true;

    // Garrison first, valued 1; then CombatI, first in order of the rest.
    expect(promotionsOf(game, first)).to.eql([Garrison, CombatI]);
    expect(levelsOwed(first, dependencies)).to.equal(0);
    expect(promotionsOf(game, second)).to.eql([]);
    expect(promotionsOf(game, theirs)).to.eql([]);

    gainExperience(second, 2, 'battle', dependencies);

    expect(strategy.attempt(new AfterTurn(player, player))).to.true;
    expect(promotionsOf(game, second)).to.eql([Garrison]);
    expect(strategy.attempt(new AfterTurn(player, player))).to.false;
  });

  it('should take a promotion that its prerequisite has just made available', (): void => {
    const { at, game, player, unit } = setUp(),
      swordsman = unit(at(1)),
      dependencies = experienceDependencies(game);

    game.rules.register(
      new PromotionValue(
        new Criterion((unit: Unit, P: typeof Promotion) => P === CombatII),
        new Effect(() => 5)
      ),
      new PromotionValue(
        new Criterion((unit: Unit, P: typeof Promotion) => P === CombatI),
        new Effect(() => 1)
      )
    );
    gainExperience(swordsman, 5, 'battle', dependencies);

    new PromoteUnits(game).attempt(new BeforeTurn(player, player));

    expect(promotionsOf(game, swordsman)).to.eql([CombatI, CombatII]);
  });

  it('should take the next best when a rule refuses the best', (): void => {
    const { at, game, player, unit } = setUp(),
      swordsman = unit(at(1)),
      dependencies = experienceDependencies(game);

    game.rules.register(
      new PromotionValue(
        new Criterion((unit: Unit, P: typeof Promotion) => P === Garrison),
        new Effect(() => 5)
      ),
      new GrantPromotion(
        new Criterion((unit: Unit, P: typeof Promotion) => P === Garrison),
        new Effect(() => null)
      )
    );
    gainExperience(swordsman, 2, 'battle', dependencies);

    expect(new PromoteUnits(game).attempt(new BeforeTurn(player, player))).to
      .true;
    expect(promotionsOf(game, swordsman)).to.eql([CombatI]);
  });

  it('should stop at a choice that takes no level, and draw no number', (): void => {
    const { at, game, player, unit } = setUp(),
      swordsman = unit(at(1)),
      dependencies = experienceDependencies(game),
      calls = randomInstance.calls(),
      own = game.rng.calls();

    game.rules.register(new GrantPromotion(new Effect(() => null)));
    gainExperience(swordsman, 5, 'battle', dependencies);

    expect(new PromoteUnits(game).attempt(new BeforeTurn(player, player))).to
      .false;
    expect(levelsOwed(swordsman, dependencies)).to.equal(2);
    expect(randomInstance.calls()).to.equal(calls);
    expect(game.rng.calls()).to.equal(own);
  });
});

describe('HealUnits', (): void => {
  it('should order the player`s badly damaged fighting units in its city or on a Fortress to heal, after the turn only', (): void => {
    const { at, enemy, game, player, unit } = setUp(),
      inCity = unit(at(1), player, 6),
      onFortress = unit(at(5), player, 6),
      outside = unit(at(10), player, 6),
      lightly = unit(at(1), player, 4),
      whole = unit(at(1)),
      busy = unit(at(1), player, 6),
      settlers = new Settlers(null, player, at(1), game.rules),
      inTheirCity = unit(at(15), player, 6),
      strategy = new HealUnits(game);

    game.units.register(settlers);
    settlers.setDamage(6);
    game.cities.register(
      new City(player, at(1), 'City', game.rules),
      new City(enemy, at(15), 'Theirs', game.rules)
    );
    game.tileImprovements.register(new Fortress(at(5)));

    const sleeping = new Healing(new Criterion(() => false));

    busy.setBusy(sleeping);

    expect(strategy.handles(new BeforeTurn(player, player))).to.false;
    expect(strategy.attempt(new BeforeTurn(player, player))).to.false;
    expect(strategy.attempt(new AfterTurn(player, player))).to.true;

    expect(inCity.busy()).to.be.instanceOf(Healing);
    expect(onFortress.busy()).to.be.instanceOf(Healing);
    [outside, lightly, whole, settlers, inTheirCity].forEach(
      (unit: Unit) => expect(unit.busy()).to.null
    );
    expect(busy.busy()).to.equal(sleeping);
    expect(restsInCityOrFortress(game, outside)).to.false;

    expect(strategy.attempt(new AfterTurn(player, player))).to.false;
  });

  it('should not hold a transport, empty or not, nor order one the game doesn`t offer Heal', (): void => {
    const { at, game, player, unit } = setUp(),
      ship = unit(at(1), player, 6),
      passenger = unit(at(1), player, 6),
      ferry = new Ferry(null, player, at(1), game.rules);

    game.units.register(ferry);
    ferry.setDamage(6);

    game.cities.register(new City(player, at(1), 'City', game.rules));
    game.transports.register(
      new TransportManifest(ship as unknown as ITransport, passenger, at(1))
    );

    expect(new HealUnits(game).attempt(new AfterTurn(player, player))).to.false;
    expect(ship.busy()).to.null;
    expect(ferry.busy()).to.null;
    // Aboard, the passenger isn't offered Heal.
    expect(passenger.busy()).to.null;
  });

  it('should take whether a unit rests to heal as an option', (): void => {
    const { at, game, player, unit } = setUp(),
      outside = unit(at(10), player, 4);

    registerPromotionStrategies(game, {
      promote: false,
      restsToHeal: () => true,
    });

    expect(
      game.strategies.entries().map((strategy) => strategy.constructor)
    ).to.eql([HealUnits]);

    game.strategies
      .entries()
      .forEach((strategy) => strategy.attempt(new AfterTurn(player, player)));

    expect(outside.busy()).to.be.instanceOf(Healing);
  });
});

describe('registerPromotionStrategies', (): void => {
  it('should register both strategies, or those asked for, and nothing on import', (): void => {
    const { game } = setUp(),
      other = setUp().game;

    expect(defaultGame.strategies.entries()).to.eql([]);

    registerPromotionStrategies(game);
    registerPromotionStrategies(other, { heal: false });

    expect(
      game.strategies.entries().map((strategy) => strategy.constructor)
    ).to.eql([PromoteUnits, HealUnits]);
    expect(
      other.strategies.entries().map((strategy) => strategy.constructor)
    ).to.eql([PromoteUnits]);
  });
});
