const marks: Record<string, string> = {
  home: '<path d="m3 11 9-8 9 8M5 10v10h14V10m-9 10v-6h4v6"/>',
  signal: '<path d="M3 12h3l3-7 4 14 3-7h5"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 19v-2c0-2 2-4 6-4s6 2 6 4v2M16 5a3 3 0 0 1 0 6m2 3c2 0 3 2 3 4"/>',
  chat: '<path d="M4 5h16v11H10l-4 3v-3H4zm4 5h8m-8 3h5"/>',
  history: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  layers: '<path d="m3 9 9-5 9 5-9 5zm1 4 8 5 8-5m-16 4 8 5 8-5"/>',
  tune: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="17" r="2" fill="currentColor"/>',
  network: '<path d="m7 6 10 2m-10 0 5 10m5-8-4 8"/><circle cx="6" cy="6" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="12" cy="19" r="2"/>',
  book: '<path d="M3 5h6c2 0 3 1 3 2v13c0-2-1-3-3-3H3zm18 0h-6c-2 0-3 1-3 2v13c0-2 1-3 3-3h6z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="M6 5v14m12-14L7 12l11 7z"/>',
  next: '<path d="M18 5v14M6 5l11 7-11 7z"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  reset: '<path d="M5 8a8 8 0 1 1-1 7M5 3v6h6"/>',
  compare: '<path d="M3 6h7v12H3zm11 0h7v12h-7z"/>',
  flask: '<path d="M9 3h6m-5 0v7l-5 10h14l-5-10V3m-6 12h8"/>',
  eye: '<path d="M3 12s3-5 9-5 9 5 9 5-3 5-9 5-9-5-9-5Z"/><circle cx="12" cy="12" r="2"/>',
  square: '<rect x="7" y="7" width="10" height="10" rx="1"/>',
  circle: '<circle cx="12" cy="12" r="5"/>',
  diamond: '<path d="m12 5 7 7-7 7-7-7z"/>',
  triangle: '<path d="m12 6 6 11H6z"/>',
  cross: '<path d="M12 6v12M6 12h12"/>',
  branch: '<path d="M6 5v9a4 4 0 0 0 4 4h9m0 0-4-4m4 4-4 4M6 6h12m0 0-4-4m4 4-4 4"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  info: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5m0-8v.1"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
};

export function icon(name: string, size = 18): string {
  return '<svg aria-hidden="true" focusable="false" width="' + size + '" height="' + size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
    (marks[name] ?? marks.circle) + '</svg>';
}

export function escape(value: string): string {
  const replacements: Record<string, string> = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
  return value.replace(/[&<>"']/g, c => replacements[c]);
}
