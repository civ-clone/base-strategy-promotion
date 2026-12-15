# base-strategy-promotion

Computer players' strategies for civ-clone's promotions: choosing a promotion for each level a unit owes, and ordering
damaged units to heal where they rest. Importing this package registers no rule or strategy (base-unit-action-heal, which it imports, registers its `Healing`
busy state's factory, which changes no game).

## Choosing a promotion

`PromotionValue` rules say how much a computer player wants a promotion for a unit, by its role and situation; every
answer is added (`promotionValue`, 0 with none; `NaN` is ignored, and `-Infinity` rules a promotion out). `choosePromotion(unit, choices, { ruleRegistry })` picks the one valued most, and
of those valued the same, the first in the order given (base-unit-action-promote's `offeredPromotions` gives them in the
`PromotionOrder` rules' order). No number is drawn, so a game plays the same from the same seed.

## Strategies

`registerPromotionStrategies(game, { promote, heal, restsToHeal })` registers both, or those asked for:

- **`PromoteUnits`** (before and after each of the player's turns): for each of its units that owes levels
  (base-unit-experience's `levelsOwed`), performs the `PromoteUnit` action it's offered with `choosePromotion`'s pick,
  until it owes none. A choice a rule refuses (it takes no level) gives way to the next best.
- **`HealUnits`** (after each turn): orders each of its damaged units that isn't busy, and that it rests to heal this
  turn, to `HealUnit` (base-unit-action-heal), if that's offered. Whether it rests a unit to heal is `restsToHeal`, by
  default (`restsToHealByDefault`) a cautious reading of simple-ai-client's `RetreatToHeal`: a fighting unit (one with
  a promotion class) that isn't a transport, with less than half its hit points left, in one of its player's cities or
  on a Fortress. simple-ai-client also rests an aircraft on an Airbase; a computer player that knows its own decision
  passes it instead.

Neither does anything in a game without the actions: a unit offered no `PromoteUnit` or `HealUnit` is left alone.
