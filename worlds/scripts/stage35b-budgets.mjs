// Decimal byte budgets. Stage 3.5b maintainer authorized the hosted revision
// on 2026-12-08 WIB after exact cross-browser parity measurements.
// The tighter WebP figure remains experimental, never a release override.
export const HOSTED_LIMIT_BYTES=12_000_000;
export const COLD_LIMIT_BYTES=3_000_000;
export const WEBP_EXPERIMENT_LIMIT_BYTES=10_000_000;
export const ACCEPTED_HOSTED_BASELINE_BYTES=11_959_758;

// Owner-authorized Living Town feature development (LT1–LT6). Strict by default.
// LT7, main, release/manual jobs and other branches never opt in automatically.
// Quantitative optimization targets are deferred, not integrity or safety checks.
export const DEFER_OPTIMIZATION=process.env.FRT_LIVING_TOWN_DEFER_OPTIMIZATION==='true';
