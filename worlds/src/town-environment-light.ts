import type {District} from './town-geography.ts';

type Lamp=readonly [number,number,number];
type Pane=readonly [number,number,number,number];
// Hand-calibrated against the exact connected panorama screenshots at
// 960 x 640 display scale (source 1536 x 1024). Only existing painted
// lamps and window glass are accented. Coordinates are presentation only.
const lamps:Record<District,readonly Lamp[]>={
 riverside:[[69,234,27],[308,216,33],[307,296,62],[386,359,28],[590,248,48],[654,312,70],[622,410,26],[892,382,35],[915,502,70]],
 campus:[[304,193,48],[615,270,80],[732,169,80]],
};
const panes:Record<District,readonly Pane[]>={
 riverside:[[47,109,7,21],[77,112,7,18],[107,112,6,19],[279,102,6,21],[290,100,6,24],[301,107,6,20],
 [411,185,11,31],[425,185,11,32],[439,186,11,32],[454,186,10,32],
 [746,181,9,22],[757,181,9,22],[787,181,9,22],[798,181,9,22],
 [759,306,9,24],[832,297,8,26],[843,297,8,26],[928,323,8,18]],
 campus:[[151,152,8,27],[164,152,9,27],[187,152,9,27],[199,152,8,27],[215,152,9,27],[226,152,9,27],
 [511,166,11,24],[524,166,11,24],[544,166,12,24],[558,166,10,24],[581,166,10,24],
 [799,157,9,27],[811,157,8,27],[823,157,8,27],
 [840,341,12,21],[862,341,12,22],[881,341,12,22],[913,321,11,25],[932,321,11,25]],
};
// Conservative horizon contours calibrated to the visible upper sky of the
// actual 960 px rendered panoramas. The gradient fades near the horizon;
// no replacement sky, celestial objects, or alterations to the plate bytes.
const sky:Record<District,string>={
 riverside:'M 148 0 H 960 V 9 L 915 11 876 21 842 16 805 25 767 18 729 23 695 28 663 35 632 40 599 48 565 59 537 64 513 67 493 57 473 43 452 31 428 22 403 18 385 12 368 18 348 24 329 21 309 23 289 30 268 30 253 20 247 14 237 0 L 223 0 220 19 204 27 181 22 164 15 Z',
 campus:'M 496 0 H 960 V 16 L 927 12 898 18 875 29 853 36 835 38 814 30 789 24 769 27 745 33 721 38 695 46 671 50 646 45 622 41 600 37 575 43 550 53 526 64 506 77 486 76 468 68 448 63 432 72 415 65 398 58 380 51 365 50 349 52 333 56 320 50 309 44 329 42 353 34 378 32 405 27 430 25 452 24 475 21 489 16 Z',
};
export function environmentalLight(district:District):string{
 const id='town-glow-'+district, pool='town-pool-'+district, dusk='town-dusk-'+district, night='town-night-'+district;
 return `<svg class="town-environment-light" data-light-district="${district}" aria-hidden="true" focusable="false" viewBox="0 0 960 640">
 <defs><linearGradient id="${dusk}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#765779" stop-opacity=".56"/><stop offset=".65" stop-color="#d58b62" stop-opacity=".34"/><stop offset="1" stop-color="#d58b62" stop-opacity="0"/></linearGradient><linearGradient id="${night}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#142849" stop-opacity=".84"/><stop offset=".72" stop-color="#233b64" stop-opacity=".45"/><stop offset="1" stop-color="#344d70" stop-opacity="0"/></linearGradient><radialGradient id="${id}"><stop stop-color="#ffe9a6" stop-opacity=".65"/><stop offset=".28" stop-color="#ffc87b" stop-opacity=".30"/><stop offset="1" stop-color="#ffbd69" stop-opacity="0"/></radialGradient>
 <radialGradient id="${pool}"><stop stop-color="#ffc875" stop-opacity=".24"/><stop offset="1" stop-color="#ffc875" stop-opacity="0"/></radialGradient></defs>
 <path class="town-sky-dusk" d="${sky[district]}" fill="url(#${dusk})"/><path class="town-sky-night" d="${sky[district]}" fill="url(#${night})"/>
 ${panes[district].map(([x,y,w,h])=>`<rect class="town-lit-pane" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="#ffcf82" opacity=".29"/>`).join('')}
 ${lamps[district].map(([x,y,base])=>`<ellipse cx="${x}" cy="${y+base}" rx="25" ry="11" fill="url(#${pool})"/><circle cx="${x}" cy="${y}" r="17" fill="url(#${id})"/><ellipse cx="${x}" cy="${y}" rx="2.5" ry="4" fill="#fff0ad" opacity=".6"/>`).join('')}
 </svg>`;
}
