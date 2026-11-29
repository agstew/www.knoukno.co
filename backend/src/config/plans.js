// Number of questions a plan can open and answer. Paid plans are not wired to
// checkout yet, so every account is on the free plan for now.
export const PLAN_LIMITS = {
  free: 5,
};

export function limitFor(plan) {
  return PLAN_LIMITS[plan] ?? PLAN_LIMITS.free;
}
