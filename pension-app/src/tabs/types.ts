import type { Derived, Plan } from '../model/derive';

export interface TabProps {
  /** The plan as typed, updated on every keystroke. */
  s: Plan;
  /** Results worked out from the plan; may trail `s` by a moment while typing. */
  d: Derived;
  /** Merge a patch into the plan. */
  set: (patch: Plan) => void;
}
