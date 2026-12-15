import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionValue from './Rules/PromotionValue';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';

/** How much a computer player wants `PromotionType` for `unit`: the `PromotionValue` answers added up, 0 with none. */
export const promotionValue = (
  unit: Unit,
  PromotionType: typeof Promotion,
  ruleRegistry: RuleRegistry
): number =>
  ruleRegistry
    .process(PromotionValue, unit, PromotionType)
    .reduce(
      (total: number, value: number): number =>
        typeof value === 'number' && Number.isFinite(value)
          ? total + value
          : total,
      0
    );

/**
 * The promotion a computer player chooses for `unit` from `choices` (in the `PromotionOrder` rules' order, as
 *  base-unit-action-promote's `offeredPromotions` gives them): the one it values most (`promotionValue`), and of those
 *  valued the same, the first. `null` with no choice. No number is drawn.
 */
export const choosePromotion = (
  unit: Unit,
  choices: readonly (typeof Promotion)[],
  ruleRegistry: RuleRegistry
): typeof Promotion | null => {
  let best: typeof Promotion | null = null,
    bestValue = -Infinity;

  choices.forEach((PromotionType: typeof Promotion): void => {
    const value = promotionValue(unit, PromotionType, ruleRegistry);

    if (best === null || value > bestValue) {
      best = PromotionType;
      bestValue = value;
    }
  });

  return best;
};
