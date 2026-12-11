// Decimal byte budgets. Stage 3.5b maintainer authorized the hosted revision
// on 2026-12-08 WIB after exact cross-browser parity measurements.
// The tighter WebP figure remains experimental, never a release override.
export const HOSTED_LIMIT_BYTES=12_000_000;
export const COLD_LIMIT_BYTES=3_000_000;
export const WEBP_EXPERIMENT_LIMIT_BYTES=10_000_000;
export const ACCEPTED_HOSTED_BASELINE_BYTES=11_959_758;

// Temporary owner-authorized LT1 development qualification exception. Default strict.
// Only the scoped Worlds CI job sets this flag; never propagate it to a release.
export const HOSTED_SIZE_REPORT_ONLY=process.env.FRT_LT1_HOSTED_SIZE_REPORT_ONLY==='true';
