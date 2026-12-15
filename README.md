# base-strategy-promotion

Computer players' strategies for civ-clone's promotions: choosing a promotion for each level a unit owes, and ordering
damaged units to heal where they rest. Importing this package registers nothing.

## Choosing a promotion

`PromotionValue` rules say how much a computer player wants a promotion for a unit, by its role and situation; every
answer is added (`promotionValue`, 0 with none). `choosePromotion(unit, choices, rules)` picks the one valued most, and
of those valued the same, the first in the order given (base-unit-action-promote's `offeredPromotions` gives them in the
`PromotionOrder` rules' order). No number is drawn, so a game plays the same from the same seed.

## Strategies

`registerPromotionStrategies(game, { promote, heal, restsHere })` registers both, or those asked for:

- **`PromoteUnits`** (before and after each of the player's turns): for each of its units that owes levels
  (base-unit-experience's `levelsOwed`), performs the `PromoteUnit` action it's offered with `choosePromotion`'s pick,
  until it owes none. A choice that takes no level isn't tried again.
- **`HealUnits`** (after each turn): orders each of its damaged units that isn't busy, and rests where it is, to
  `HealUnit` (base-unit-action-heal), if that's offered. Where a unit rests is `restsHere`, by default in one of its
  player's cities or on a Fortress (`restsInCityOrFortress`), where simple-ai-client's `RetreatToHeal` leaves it. A
  computer player whose own strategy rests units elsewhere passes its own.

Neither does anything in a game without the actions: a unit offered no `PromoteUnit` or `HealUnit` is left alone.
