const paths: Record<string, string> = {
  mark: '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
  learn: '<path d="m3 8 9-4 9 4-9 4-9-4Zm4 2v6c3 3 7 3 10 0v-6m4-2v7"/>',
  sandbox: '<rect x="4" y="4" width="7" height="7" rx="1.2"/><rect x="13" y="13" width="7" height="7" rx="1.2"/><path d="M15 7h5M17.5 4.5v5M4 17h7"/>',
  laboratory: '<path d="M9 3h6m-5 0v7L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8"/>',
  theory: '<circle cx="6" cy="7" r="2.4"/><circle cx="18" cy="5" r="2.4"/><circle cx="17" cy="18" r="2.4"/><path d="m8.4 6.5 7.2-1m-8 3.4 7.7 7.4m1.9-.7.6-8.2"/>',
  heart: '<path d="M12 20S3 14.5 3 8.7C3 4.5 8.3 3 12 7c3.7-4 9-2.5 9 1.7 0 5.8-9 11.3-9 11.3Z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  split: '<path d="M5 12h5m0 0 5-6h4m-9 6 5 6h4"/><circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/>',
  loop: '<path d="M19 7a8 8 0 1 0 1 9M19 3v5h-5"/>',
  range: '<path d="M4 6v12m16-12v12M5 12h14"/><circle cx="9" cy="12" r="1.4" fill="currentColor"/><circle cx="15" cy="12" r="1.4" fill="currentColor"/>',
  path: '<path d="M5 17h3c4 0 3-10 8-10h3M5 7h3c4 0 3 10 8 10h3"/>',
  arrows: '<path d="M4 8h16m-4-4 4 4-4 4m4 4H4m4-4-4 4 4 4"/>',
  eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1.2.6-1.5 1.3-1.5 2.5m0 3.2h.01"/>',
  grid: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 12h18"/>',
  lock: '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8 11V8a4 4 0 1 1 8 0v3m-4 4v1"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  code: '<path d="m8 6-5 6 5 6m8-12 5 6-5 6m-3-14-2 16"/>',
  reset: '<path d="M4 12a8 8 0 1 1 2 5M4 5v7h7"/>',
  back: '<path d="m14 6-6 6 6 6"/>',
  next: '<path d="m10 6 6 6-6 6"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
  pause: '<path d="M9 6v12m6-12v12"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M5 17v4h14v-4"/>',
  spark: '<path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10C8 12 12 8 12 2Z"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  sliders: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="white"/><circle cx="16" cy="17" r="2" fill="white"/>',
};
export const icon = (name: string, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? ''}</svg>`;

export function segmented(items: readonly [string, string][], active: string, field: string, label: string) {
  return `<div class="segmented" role="group" aria-label="${label}">${items.map(([v, name]) =>
    `<button type="button" data-field="${field}" data-value="${v}" aria-pressed="${v === active}">${name}</button>`).join('')}</div>`;
}
export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
}
export const bit = (value: boolean) => value ? 'Positive' : 'Neutral';
export const pct = (w: bigint, t: bigint) => `${(Number(w) / Number(t) * 100).toFixed(1).replace(/\.0$/, '')}%`;
