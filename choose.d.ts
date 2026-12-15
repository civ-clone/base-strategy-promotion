import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
/** How much a computer player wants `PromotionType` for `unit`: the `PromotionValue` answers added up, 0 with none. */
export declare const promotionValue: (
  unit: Unit,
  PromotionType: typeof Promotion,
  ruleRegistry: RuleRegistry
) => number;
/**
 * The promotion a computer player chooses for `unit` from `choices` (in the `PromotionOrder` rules' order, as
 *  base-unit-action-promote's `offeredPromotions` gives them): the one it values most (`promotionValue`), and of those
 *  valued the same, the first. `null` with no choice. No number is drawn.
 */
export declare const choosePromotion: (
  unit: Unit,
  choices: readonly (typeof Promotion)[],
  ruleRegistry: RuleRegistry
) => typeof Promotion | null;
