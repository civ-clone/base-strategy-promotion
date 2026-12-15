import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Unit from '@civ-clone/core-unit/Unit';
/** What choosing a promotion reads. */
export interface ChoiceDependencies {
  ruleRegistry?: RuleRegistry;
}
/**
 * How much a computer player wants `PromotionType` for `unit`: the `PromotionValue` answers added up, 0 with none. An
 *  answer that isn't a number (or is `NaN`) is ignored; `-Infinity` rules the promotion out.
 */
export declare const promotionValue: (
  unit: Unit,
  PromotionType: typeof Promotion,
  { ruleRegistry }?: ChoiceDependencies
) => number;
/**
 * The promotion a computer player chooses for `unit` from `choices` (in the `PromotionOrder` rules' order, as
 *  base-unit-action-promote's `offeredPromotions` gives them): the one it values most (`promotionValue`), and of those
 *  valued the same, the first. `null` with no choice, or when every choice is ruled out (`-Infinity`). No number is
 *  drawn.
 */
export declare const choosePromotion: (
  unit: Unit,
  choices: readonly (typeof Promotion)[],
  dependencies?: ChoiceDependencies
) => typeof Promotion | null;
