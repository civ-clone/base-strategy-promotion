import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * How much a computer player wants `Promotion` for `unit`, by its role and situation (a defender in a city wants
 *  Garrison, a unit on rough ground wants Rough ground): every answer is added (`promotionValue`).
 */
export declare class PromotionValue extends Rule<
  [unit: Unit, Promotion: typeof Promotion],
  number
> {}
export default PromotionValue;
